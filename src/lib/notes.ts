import { useStoredState } from './storage'
import { chapters } from '@/content/chapters'
import { questions } from '@/content/quiz'

/** このアプリのビルドのもとになったコミット。メモに残し、読んだときの文面を git で再現できるようにする */
export const APP_VERSION: string = __APP_COMMIT__

/** わからなかった理由。種類ごとに直し方が決まる */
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

/** 本文のどこへのメモか。文字列（前後の数文字つき）で位置を持つので、本文が変わっても追える */
export type ChapterAnchor = {
  type: 'chapter'
  chapterId: string
  sectionIndex: number
  sectionHeading: string
  /** 節全体へのメモでは無い */
  blockIndex?: number
  blockType?: string
  blockHash?: string
  quote?: { exact: string; prefix: string; suffix: string }
}
export type QuizAnchor = { type: 'quiz'; questionId: string; chapterId: string }
export type NoteAnchor = ChapterAnchor | QuizAnchor

/** open＝まだわからない、understood＝読み進めて自分でわかった。送ったかどうかは sentAt で持つ */
export type NoteStatus = 'open' | 'understood'

export type Note = {
  id: string
  createdAt: number
  /** 記録したときに読んでいた版 */
  version: string
  anchor: NoteAnchor
  kind?: NoteKind
  /** 「こう理解したけど合ってる？」 */
  memo: string
  status: NoteStatus
  /** まとめてコピー（または共有）した日時。未送信なら無い */
  sentAt?: number
  understoodAt?: number
  /** どこで・何でわかったか */
  understoodNote?: string
}

export type NoteDraft = Pick<Note, 'anchor' | 'kind' | 'memo'>

function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

export function useNotes() {
  const [notes, setNotes] = useStoredState<Note[]>('notes', [])
  const add = (d: NoteDraft) => {
    const note: Note = { ...d, id: newId(), createdAt: Date.now(), version: APP_VERSION, status: 'open' }
    setNotes((prev) => [...prev, note])
    return note
  }
  const update = (id: string, patch: Partial<Note>) =>
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, ...patch } : n)))
  const remove = (id: string) => setNotes((prev) => prev.filter((n) => n.id !== id))
  const markSent = (ids: string[]) =>
    setNotes((prev) =>
      prev.map((n) => (ids.includes(n.id) && !n.sentAt ? { ...n, sentAt: Date.now() } : n)),
    )
  return { notes, add, update, remove, markSent }
}

export type SearchMiss = { q: string; at: number }

/** 「調べる」で1件も見つからなかった言葉。解説が足りない用語の候補 */
export function useSearchMisses() {
  const [misses, setMisses] = useStoredState<SearchMiss[]>('search-misses', [])
  const add = (q: string) =>
    setMisses((prev) => [...prev.filter((m) => m.q !== q), { q, at: Date.now() }].slice(-100))
  const remove = (q: string) => setMisses((prev) => prev.filter((m) => m.q !== q))
  const clear = () => setMisses([])
  return { misses, add, remove, clear }
}

/* ------------------------------------------------------------------ */
/* 表示用                                                               */
/* ------------------------------------------------------------------ */

export function chapterLabel(chapterId: string) {
  const i = chapters.findIndex((c) => c.id === chapterId)
  return i < 0 ? chapterId : `第${i + 1}章 ${chapters[i].title}`
}

export function placeLabel(a: NoteAnchor) {
  if (a.type === 'quiz') {
    const q = questions.find((x) => x.id === a.questionId)
    return `クイズ ${a.questionId}${q ? `「${cut(q.question, 30)}」` : ''}`
  }
  return `${chapterLabel(a.chapterId)} › ${a.sectionHeading}`
}

const cut = (s: string, n: number) => (s.length > n ? s.slice(0, n) + '…' : s)

const fmtDate = (t: number) => {
  const d = new Date(t)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}
export { fmtDate }

/* ------------------------------------------------------------------ */
/* まとめてコピーする文面                                                */
/* ------------------------------------------------------------------ */

/**
 * Claude との会話に貼る文面。前半は人が読む Markdown、最後に機械が読む JSON を付ける。
 * /brushup はこの JSON を scripts/notes_locate.mjs に渡して、今の本文の位置に合わせる。
 */
export function notesToMarkdown(
  notes: Note[],
  misses: SearchMiss[],
  wrongQuizIds: string[],
): string {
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
      else out.push(`- 箇所: ${n.anchor.blockType ? `${n.anchor.blockType === 'figure' ? '図' : n.anchor.blockType === 'table' ? '表' : '段落'}の全体` : '節全体'}`)
      if (n.anchor.blockType) out.push(`- 段落: ${n.anchor.blockType}（節内 ${n.anchor.blockIndex! + 1} 番目）`)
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
    out.push(`## クイズで間違えたままの問題（${wrongQuizIds.length}問）`, '')
    for (const id of wrongQuizIds) {
      const q = questions.find((x) => x.id === id)
      out.push(`- ${id}${q ? `：${cut(q.question, 40)}` : ''}`)
    }
    out.push('')
  }
  out.push('```json')
  out.push(JSON.stringify({ app: 'dpc-study', version: APP_VERSION, notes, misses: misses.map((m) => m.q), wrongQuiz: wrongQuizIds }))
  out.push('```')
  return out.join('\n')
}
