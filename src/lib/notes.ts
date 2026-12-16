import { useCallback } from 'react'
import { useStoredState } from './storage'
import { chapters } from '@/content/chapters'
import { findDrill } from '@/content/practice'
import { drillHeadline } from '@/content/practiceTypes'
import type { Block } from '@/content/types'

const APP_VERSION: string = __APP_COMMIT__

export const noteKinds = [
  { id: 'term', label: '用語がわからない' },
  { id: 'premise', label: '前提が抜けている' },
  { id: 'example', label: '具体例がほしい' },
  { id: 'figure', label: '図・表が読めない' },
  { id: 'why', label: '理由がわからない' },
  { id: 'wrong', label: '間違っていそう' },
] as const
export type NoteKind = (typeof noteKinds)[number]['id']
export const kindLabel = (k?: NoteKind) => noteKinds.find((x) => x.id === k)?.label ?? '（種類なし）'

type ChapterAnchorBase = {
  type: 'chapter'
  chapterId: string
  sectionIndex: number
  sectionHeading: string
}
export type ChapterAnchor =
  | (ChapterAnchorBase & {
      blockIndex?: undefined
      blockType?: undefined
      blockHash?: undefined
      quote?: undefined
    })
  | (ChapterAnchorBase & {
      blockIndex: number
      blockType: Block['type']
      blockHash: string
      quote?: { exact: string; prefix: string; suffix: string }
    })
type QuizAnchor = { type: 'quiz'; questionId: string; chapterId: string }
export type NoteAnchor = ChapterAnchor | QuizAnchor

type NoteBase = {
  id: string
  createdAt: number
  version: string
  anchor: NoteAnchor
  kind?: NoteKind
  memo: string
  sentAt?: number
}

export type Note =
  | (NoteBase & { status: 'open'; understoodAt?: undefined; understoodNote?: undefined })
  | (NoteBase & { status: 'understood'; understoodAt: number; understoodNote?: string })

type NoteDraft = Pick<NoteBase, 'anchor' | 'kind' | 'memo'>
export type NotePatch =
  | { status: 'open'; understoodAt?: undefined; understoodNote?: undefined }
  | { status: 'understood'; understoodAt: number; understoodNote?: string }

type SearchMiss = { q: string; at: number }

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null
}

function isValidAnchor(v: unknown): v is NoteAnchor {
  if (!isRecord(v)) return false
  if (v.type === 'quiz') return typeof v.questionId === 'string' && typeof v.chapterId === 'string'
  if (v.type === 'chapter') {
    return (
      typeof v.chapterId === 'string' &&
      typeof v.sectionIndex === 'number' &&
      typeof v.sectionHeading === 'string'
    )
  }
  return false
}

function parseNotes(raw: unknown): Note[] {
  if (!Array.isArray(raw)) return []
  return raw.filter(
    (item): item is Note =>
      isRecord(item) &&
      typeof item.id === 'string' &&
      typeof item.createdAt === 'number' &&
      typeof item.version === 'string' &&
      typeof item.memo === 'string' &&
      (item.status === 'open' || item.status === 'understood') &&
      isValidAnchor(item.anchor),
  )
}

function parseSearchMisses(raw: unknown): SearchMiss[] {
  if (!Array.isArray(raw)) return []
  return raw.filter((item): item is SearchMiss => isRecord(item) && typeof item.q === 'string' && typeof item.at === 'number')
}

function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

export function useNotes() {
  const [notes, setNotes] = useStoredState<Note[]>('notes', [], parseNotes)
  const add = useCallback(
    (d: NoteDraft) => {
      const note: Note = { ...d, id: newId(), createdAt: Date.now(), version: APP_VERSION, status: 'open' }
      setNotes((prev) => [...prev, note])
      return note
    },
    [setNotes],
  )
  const update = useCallback(
    (id: string, patch: NotePatch) =>
      setNotes((prev) =>
        prev.map((n): Note => {
          if (n.id !== id) return n
          const base: NoteBase = {
            id: n.id,
            createdAt: n.createdAt,
            version: n.version,
            anchor: n.anchor,
            kind: n.kind,
            memo: n.memo,
            sentAt: n.sentAt,
          }
          return patch.status === 'open'
            ? { ...base, status: 'open' }
            : { ...base, status: 'understood', understoodAt: patch.understoodAt, understoodNote: patch.understoodNote }
        }),
      ),
    [setNotes],
  )
  const remove = useCallback((id: string) => setNotes((prev) => prev.filter((n) => n.id !== id)), [setNotes])
  const markSent = useCallback(
    (ids: string[]) =>
      setNotes((prev) =>
        prev.map((n) => (ids.includes(n.id) && !n.sentAt ? { ...n, sentAt: Date.now() } : n)),
      ),
    [setNotes],
  )
  return { notes, add, update, remove, markSent }
}

