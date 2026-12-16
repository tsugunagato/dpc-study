import { useState } from 'react'
import { BookOpen, ChevronRight, MessageCircleQuestion, RotateCcw } from 'lucide-react'
import {
  drills,
  drillsByChapter,
  drillsByTrack,
  findDrill,
  practiceChapters,
  practiceTracks,
} from '@/content/practice'
import { drillKindLabel, type DrillItem, type PracticeTrackId } from '@/content/practiceTypes'
import type { QuizChapterId } from '@/content/types'
import { href } from '@/lib/router'
import { nextIntervalLabel, selectDueDrillIds, selectTrackBatch, usePracticeProgress, type Confidence, type SrsState } from '@/lib/srs'
import { useOpenNote } from '@/components/notes/NoteCapture'
import { PageHeader } from '@/components/PageHeader'
import { SourceList } from '@/components/SourceList'
import { BugView, ClassifyView, DesignView, RecallView } from '@/components/practice/DrillViews'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { NotFound } from './NotFound'

const BATCH_SIZE = 6

type ResolvedSession = {
  eyebrow: string
  title: string
  learnPath?: string
  items: DrillItem[]
  isBatched: boolean
}

function resolveTarget(target: string, state: SrsState): ResolvedSession | null {
  if (target === 'review') {
    const dueIds = selectDueDrillIds(drills, state)
    const items = dueIds
      .slice(0, BATCH_SIZE)
      .map((id) => findDrill(id))
      .filter((d): d is DrillItem => d != null)
    return { eyebrow: '今日の復習', title: '間隔反復レビュー', items, isBatched: true }
  }
  if (target.startsWith('track-')) {
    const trackId = target.slice(6) as PracticeTrackId
    const meta = practiceTracks.find((t) => t.id === trackId)
    if (!meta) return null
    const { batch } = selectTrackBatch(drillsByTrack(trackId), state, BATCH_SIZE)
    return {
      eyebrow: `テーマ別演習 ・ ${meta.subtitle}`,
      title: meta.title,
      items: batch,
      isBatched: true,
    }
  }
  const ch = practiceChapters.find((c) => c.id === target)
  if (!ch) return null
  return {
    eyebrow: '章別演習',
    title: ch.title,
    learnPath: ch.learnPath,
    items: drillsByChapter(ch.id as QuizChapterId),
    isBatched: false,
  }
}

