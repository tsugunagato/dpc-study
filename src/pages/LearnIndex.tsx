import { ChevronRight, Database, NotebookPen } from 'lucide-react'
import { useNotes } from '@/lib/notes'
import { chapterParts, chapters } from '@/content/chapters'
import { drillsByChapter } from '@/content/practice'
import { href } from '@/lib/router'
import { usePracticeProgress } from '@/lib/srs'
import { PageHeader } from '@/components/PageHeader'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export function LearnIndex() {
  const { masteredCount } = usePracticeProgress()
  const { notes } = useNotes()
  const unsent = notes.filter((n) => !n.sentAt).length
  return (
    <>
      <PageHeader
        title="病院データを学ぶ"
        lead="厚生労働省の公開資料をもとに、医療費と病院のきほんから始まり、DPC制度と提出データ、電子レセプト・施設基準・病床機能報告・NDBまでを3部構成で整理しました。医療知識がなくても、上から順に読むと全体がつながります。"
      />
      <a
        href={href('/notes')}
        className="mb-6 flex items-center justify-between rounded-lg border bg-card px-4 py-3 text-[14px] hover:bg-muted"
      >
        <span className="flex items-center gap-2">
          <NotebookPen className="size-4 text-muted-foreground" aria-hidden />
          わからないメモ
        </span>
        <span className="flex items-center gap-1 text-[13px] text-muted-foreground">
          {notes.length > 0 ? `${notes.length}件${unsent ? `（未送信 ${unsent}）` : ''}` : 'まだありません'}
          <ChevronRight className="size-4" aria-hidden />
        </span>
      </a>
      <div className="space-y-8">
        {chapterParts.map((part) => {
          const partChapters = chapters
            .map((chapter, index) => ({ chapter, index }))
            .filter(({ chapter }) => chapter.part === part.id)
          return (
            <section key={part.id} aria-labelledby={`part-${part.id}`}>
              <div className="mb-3 px-1">
                <p className="text-xs font-semibold tracking-wide text-primary">{part.label}</p>
                <h2 id={`part-${part.id}`} className="text-[17px] font-bold">
                  {part.title}
                </h2>
                <p className="mt-0.5 text-[13px] leading-5 text-muted-foreground">{part.lead}</p>
              </div>
              <ol className="space-y-3">
                {partChapters.map(({ chapter: c, index: i }) => {
                  const chapterDrills = drillsByChapter(c.id)
                  const total = chapterDrills.length
                  const done = masteredCount(chapterDrills.map((d) => d.id))
                  return (
                    <li key={c.id}>
                      <a href={href(`/learn/${c.id}`)} className="block">
                        <Card className="gap-2 py-4 transition-colors hover:bg-accent/40">
                          <CardHeader className="px-4">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-medium text-primary">第{i + 1}章</span>
                              {total > 0 && (
                                <Badge
                                  variant={done === total ? 'default' : 'secondary'}
                                  className="text-xs font-medium whitespace-nowrap tabular-nums"
                                >
                                  演習 {done}/{total}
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
              </ol>
            </section>
          )
        })}
        <section aria-labelledby="part-appendix">
          <div className="mb-3 px-1">
            <h2 id="part-appendix" className="text-[17px] font-bold">
              付録・リファレンス
            </h2>
          </div>
          <a href={href('/files')} className="block">
            <Card className="gap-2 border-primary/30 bg-primary/5! py-4 transition-colors hover:bg-primary/10!">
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
                  提出される8種類のファイルを、1ファイル1カードで解説します。結合キーの図とSQLサンプルもあります。
                </CardDescription>
              </CardContent>
            </Card>
          </a>
        </section>
      </div>
    </>
  )
}
