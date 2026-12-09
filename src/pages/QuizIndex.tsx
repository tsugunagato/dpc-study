import { ChevronRight, Layers, RotateCcw } from 'lucide-react'
import { questions, quizChapters } from '@/content/quiz'
import { terms } from '@/content/glossary'
import { href } from '@/lib/router'
import { useKnownTerms, useQuizProgress } from '@/lib/progress'
import { PageHeader } from '@/components/PageHeader'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'

export function QuizIndex() {
  const { correctCount, answeredCount, reset } = useQuizProgress()
  const { known } = useKnownTerms()
  const totalCorrect = quizChapters.reduce((n, c) => n + correctCount(c.id), 0)
  return (
    <>
      <PageHeader title="クイズ・単語カード" lead="各章5問ずつ。最後に答えた結果がこの端末に保存されます。" />
      <div className="mb-5 rounded-xl border bg-card p-4">
        <div className="mb-2 flex items-baseline justify-between">
          <p className="text-sm font-medium">全体の正解数</p>
          <p className="text-sm tabular-nums">
            <span className="text-lg font-bold">{totalCorrect}</span> / {questions.length}
          </p>
        </div>
        <Progress value={(totalCorrect / Math.max(questions.length, 1)) * 100} aria-label="全体の正解率" />
      </div>
      <ul className="grid gap-2">
        {quizChapters.map((c) => {
          const total = questions.filter((q) => q.chapter === c.id).length
          const done = correctCount(c.id)
          const answered = answeredCount(c.id)
          return (
            <li key={c.id}>
              <a href={href(`/quiz/${c.id}`)} className="block">
                <Card className="gap-1 py-3 transition-colors hover:bg-accent/40">
                  <CardHeader className="px-4">
                    <CardTitle className="flex items-center justify-between text-[15px]">
                      {c.title}
                      <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
                    </CardTitle>
                    <CardDescription className="tabular-nums">
                      {answered === 0 ? `${total}問・未回答` : `正解 ${done} / ${total}`}
                    </CardDescription>
                  </CardHeader>
                </Card>
              </a>
            </li>
          )
        })}
      </ul>
      <a href={href('/cards')} className="mt-4 block">
        <Card className="gap-1 border-primary/30 bg-primary/5! py-3 transition-colors hover:bg-primary/10!">
          <CardHeader className="px-4">
            <CardTitle className="flex items-center justify-between text-[15px]">
              <span className="inline-flex items-center gap-2">
                <Layers className="size-4 text-primary" aria-hidden />
                単語カード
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
            if (window.confirm('クイズの回答結果をすべて消します。よろしいですか？')) reset()
          }}
        >
          <RotateCcw aria-hidden />
          回答結果をリセット
        </Button>
      </div>
    </>
  )
}
