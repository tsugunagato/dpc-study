import { useState } from 'react'
import { AlertTriangle, Bug, Check, CheckSquare, Eye, Lightbulb, Square, X } from 'lucide-react'
import type { BugDrill, ClassifyDrill, DesignDrill, RecallDrill } from '@/content/practiceTypes'
import { RichText } from '@/components/RichText'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export function ClassifyView({
  drill,
  onComplete,
}: {
  drill: ClassifyDrill
  onComplete: (correct: boolean) => void
}) {
  const [picked, setPicked] = useState<string | null>(null)
  const answered = picked !== null
  const isCorrect = picked === drill.answerId

  const choose = (id: string) => {
    if (answered) return
    setPicked(id)
    onComplete(id === drill.answerId)
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-card p-4">
        <p className="mb-1 text-[11px] font-semibold tracking-wide text-primary">ケース・場面</p>
        <p className="text-[15px] leading-7 font-medium">
          <RichText text={drill.scenario} />
        </p>
      </div>
      <p className="text-[14px] font-semibold text-foreground">{drill.prompt}</p>
      <ul className="grid gap-2" role="list">
        {drill.buckets.map((b) => {
          const isAnswer = b.id === drill.answerId
          const isPicked = b.id === picked
          return (
            <li key={b.id}>
              <button
                type="button"
                onClick={() => choose(b.id)}
                disabled={answered}
                className={cn(
                  'flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left transition-colors',
                  !answered && 'bg-card hover:bg-accent active:bg-accent',
                  answered && isAnswer && 'border-success bg-success/10',
                  answered && isPicked && !isAnswer && 'border-destructive bg-destructive/10',
                  answered && !isAnswer && !isPicked && 'bg-card opacity-55',
                )}
              >
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold">
                  {answered && isAnswer ? (
                    <Check className="size-3.5 text-success" aria-label="正解" />
                  ) : answered && isPicked ? (
                    <X className="size-3.5 text-destructive" aria-label="不正解" />
                  ) : (
                    <span className="size-1.5 rounded-full bg-muted-foreground/50" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] leading-6 font-medium">{b.label}</span>
                  {b.hint && <span className="mt-0.5 block text-[12px] leading-5 text-muted-foreground">{b.hint}</span>}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      {answered && (
        <div
          aria-live="polite"
          className={cn(
            'space-y-2 rounded-xl border p-4 text-[14px] leading-6',
            isCorrect ? 'border-success/40 bg-success/5' : 'border-destructive/40 bg-destructive/5',
          )}
        >
          <p className="font-semibold">{isCorrect ? '正解' : '誤りのポイント'}</p>
          <p>
            <RichText text={drill.feedbackByBucket[picked] ?? ''} />
          </p>
          {!isCorrect && drill.feedbackByBucket[drill.answerId] && (
            <div className="mt-2 rounded-lg border border-success/30 bg-background/80 p-3 text-[13px] leading-6">
              <p className="mb-0.5 font-semibold text-success">
                正解：{drill.buckets.find((b) => b.id === drill.answerId)?.label}
              </p>
              <p>
                <RichText text={drill.feedbackByBucket[drill.answerId]} />
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export function BugView({
  drill,
  onComplete,
}: {
  drill: BugDrill
  onComplete: (correct: boolean) => void
}) {
  const [picked, setPicked] = useState<string | null>(null)
  const answered = picked !== null
  const pickedSeg = drill.segments.find((s) => s.id === picked)
  const bugSeg = drill.segments.find((s) => s.isBug)
  const isCorrect = pickedSeg?.isBug === true

  const choose = (id: string) => {
    if (answered) return
    setPicked(id)
    const seg = drill.segments.find((s) => s.id === id)
    onComplete(seg?.isBug === true)
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-card p-4">
        <p className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-primary">
          <Bug className="size-3.5" aria-hidden />
          アプリの要件・集計仕様
        </p>
        <p className="text-[15px] leading-7 font-medium">
          <RichText text={drill.requirement} />
        </p>
      </div>
      <p className="text-[14px] font-semibold text-foreground">{drill.prompt}</p>
      <ul className="grid gap-2" role="list">
        {drill.segments.map((seg, i) => {
          const isPicked = seg.id === picked
          return (
            <li key={seg.id}>
              <button
                type="button"
                onClick={() => choose(seg.id)}
                disabled={answered}
                className={cn(
                  'w-full rounded-xl border px-4 py-3 text-left transition-colors',
                  !answered && 'bg-card hover:bg-accent active:bg-accent',
                  answered && seg.isBug && 'border-success bg-success/10',
                  answered && isPicked && !seg.isBug && 'border-destructive bg-destructive/10',
                  answered && !seg.isBug && !isPicked && 'bg-card opacity-55',
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold text-muted-foreground">
                    箇所 {i + 1}：{seg.label}
                  </span>
                  {answered && seg.isBug && (
                    <Badge variant="default" className="bg-success text-success-foreground text-[11px]">
                      落とし穴
                    </Badge>
                  )}
                  {answered && isPicked && !seg.isBug && (
                    <Badge variant="outline" className="border-destructive/50 text-[11px] text-destructive">
                      ここは正常
                    </Badge>
                  )}
                </div>
                {seg.code && (
                  <pre className="mt-2 overflow-x-auto rounded-md bg-muted/70 px-3 py-2 font-mono text-[12px] leading-5 whitespace-pre-wrap">
                    {seg.code}
                  </pre>
                )}
              </button>
            </li>
          )
        })}
      </ul>
      {answered && pickedSeg && (
        <div
          aria-live="polite"
          className={cn(
            'space-y-3 rounded-xl border p-4 text-[14px] leading-6',
            isCorrect ? 'border-success/40 bg-success/5' : 'border-destructive/40 bg-destructive/5',
          )}
        >
          <div>
            <p className="mb-1 font-semibold">
              {isCorrect ? 'バグを見抜きました' : '選んだ箇所は問題ありません'}
            </p>
            <p>
              <RichText text={pickedSeg.feedback} />
            </p>
          </div>
          {!isCorrect && bugSeg && (
            <div className="rounded-lg border border-warning/40 bg-background/80 p-3 text-[13px] leading-6">
              <p className="mb-0.5 flex items-center gap-1.5 font-semibold">
                <AlertTriangle className="size-3.5 text-warning" aria-hidden />
                本当の落とし穴：{bugSeg.label}
              </p>
              <p>
                <RichText text={bugSeg.feedback} />
              </p>
            </div>
          )}
          <div className="rounded-lg border bg-background/80 p-3 text-[13px] leading-6">
            <p className="mb-0.5 flex items-center gap-1.5 font-semibold text-primary">
              <Lightbulb className="size-3.5" aria-hidden />
              実務での修正方針
            </p>
            <p>
              <RichText text={drill.fix} />
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

export function DesignView({
  drill,
  onComplete,
}: {
  drill: DesignDrill
  onComplete: (correct: boolean) => void
}) {
  const [selected, setSelected] = useState<string[]>([])
  const [submitted, setSubmitted] = useState(false)

  const toggle = (id: string) => {
    if (submitted) return
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const requiredSet = new Set(drill.requiredIds)
  const selectedSet = new Set(selected)
  const isCorrect =
    submitted &&
    requiredSet.size === selectedSet.size &&
    drill.requiredIds.every((id) => selectedSet.has(id))

  const submit = () => {
    if (submitted || selected.length === 0) return
    setSubmitted(true)
    const ok = requiredSet.size === selectedSet.size && drill.requiredIds.every((id) => selectedSet.has(id))
    onComplete(ok)
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-card p-4">
        <p className="mb-1 text-[11px] font-semibold tracking-wide text-primary">作りたい機能・分析要件</p>
        <p className="text-[15px] leading-7 font-medium">
          <RichText text={drill.requirement} />
        </p>
      </div>
      <p className="text-[14px] font-semibold text-foreground">{drill.prompt}</p>
      <ul className="grid gap-2" role="list">
        {drill.options.map((opt) => {
          const isPicked = selectedSet.has(opt.id)
          const isReq = requiredSet.has(opt.id)
          const Icon = isPicked ? CheckSquare : Square
          return (
            <li key={opt.id}>
              <button
                type="button"
                onClick={() => toggle(opt.id)}
                disabled={submitted}
                aria-pressed={isPicked}
                className={cn(
                  'flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left transition-colors',
                  !submitted && !isPicked && 'bg-card hover:bg-accent',
                  !submitted && isPicked && 'border-primary bg-primary/5',
                  submitted && isReq && isPicked && 'border-success bg-success/10',
                  submitted && isReq && !isPicked && 'border-destructive bg-destructive/10',
                  submitted && !isReq && isPicked && 'border-destructive bg-destructive/10',
                  submitted && !isReq && !isPicked && 'bg-card opacity-55',
                )}
              >
                <Icon
                  className={cn(
                    'mt-0.5 size-4 shrink-0',
                    !submitted && isPicked ? 'text-primary' : 'text-muted-foreground',
                  )}
                  aria-hidden
                />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2 text-[15px] leading-6 font-medium">
                    {opt.label}
                    {submitted && isReq && isPicked && (
                      <Badge variant="secondary" className="text-[11px] text-success">
                        正解
                      </Badge>
                    )}
                    {submitted && isReq && !isPicked && (
                      <Badge variant="outline" className="border-destructive/50 text-[11px] text-destructive">
                        必須・未選択
                      </Badge>
                    )}
                    {submitted && !isReq && isPicked && (
                      <Badge variant="outline" className="border-destructive/50 text-[11px] text-destructive">
                        不要
                      </Badge>
                    )}
                  </span>
                  {opt.detail && (
                    <span className="mt-0.5 block text-[12px] leading-5 text-muted-foreground">{opt.detail}</span>
                  )}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      {!submitted && (
        <Button size="lg" className="w-full" disabled={selected.length === 0} onClick={submit}>
          この組み合わせで判定する（{selected.length}件選択中）
        </Button>
      )}
      {submitted && (
        <div
          aria-live="polite"
          className={cn(
            'rounded-xl border p-4 text-[14px] leading-6',
            isCorrect ? 'border-success/40 bg-success/5' : 'border-destructive/40 bg-destructive/5',
          )}
        >
          <p className="mb-1 font-semibold">{isCorrect ? '過不足なく選べました' : '過不足があります'}</p>
          <p>
            <RichText text={drill.explanation} />
          </p>
        </div>
      )}
    </div>
  )
}

export function RecallView({
  drill,
  onReveal,
}: {
  drill: RecallDrill
  onReveal: () => void
}) {
  const [revealed, setRevealed] = useState(false)

  const reveal = () => {
    setRevealed(true)
    onReveal()
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-card p-5">
        <div className="mb-2 flex items-center gap-2">
          <Badge variant="secondary" className="text-[11px]">
            {drill.tag}
          </Badge>
          <span className="text-[12px] text-muted-foreground">頭の中で答えてから確認する</span>
        </div>
        <p className="text-[16px] leading-7 font-semibold">
          <RichText text={drill.question} />
        </p>
      </div>

      {!revealed ? (
        <div className="space-y-3">
          <p className="text-center text-[13px] text-muted-foreground">
            会議で聞かれたつもりで、頭の中で1〜2文の答えを組み立ててから開いてください。
          </p>
          <Button size="lg" className="w-full" onClick={reveal}>
            <Eye aria-hidden />
            答えと確認ポイントを見る
          </Button>
        </div>
      ) : (
        <div aria-live="polite" className="space-y-3">
          <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 text-[14px] leading-6">
            <p className="mb-1 text-[12px] font-semibold text-primary">模範解答</p>
            <p>
              <RichText text={drill.answer} />
            </p>
          </div>
          <div className="rounded-xl border bg-card p-4 text-[13px] leading-6">
            <p className="mb-1.5 font-semibold">確認ポイント（頭の中で言えたか）</p>
            <ul className="space-y-1 text-muted-foreground">
              {drill.keyPoints.map((pt, i) => (
                <li key={i} className="flex items-start gap-2">
                  <Check className="mt-1 size-3.5 shrink-0 text-primary" aria-hidden />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
          {drill.pitfall && (
            <div className="rounded-xl border border-warning/40 bg-warning/5 p-3.5 text-[13px] leading-6">
              <p className="mb-0.5 font-semibold">現場でやりがちな勘違い</p>
              <p>
                <RichText text={drill.pitfall} />
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
