import { useState } from 'react'
import { Check, ChevronRight, MessageCircleQuestion, RotateCcw, X } from 'lucide-react'
import { useOpenNote } from '@/components/notes/NoteCapture'
import { questions, quizChapters } from '@/content/quiz'
import type { QuizChapterId } from '@/content/types'
import { href } from '@/lib/router'
import { useQuizProgress } from '@/lib/progress'
import { PageHeader } from '@/components/PageHeader'
import { SourceList } from '@/components/SourceList'
import { RichText } from '@/components/RichText'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import { NotFound } from './NotFound'

/** 問題 id から決まる並び順（毎回同じ順で、原稿の正解位置に偏らない） */
function shuffledOrder(id: string, n: number): number[] {
  let h = 2166136261 ^ 29 // 29：45問で正解の位置がA〜Dにほぼ均等になる値
  for (const ch of id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  const order = Array.from({ length: n }, (_, i) => i)
  for (let i = n - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    h = (h ^ (h >>> 16)) >>> 0
    const j = h % (i + 1)
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return order
}

export function QuizRun({ chapter }: { chapter: string }) {
  const meta = quizChapters.find((c) => c.id === chapter)
  const list = questions.filter((q) => q.chapter === chapter)
  const { record } = useQuizProgress()
  const openNote = useOpenNote()
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  if (!meta || list.length === 0) return <NotFound />

  const finished = index >= list.length
  if (finished) {
    return (
      <div>
        <PageHeader eyebrow="クイズ" title={meta.title} back={{ to: '/quiz', label: 'クイズ' }} />
        <div className="rounded-xl border bg-card p-6 text-center">
          <p className="text-sm text-muted-foreground">結果</p>
          <p className="my-2 text-4xl font-bold tabular-nums">
            {score} <span className="text-xl font-medium text-muted-foreground">/ {list.length}</span>
          </p>
          <p className="text-sm text-muted-foreground">
            {score === list.length ? '全問正解です。' : '間違えた問題は、章を読み直してからもう一度挑戦してみてください。'}
          </p>
        </div>
        <div className="mt-4 grid gap-2">
          <Button
            size="lg"
            onClick={() => {
              setIndex(0)
              setPicked(null)
              setScore(0)
            }}
          >
            <RotateCcw aria-hidden />
            もう一度
          </Button>
          {meta.learnPath && (
            <Button asChild variant="outline" size="lg">
              <a href={href(meta.learnPath)}>{meta.id === 'files' ? '図鑑を読み直す' : '章を読み直す'}</a>
            </Button>
          )}
          <Button asChild variant="ghost" size="lg">
            <a href={href('/quiz')}>クイズ一覧へ</a>
          </Button>
        </div>
      </div>
    )
  }

  const base = list[index]
  const order = shuffledOrder(base.id, base.choices.length)
  const q = { ...base, choices: order.map((i) => base.choices[i]), answer: order.indexOf(base.answer) }
  const answered = picked !== null
  const choose = (i: number) => {
    if (answered) return
    setPicked(i)
    const ok = i === q.answer
    if (ok) setScore((s) => s + 1)
    record(q.id, ok)
  }

  return (
    <div>
      <PageHeader eyebrow="クイズ" title={meta.title} back={{ to: '/quiz', label: 'クイズ' }} />
      <div className="mb-4 flex items-center gap-3">
        <Progress value={((index + (answered ? 1 : 0)) / list.length) * 100} className="flex-1" aria-label="進み具合" />
        <span className="text-sm tabular-nums text-muted-foreground">
          {index + 1} / {list.length}
        </span>
      </div>
      <p className="mb-4 text-[16px] leading-7 font-semibold">
        <RichText text={q.question} />
      </p>
      <ul className="grid gap-2" role="list">
        {q.choices.map((c, i) => {
          const isAnswer = i === q.answer
          const isPicked = i === picked
          return (
            <li key={i}>
              <button
                type="button"
                onClick={() => choose(i)}
                disabled={answered}
                className={cn(
                  'flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-[15px] leading-6 transition-colors',
                  !answered && 'bg-card hover:bg-accent active:bg-accent',
                  answered && isAnswer && 'border-success bg-success/10',
                  answered && isPicked && !isAnswer && 'border-destructive bg-destructive/10',
                  answered && !isAnswer && !isPicked && 'bg-card opacity-60',
                )}
              >
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold">
                  {answered && isAnswer ? (
                    <Check className="size-3.5 text-success" aria-label="正解" />
                  ) : answered && isPicked ? (
                    <X className="size-3.5 text-destructive" aria-label="不正解" />
                  ) : (
                    String.fromCharCode(65 + i)
                  )}
                </span>
                <span>
                  <RichText text={c} />
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      {answered && (
        <div className="mt-4 space-y-3" aria-live="polite">
          <div
            className={cn(
              'rounded-xl border p-4 text-[14px] leading-6',
              picked === q.answer ? 'border-success/40 bg-success/5' : 'border-destructive/40 bg-destructive/5',
            )}
          >
            <p className="mb-1 font-semibold">{picked === q.answer ? '正解' : '不正解'}</p>
            <RichText text={q.explanation} />
          </div>
          {openNote && (
            <button
              type="button"
              onClick={() => openNote({ anchor: { type: 'quiz', questionId: q.id, chapterId: q.chapter } })}
              className="ml-auto flex items-center gap-1 text-[13px] text-muted-foreground hover:text-foreground"
            >
              <MessageCircleQuestion className="size-3.5" aria-hidden />
              解説がわかりにくい
            </button>
          )}
          <Button
            size="lg"
            className="w-full"
            onClick={() => {
              setIndex((n) => n + 1)
              setPicked(null)
            }}
          >
            {index + 1 < list.length ? '次の問題' : '結果を見る'}
            <ChevronRight aria-hidden />
          </Button>
          <SourceList refs={q.sources} />
        </div>
      )}
    </div>
  )
}

export type { QuizChapterId }