export function PracticeRun({ target }: { target: string }) {
  const { state, recordGrade } = usePracticeProgress()
  const openNote = useOpenNote()

  // セッション開始時の出題リストを固定（解答中に復習キューの順番がずれないようにする）
  const [session, setSession] = useState<ResolvedSession | null>(() => resolveTarget(target, state))
  const [index, setIndex] = useState(0)
  const [ready, setReady] = useState(false)
  const [lastCorrect, setLastCorrect] = useState<boolean | null>(null)
  const [goodCount, setGoodCount] = useState(0)
  const [againCount, setAgainCount] = useState(0)

  if (!session) return <NotFound />

  if (session.items.length === 0) {
    return (
      <div>
        <PageHeader eyebrow={session.eyebrow} title={session.title} back={{ to: '/quiz', label: '演習' }} />
        <div className="rounded-xl border bg-card p-6 text-center">
          <p className="text-base font-semibold">今日の復習はすべて完了しています。</p>
          <p className="mt-1 text-sm text-muted-foreground">
            テーマ別演習を進めると、間違えた問題や怪しい問題が次の復習スケジュールに加わります。
          </p>
        </div>
        <div className="mt-4">
          <Button asChild size="lg" className="w-full">
            <a href={href('/quiz')}>演習トップへ戻る</a>
          </Button>
        </div>
      </div>
    )
  }

  const finished = index >= session.items.length
  if (finished) {
    const nextBatch = resolveTarget(target, state)
    const remainingDue = target === 'review' ? selectDueDrillIds(drills, state).length : 0
    return (
      <div>
        <PageHeader eyebrow={session.eyebrow} title={session.title} back={{ to: '/quiz', label: '演習' }} />
        <div className="rounded-xl border bg-card p-6 text-center">
          <p className="text-sm text-muted-foreground">セッション完了</p>
          <p className="my-2 text-4xl font-bold tabular-nums">
            {goodCount} <span className="text-xl font-medium text-muted-foreground">/ {session.items.length}</span>
          </p>
          <p className="text-sm text-muted-foreground">
            {againCount === 0
              ? '全問クリアです。次回の復習日に自動で再出題されます。'
              : `${againCount}問を「今日の復習」へ入れました。時間をおいて解き直せます。`}
          </p>
        </div>
        <div className="mt-4 grid gap-2">
          {nextBatch && nextBatch.items.length > 0 && (
            <Button
              size="lg"
              onClick={() => {
                setSession(nextBatch)
                setIndex(0)
                setReady(false)
                setLastCorrect(null)
                setGoodCount(0)
                setAgainCount(0)
              }}
            >
              <RotateCcw aria-hidden />
              {target === 'review'
                ? `残りの復習へ進む（あと${remainingDue}問）`
                : session.isBatched
                  ? `次の${nextBatch.items.length}問へ進む`
                  : 'もう一度解く'}
            </Button>
          )}
          {session.learnPath && (
            <Button asChild variant="outline" size="lg">
              <a href={href(session.learnPath)}>
                <BookOpen aria-hidden />
                該当の章を読み直す
              </a>
            </Button>
          )}
          <Button asChild variant="ghost" size="lg">
            <a href={href('/quiz')}>演習トップへ</a>
          </Button>
        </div>
      </div>
    )
  }

  const drill = session.items[index]
  const prevRec = state[drill.id]
  const chapterMeta = practiceChapters.find((c) => c.id === drill.chapter)

  const handleObjectiveComplete = (correct: boolean) => {
    setLastCorrect(correct)
    setReady(true)
    if (!correct) {
      recordGrade(drill.id, 'again')
      setAgainCount((n) => n + 1)
    }
  }

  const advanceWithGrade = (grade: Confidence) => {
    if (drill.kind === 'recall' || lastCorrect !== false) {
      recordGrade(drill.id, grade)
      if (grade === 'again') setAgainCount((n) => n + 1)
      else setGoodCount((n) => n + 1)
    }
    setIndex((n) => n + 1)
    setReady(false)
    setLastCorrect(null)
  }

  return (
    <div>
      <PageHeader eyebrow={session.eyebrow} title={session.title} back={{ to: '/quiz', label: '演習' }} />
      <div className="mb-3 flex items-center gap-3">
        <Progress
          value={((index + (ready ? 1 : 0)) / session.items.length) * 100}
          className="flex-1"
          aria-label="進み具合"
        />
        <span className="text-sm tabular-nums text-muted-foreground">
          {index + 1} / {session.items.length}
        </span>
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Badge variant="outline" className="text-[11px]">
          {drillKindLabel(drill.kind)}
        </Badge>
        {chapterMeta && <span className="text-[12px] text-muted-foreground">{chapterMeta.title}</span>}
      </div>

      {drill.kind === 'classify' && (
        <ClassifyView key={drill.id} drill={drill} onComplete={handleObjectiveComplete} />
      )}
      {drill.kind === 'bug' && <BugView key={drill.id} drill={drill} onComplete={handleObjectiveComplete} />}
      {drill.kind === 'design' && <DesignView key={drill.id} drill={drill} onComplete={handleObjectiveComplete} />}
      {drill.kind === 'recall' && <RecallView key={drill.id} drill={drill} onReveal={() => setReady(true)} />}

      {ready && (
        <div className="mt-5 space-y-3">
          {drill.kind === 'recall' ? (
            <div className="space-y-2">
              <p className="text-center text-[12px] font-medium text-muted-foreground">
                手応えを選ぶと次回の復習間隔が決まります
              </p>
              <div className="grid grid-cols-3 gap-2">
                <Button variant="outline" className="h-auto flex-col gap-0.5 py-2.5" onClick={() => advanceWithGrade('again')}>
                  <span className="text-[13px] font-semibold text-destructive">出てこない</span>
                  <span className="text-[11px] text-muted-foreground">{nextIntervalLabel(prevRec, 'again')}</span>
                </Button>
                <Button variant="outline" className="h-auto flex-col gap-0.5 py-2.5" onClick={() => advanceWithGrade('hard')}>
                  <span className="text-[13px] font-semibold">怪しい</span>
                  <span className="text-[11px] text-muted-foreground">{nextIntervalLabel(prevRec, 'hard')}</span>
                </Button>
                <Button className="h-auto flex-col gap-0.5 py-2.5" onClick={() => advanceWithGrade('good')}>
                  <span className="text-[13px] font-semibold">即答できた</span>
                  <span className="text-[11px] opacity-85">{nextIntervalLabel(prevRec, 'good')}</span>
                </Button>
              </div>
            </div>
          ) : lastCorrect === false ? (
            <Button size="lg" className="w-full" onClick={() => advanceWithGrade('again')}>
              {index + 1 < session.items.length ? '次の問題へ（復習リストに追加済み）' : '結果を見る'}
              <ChevronRight aria-hidden />
            </Button>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              <Button variant="outline" size="lg" onClick={() => advanceWithGrade('hard')}>
                怪しいので1日後に復習
              </Button>
              <Button size="lg" onClick={() => advanceWithGrade('good')}>
                {index + 1 < session.items.length
                  ? `次へ（次は${nextIntervalLabel(prevRec, 'good')}）`
                  : '結果を見る'}
                <ChevronRight aria-hidden />
              </Button>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[13px]">
            {drill.reviewPath && (
              <a
                href={href(drill.reviewPath)}
                className="inline-flex items-center gap-1 text-primary hover:underline"
              >
                <BookOpen className="size-3.5" aria-hidden />
                {drill.reviewLabel ?? '該当箇所を読み直す'}
              </a>
            )}
            {openNote && (
              <button
                type="button"
                onClick={() => openNote({ anchor: { type: 'quiz', questionId: drill.id, chapterId: drill.chapter } })}
                className="ml-auto flex items-center gap-1 text-muted-foreground hover:text-foreground"
              >
                <MessageCircleQuestion className="size-3.5" aria-hidden />
                解説がわかりにくい
              </button>
            )}
          </div>
          <SourceList refs={drill.sources} />
        </div>
      )}
    </div>
  )
}