export function useSearchMisses() {
  const [misses, setMisses] = useStoredState<SearchMiss[]>('search-misses', [], parseSearchMisses)
  const add = useCallback(
    (q: string) => setMisses((prev) => [...prev.filter((m) => m.q !== q), { q, at: Date.now() }].slice(-100)),
    [setMisses],
  )
  const remove = useCallback((q: string) => setMisses((prev) => prev.filter((m) => m.q !== q)), [setMisses])
  return { misses, add, remove }
}

function chapterLabel(chapterId: string) {
  const i = chapters.findIndex((c) => c.id === chapterId)
  return i < 0 ? chapterId : `第${i + 1}章 ${chapters[i].title}`
}

export function placeLabel(a: NoteAnchor) {
  if (a.type === 'quiz') {
    const d = findDrill(a.questionId)
    return `演習 ${a.questionId}${d ? `「${cut(drillHeadline(d), 30)}」` : ''}`
  }
  return `${chapterLabel(a.chapterId)} › ${a.sectionHeading}`
}

const cut = (s: string, n: number) => (s.length > n ? s.slice(0, n) + '…' : s)

export function fmtDate(t: number) {
  const d = new Date(t)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

export function notesToMarkdown(notes: Note[], misses: SearchMiss[], wrongQuizIds: string[]): string {
  const out: string[] = []
  out.push('# わからないメモ（dpc-study）', '')
  out.push(`書き出し: ${fmtDate(Date.now())} ／ アプリの版: ${APP_VERSION}`, '')
  out.push(`## メモ（${notes.length}件）`, '')
  for (const n of notes) {
    out.push(`### ${placeLabel(n.anchor)}`)
    out.push(`- 種類: ${kindLabel(n.kind)}`)
    if (n.anchor.type === 'chapter') {
      const q = n.anchor.quote
      if (q) out.push(`- 箇所: 「…${q.prefix}【${q.exact}】${q.suffix}…」`)
      else
        out.push(
          `- 箇所: ${n.anchor.blockType ? `${n.anchor.blockType === 'figure' ? '図' : n.anchor.blockType === 'table' ? '表' : '段落'}の全体` : '節全体'}`,
        )
      if (n.anchor.blockType) out.push(`- 段落: ${n.anchor.blockType}（節内 ${n.anchor.blockIndex + 1} 番目）`)
    }
    if (n.memo) out.push(`- 自分の理解: ${n.memo}`)
    if (n.status === 'understood') out.push(`- 読み進めたらわかった${n.understoodNote ? `: ${n.understoodNote}` : ''}`)
    out.push(`- 記録: ${fmtDate(n.createdAt)}（版 ${n.version}）`, '')
  }
  if (misses.length) {
    out.push(`## 「調べる」で見つからなかった言葉（${misses.length}件）`, '')
    out.push(misses.map((m) => `- ${m.q}`).join('\n'), '')
  }
  if (wrongQuizIds.length) {
    out.push(`## 演習で復習が必要な問題（${wrongQuizIds.length}問）`, '')
    for (const id of wrongQuizIds) {
      const d = findDrill(id)
      out.push(`- ${id}${d ? `：${cut(drillHeadline(d), 40)}` : ''}`)
    }
    out.push('')
  }
  out.push('```json')
  out.push(JSON.stringify({ app: 'dpc-study', version: APP_VERSION, notes, misses: misses.map((m) => m.q), wrongQuiz: wrongQuizIds }))
  out.push('```')
  return out.join('\n')
}
