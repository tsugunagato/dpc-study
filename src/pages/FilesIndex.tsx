import { ChevronRight } from 'lucide-react'
import { dataFiles, joins } from '@/content/files'
import { href } from '@/lib/router'
import { PageHeader } from '@/components/PageHeader'
import { SourceList } from '@/components/SourceList'
import { JoinDiagram } from '@/components/JoinDiagram'
import { FileMapFigure } from '@/components/figures/svgFigures'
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
        <h2 className="mb-1 text-lg font-bold">ファイルの全体図</h2>
        <p className="mb-4 text-sm leading-6 text-muted-foreground">
          8つのファイルが、どの単位のデータで、どこでつながるかを1枚にした図です（ER図のような見方）。箱を押すと、そのファイルのカードを開きます。
        </p>
        <figure className="rounded-xl border bg-card p-3" data-shot="ファイルの全体図">
          <FileMapFigure linkTo={(id) => href(`/files/${id}`)} />
          <dl className="mt-3 grid gap-1.5 text-[12.5px] leading-5">
            {MAP_KEYS.map(([k, v]) => (
              <div key={k} className="flex gap-2">
                <dt className="w-[4.5em] shrink-0 font-semibold">{k}</dt>
                <dd className="min-w-0 text-muted-foreground">{v}</dd>
              </div>
            ))}
          </dl>
          <figcaption className="mt-3 text-[12px] leading-5 text-muted-foreground">
            線の上の言葉は、結ぶときに使う項目のまとまりです。実線は入院単位、破線は患者単位、点線は病棟の対応表を経由する結び方です。色の意味はこの図の中だけのものです。結ぶときの注意は、下の「ファイル同士の結合キー」を見てください。
          </figcaption>
        </figure>
      </section>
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

const MAP_KEYS: [string, string][] = [
  ['入院', '施設コード＋データ識別番号＋入院年月日。様式1は、統括診療情報番号が0の親様式1に絞ってから結ぶ'],
  ['入院・日', '「入院」＋実施年月日。どちらのファイルも同じ日に複数の行があるので、先に絞るか日ごとに集計してから結ぶ'],
  ['入院・月', '「入院」＋実施年月。Kファイルは月ごとに作られる'],
  ['退院日', '「入院」＋退院年月日。様式1の退院年月日は、ヘッダではなくA000030に入っている'],
  ['患者', '施設コード＋データ識別番号。外来EFには入院年月日がないので、患者単位でしか結べない'],
  ['病棟', '病棟コード＋調査年月。EFとHの病棟コードは、様式3-4の対応を経由して結ぶ'],
]
