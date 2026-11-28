import { ChevronRight } from 'lucide-react'
import { dataFiles, joins } from '@/content/files'
import { href } from '@/lib/router'
import { PageHeader } from '@/components/PageHeader'
import { SourceList } from '@/components/SourceList'
import { JoinDiagram } from '@/components/JoinDiagram'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export function FilesIndex() {
  return (
    <>
      <PageHeader
        title="データファイル図鑑"
        lead="DPC調査で病院が提出するファイルは8種類です。1ファイル1カードで、中身・1行の単位・キー項目・用途・落とし穴をまとめました。"
      />
      <ul className="grid gap-3">
        {dataFiles.map((f) => (
          <li key={f.id}>
            <a href={href(`/files/${f.id}`)} className="block">
              <Card className="gap-1 py-4 transition-colors hover:bg-accent/40">
                <CardHeader className="px-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">{f.short}</Badge>
                    {f.filename && (
                      <code className="font-mono text-xs text-muted-foreground">{f.filename}</code>
                    )}
                  </div>
                  <CardTitle className="flex items-center justify-between text-base">
                    {f.name}
                    <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
                  </CardTitle>
                  <CardDescription className="leading-6">{f.summary}</CardDescription>
                </CardHeader>
              </Card>
            </a>
          </li>
        ))}
      </ul>
      <section className="mt-10">
        <h2 className="mb-1 text-lg font-bold">ファイル同士の結合キー</h2>
        <p className="mb-4 text-sm leading-6 text-muted-foreground">
          どの項目でファイルをつなげるかをまとめた図です。項目名は実施説明資料の表記です。
        </p>
        <JoinDiagram joins={joins} />
        <a
          href={href('/files/sql')}
          className="mt-4 flex items-center justify-between rounded-lg border border-primary/30 bg-primary/5 px-4 py-3 text-[14px] font-medium text-primary hover:bg-primary/10"
        >
          結合のサンプル（SQL）を見る
          <ChevronRight className="size-4" aria-hidden />
        </a>
      </section>
      <SourceList refs={[{ id: 'spec', page: '5〜10、19〜244ページ' }]} />
    </>
  )
}
