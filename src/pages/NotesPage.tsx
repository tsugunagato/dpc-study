import { useEffect, useMemo, useState } from 'react'
import { Check, ClipboardCopy, MessageCircleQuestion, Share, X } from 'lucide-react'
import { PageHeader } from '@/components/PageHeader'
import { Button } from '@/components/ui/button'
import { drills } from '@/content/practice'
import { usePracticeProgress } from '@/lib/srs'
import { href } from '@/lib/router'
import { cn } from '@/lib/utils'
import {
  fmtDate,
  kindLabel,
  notesToMarkdown,
  placeLabel,
  useNotes,
  useSearchMisses,
  type Note,
  type NotePatch,
} from '@/lib/notes'

const filters = [
  { id: 'unsent', label: '未送信' },
  { id: 'all', label: 'すべて' },
] as const

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // 古い環境向け
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  }
}

export function NotesPage() {
  const { notes, update, remove, markSent } = useNotes()
  const { misses, remove: removeMiss } = useSearchMisses()
  const { strugglingIds } = usePracticeProgress()
  const [filter, setFilter] = useState<(typeof filters)[number]['id']>('unsent')
  const [done, setDone] = useState<'' | 'copied' | 'shared' | 'failed'>('')

  const unsent = useMemo(() => notes.filter((n) => !n.sentAt), [notes])
  const shown = useMemo(
    () => (filter === 'unsent' ? unsent : notes).slice().sort((a, b) => b.createdAt - a.createdAt),
    [notes, unsent, filter],
  )
  const wrongQuiz = useMemo(() => strugglingIds(drills.map((d) => d.id)), [strugglingIds])

  const target = unsent.length ? unsent : notes
  const text = () => notesToMarkdown(target, misses, wrongQuiz)
  const canShare = typeof navigator !== 'undefined' && 'share' in navigator

  useEffect(() => {
    if (!done) return
    const t = window.setTimeout(() => setDone(''), 4000)
    return () => window.clearTimeout(t)
  }, [done])

  const afterSend = (kind: 'copied' | 'shared') => {
    markSent(target.map((n) => n.id))
    setDone(kind)
  }

  return (
    <>
      <PageHeader
        title="わからないメモ"
        lead="学習中に記録した、わかりにくかったところです。まとめてコピーして Claude との会話に貼ると、本文の書き直しに使えます。"
        back={{ to: '/learn', label: '学ぶ' }}
      />

      <section className="mb-8 space-y-2">
        <div className="flex gap-2">
          <Button
            size="lg"
            className="flex-1!"
            disabled={notes.length === 0 && misses.length === 0 && wrongQuiz.length === 0}
            onClick={async () => {
              if (await copyText(text())) afterSend('copied')
              else setDone('failed')
            }}
          >
            <ClipboardCopy aria-hidden />
            {unsent.length ? `未送信の${unsent.length}件をコピー` : 'まとめてコピー'}
          </Button>
          {canShare && (
            <Button
              size="lg"
              variant="outline"
              aria-label="共有"
              disabled={notes.length === 0 && misses.length === 0 && wrongQuiz.length === 0}
              onClick={async () => {
                try {
                  await navigator.share({ title: 'わからないメモ', text: text() })
                  afterSend('shared')
                } catch {
                  // 共有をやめたときは何もしない
                }
              }}
            >
              <Share aria-hidden />
            </Button>
          )}
        </div>
        <p className="text-[12px] leading-5 text-muted-foreground" role="status">
          {done === 'copied' && 'コピーしました。送ったメモは「送信済み」になります。'}
          {done === 'shared' && '共有しました。送ったメモは「送信済み」になります。'}
          {done === 'failed' && 'コピーできませんでした。共有ボタンを使ってください。'}
          {!done &&
            '「調べる」で見つからなかった言葉と、クイズで間違えたままの問題も一緒に書き出します。メモはこの端末の中だけに保存されています。'}
        </p>
      </section>

      <div role="tablist" aria-label="表示するメモ" className="mb-4 flex gap-1 rounded-lg bg-muted p-1">
        {filters.map((f) => (
          <button
            key={f.id}
            role="tab"
            aria-selected={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={cn(
              'flex-1 rounded-md py-1.5 text-[13px] font-medium transition-colors',
              filter === f.id ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground',
            )}
          >
            {f.label}（{f.id === 'unsent' ? unsent.length : notes.length}）
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className="rounded-lg border bg-card px-4 py-6 text-[14px] leading-7 text-muted-foreground">
          {notes.length === 0 ? (
            <>
              <p className="flex items-center gap-1.5 font-semibold text-foreground">
                <MessageCircleQuestion className="size-4" aria-hidden />
                記録のしかた
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>本文の文字を選ぶと、画面の下に「ここがわからない」が出ます</li>
                <li>節の終わりの「この節でわからないところを記録」からも書けます</li>
                <li>図・表の下と、クイズの解説にもボタンがあります</li>
              </ul>
            </>
          ) : (
            <p>未送信のメモはありません。</p>
          )}
        </div>
      ) : (
        <ul className="space-y-3">
          {shown.map((n) => (
            <NoteCard key={n.id} note={n} onUpdate={(p) => update(n.id, p)} onRemove={() => remove(n.id)} />
          ))}
        </ul>
      )}

      {misses.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-1 border-b pb-2 text-[17px] font-bold">「調べる」で見つからなかった言葉</h2>
          <p className="mb-3 text-[13px] leading-5 text-muted-foreground">用語集に足す候補です。</p>
          <ul className="flex flex-wrap gap-1.5">
            {misses.map((m) => (
              <li key={m.q} className="inline-flex items-center gap-1 rounded-full border bg-card py-0.5 pr-1 pl-3 text-[13px]">
                {m.q}
                <button
                  type="button"
                  aria-label={`${m.q} を消す`}
                  onClick={() => removeMiss(m.q)}
                  className="rounded-full p-1 text-muted-foreground hover:bg-muted"
                >
                  <X className="size-3" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {wrongQuiz.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-1 border-b pb-2 text-[17px] font-bold">演習で復習が必要な問題</h2>
          <p className="text-[13px] leading-6 text-muted-foreground">
            {wrongQuiz.length}問。「今日の復習」で解き直して定着すると、ここから消えます。
          </p>
        </section>
      )}
    </>
  )
}

function NoteCard({
  note,
  onUpdate,
  onRemove,
}: {
  note: Note
  onUpdate: (p: NotePatch) => void
  onRemove: () => void
}) {
  const [mode, setMode] = useState<'idle' | 'resolving' | 'confirmDelete'>('idle')
  const [where, setWhere] = useState('')
  const a = note.anchor
  const link =
    a.type === 'chapter' ? href(`/learn/${a.chapterId}/${a.sectionIndex}`) : href(`/quiz/${a.chapterId}`)
  const quote = a.type === 'chapter' ? a.quote : undefined

  const startResolving = () => {
    setWhere('')
    setMode('resolving')
  }

  return (
    <li className={cn('rounded-lg border bg-card p-4', note.status === 'understood' && 'opacity-70')}>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] text-muted-foreground">
        <span className="rounded-full bg-muted px-2 py-0.5 font-medium text-foreground">{kindLabel(note.kind)}</span>
        {note.status === 'understood' && (
          <span className="inline-flex items-center gap-0.5 text-success">
            <Check className="size-3.5" aria-hidden />
            わかった
          </span>
        )}
        <span>{note.sentAt ? '送信済み' : '未送信'}</span>
        <span className="ml-auto tabular-nums">{fmtDate(note.createdAt)}</span>
      </div>
      <a href={link} className="mt-2 block text-[13px] leading-5 font-medium text-primary hover:underline">
        {placeLabel(a)}
      </a>
      {quote ? (
        <blockquote className="mt-2 border-l-2 border-[var(--fig-l3)] bg-muted px-3 py-1.5 text-[14px] leading-6">
          {quote.exact}
        </blockquote>
      ) : (
        a.type === 'chapter' && <p className="mt-1 text-[13px] text-muted-foreground">節全体・図・表へのメモ</p>
      )}
      {note.memo && <p className="mt-2 text-[14px] leading-6 whitespace-pre-wrap">{note.memo}</p>}
      {note.understoodNote && (
        <p className="mt-2 text-[13px] leading-6 text-muted-foreground">わかったきっかけ：{note.understoodNote}</p>
      )}

      {mode === 'resolving' ? (
        <div className="mt-3 space-y-2">
          <label className="block text-[13px] font-semibold">
            どこで・何でわかった？<span className="ml-1 font-normal text-muted-foreground">（任意）</span>
            <input
              value={where}
              onChange={(e) => setWhere(e.target.value)}
              placeholder="例：第3章の係数の説明を読んで"
              className="mt-1 block w-full rounded-lg border bg-background px-3 py-2 text-[16px] font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            />
          </label>
          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={() => {
                onUpdate({ status: 'understood', understoodAt: Date.now(), understoodNote: where.trim() || undefined })
                setWhere('')
                setMode('idle')
              }}
            >
              わかったにする
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setWhere('')
                setMode('idle')
              }}
            >
              やめる
            </Button>
          </div>
        </div>
      ) : (
        <div className="mt-3 flex items-center gap-1">
          {note.status === 'open' ? (
            <Button size="sm" variant="outline" onClick={startResolving}>
              読み進めたらわかった
            </Button>
          ) : (
            <Button
              size="sm"
              variant="outline"
              onClick={() => onUpdate({ status: 'open' })}
            >
              まだわからないに戻す
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            className={cn('ml-auto', mode === 'confirmDelete' && 'text-destructive')}
            onClick={() => (mode === 'confirmDelete' ? onRemove() : setMode('confirmDelete'))}
            onBlur={() => setMode('idle')}
          >
            {mode === 'confirmDelete' ? 'もう一度押すと削除' : '削除'}
          </Button>
        </div>
      )}
    </li>
  )
}
