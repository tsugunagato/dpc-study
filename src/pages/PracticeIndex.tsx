import { useMemo } from 'react'
import { Calculator, ChevronRight, Layers, RefreshCw, RotateCcw, Sparkles } from 'lucide-react'
import { drills, drillsByChapter, drillsByTrack, practiceChapters, practiceTracks } from '@/content/practice'
import { terms } from '@/content/glossary'
import { href } from '@/lib/router'
import { selectDueDrillIds, usePracticeProgress } from '@/lib/srs'
import { useKnownTerms } from '@/lib/progress'
import { PageHeader } from '@/components/PageHeader'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export function PracticeIndex() {
  const { state, masteredCount, attemptedCount, reset } = usePracticeProgress()
  const { known } = useKnownTerms()

  const allIds = useMemo(() => drills.map((d) => d.id), [])
  const dueIds = useMemo(() => selectDueDrillIds(drills, state), [state])
  const totalMastered = masteredCount(allIds)

  return (
    <>
      <PageHeader
        title="実践演習"
        lead="仕分け・バグ探し・データ設計・想起の4形式でDPCの実務判断を鍛えます。間違えた問題や怪しい問題は、間隔を空けて自動で再出題されます。"
      />

      <section className="mb-6 rounded-xl border bg-card p-4" aria-label="今日の復習と定着度">
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <p className="text-sm font-semibold">全体の定着度</p>
          <p className="text-sm tabular-nums">
            <span className="text-lg font-bold">{totalMastered}</span> / {drills.length} 問
          </p>
        </div>
        <Progress value={(totalMastered / Math.max(drills.length, 1)) * 100} aria-label="全体の定着率" />
        <div className="mt-4">
          {dueIds.length > 0 ? (
            <Button asChild size="lg" className="w-full">
              <a href={href('/quiz/review')}>
                <RefreshCw className="size-4" aria-hidden />
                今日の復習を始める（{dueIds.length}問）
              </a>
            </Button>
          ) : (
            <p className="rounded-lg bg-muted/50 px-3 py-2.5 text-[13px] leading-5 text-muted-foreground">
              今すぐ復習する問題はありません。下の演習で間違えた問題や「怪しい」と記録した問題が、ここに自動で並びます。
            </p>
          )}
        </div>
      </section>

      <section className="mb-6" aria-labelledby="tracks-heading">
        <div className="mb-2.5 flex items-baseline justify-between px-1">
          <h2 id="tracks-heading" className="text-[15px] font-bold">
            テーマ別 実践演習
          </h2>
          <span className="text-[12px] text-muted-foreground">1回6問ずつ進行</span>
        </div>
        <ul className="grid gap-2.5">
          {practiceTracks.map((t) => {
            const list = drillsByTrack(t.id)
            const ids = list.map((d) => d.id)
            const done = masteredCount(ids)
            const tried = attemptedCount(ids)
            return (
              <li key={t.id}>
                <a href={href(`/quiz/track-${t.id}`)} className="block">
                  <Card className="gap-1.5 py-3.5 transition-colors hover:bg-accent/40">
                    <CardHeader className="px-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-primary">{t.subtitle}</span>
                        <Badge
                          variant={done === list.length ? 'default' : 'secondary'}
                          className="text-[11px] tabular-nums"
                        >
                          {tried === 0 ? `${list.length}問・未着手` : `定着 ${done} / ${list.length}`}
                        </Badge>
                      </div>
                      <CardTitle className="flex items-center justify-between text-[15px]">
                        {t.title}
                        <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
                      </CardTitle>
                      <CardDescription className="text-[13px] leading-5">{t.description}</CardDescription>
                    </CardHeader>
                  </Card>
                </a>
              </li>
            )
          })}
        </ul>

        <a href={href('/quiz/lab')} className="mt-3 block">
          <Card className="gap-1 border-primary/35 bg-primary/5! py-3.5 transition-colors hover:bg-primary/10!">
            <CardHeader className="px-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                  <Sparkles className="size-3.5" aria-hidden />
                  令和8年 実データ連動
                </span>
              </div>
              <CardTitle className="flex items-center justify-between text-[15px]">
                <span className="inline-flex items-center gap-2">
                  <Calculator className="size-4 text-primary" aria-hidden />
                  点数・病院係数シミュレータ演習
                </span>
                <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
              </CardTitle>
              <CardDescription className="text-[13px] leading-5">
                実在のDPCコードと病院係数を使い、入院期間Ⅰ〜Ⅲの単価変化や病院間の収益差を触りながら確かめます。
              </CardDescription>
            </CardHeader>
          </Card>
        </a>
      </section>

      <details className="mb-5 rounded-xl border bg-card">
        <summary className="flex cursor-pointer items-center justify-between px-4 py-3 text-[14px] font-semibold">
          <span>章別に演習を選ぶ（全{practiceChapters.length}区分）</span>
          <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
        </summary>
        <ul className="divide-y border-t">
          {practiceChapters.map((c) => {
            const list = drillsByChapter(c.id)
            const ids = list.map((d) => d.id)
            const done = masteredCount(ids)
            const tried = attemptedCount(ids)
            return (
              <li key={c.id}>
                <a
                  href={href(`/quiz/${c.id}`)}
                  className="flex items-center justify-between gap-2 px-4 py-2.5 text-[14px] transition-colors hover:bg-accent/40"
                >
                  <span className="min-w-0 truncate">{c.title}</span>
                  <span className="flex shrink-0 items-center gap-1.5 text-[12px] tabular-nums text-muted-foreground">
                    {tried === 0 ? `${list.length}問` : `定着 ${done}/${list.length}`}
                    <ChevronRight className="size-3.5" aria-hidden />
                  </span>
                </a>
              </li>
            )
          })}
        </ul>
      </details>

      <a href={href('/cards')} className="block">
        <Card className="gap-1 py-3 transition-colors hover:bg-accent/40">
          <CardHeader className="px-4">
            <CardTitle className="flex items-center justify-between text-[15px]">
              <span className="inline-flex items-center gap-2">
                <Layers className="size-4 text-muted-foreground" aria-hidden />
                単語カード（用語クイック確認）
              </span>
              <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
            </CardTitle>
            <CardDescription className="tabular-nums">
              用語集の{terms.length}語・覚えた {known.length}語
            </CardDescription>
          </CardHeader>
        </Card>
      </a>

      <div className="mt-8 text-center">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            if (window.confirm('演習の定着度と復習スケジュールをすべてリセットします。よろしいですか？')) reset()
          }}
        >
          <RotateCcw aria-hidden />
          演習の記録をリセット
        </Button>
      </div>
    </>
  )
}
