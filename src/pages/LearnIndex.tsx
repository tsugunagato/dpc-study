import { ChevronRight, Database } from 'lucide-react'
import { chapters } from '@/content/chapters'
import { questions } from '@/content/quiz'
import { href } from '@/lib/router'
import { useQuizProgress } from '@/lib/progress'
import { PageHeader } from '@/components/PageHeader'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export function LearnIndex() {
  const { correctCount } = useQuizProgress()
  return (
    <>
      <PageHeader
        title="病院データを学ぶ"
        lead="厚生労働省の公開資料をもとに、DPCデータを入り口に、レセプト・施設基準・病床機能報告・NDBまで、病院データのしくみをエンジニア向けに整理しました。上から順に読むと全体がつながります。"
      />
      <ol className="space-y-3">
        {chapters.map((c, i) => {
          const total = questions.filter((q) => q.chapter === c.id).length
          const done = correctCount(c.id)
          return (
            <li key={c.id}>
              <a href={href(`/learn/${c.id}`)} className="block">
                <Card className="gap-2 py-4 transition-colors hover:bg-accent/40">
                  <CardHeader className="px-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-medium text-primary">第{i + 1}章</span>
                      {total > 0 && (
                        <Badge variant={done === total ? 'default' : 'secondary'} className="tabular-nums">
                          クイズ {done}/{total}
                        </Badge>
                      )}
                    </div>
                    <CardTitle className="flex items-center justify-between text-base">
                      {c.title}
                      <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-4">
                    <CardDescription className="leading-6">{c.lead}</CardDescription>
                  </CardContent>
                </Card>
              </a>
            </li>
          )
        })}
        <li>
          <a href={href('/files')} className="block">
            <Card className="gap-2 border-primary/30 bg-primary/5 py-4 transition-colors hover:bg-primary/10">
              <CardHeader className="px-4">
                <span className="text-xs font-medium text-primary">付録</span>
                <CardTitle className="flex items-center justify-between text-base">
                  <span className="inline-flex items-center gap-2">
                    <Database className="size-4 text-primary" aria-hidden />
                    データファイル図鑑
                  </span>
                  <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4">
                <CardDescription className="leading-6">
                  提出される8種類のファイルを、1ファイル1カードで解説します。結合キーの図もあります。
                </CardDescription>
              </CardContent>
            </Card>
          </a>
        </li>
      </ol>
    </>
  )
}
