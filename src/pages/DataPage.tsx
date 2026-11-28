import { ExternalLink } from 'lucide-react'
import { getSource } from '@/content/sources'
import { PageHeader } from '@/components/PageHeader'
import { SourceList } from '@/components/SourceList'
import { Blocks } from '@/components/Blocks'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

const planned = [
  { title: 'MDC構成比', desc: '施設類型ごとに、どのMDC（主要診断群）の患者が多いか' },
  { title: '診断群分類別の在院日数', desc: '診断群分類ごとの患者数と在院日数の平均' },
  { title: '病院名検索', desc: '病院ごとの施設概要・MDC別件数' },
  { title: '医療圏別', desc: '二次医療圏ごとのMDC別患者数' },
]

export function DataPage() {
  const r6 = getSource('r6Results')
  return (
    <>
      <PageHeader
        title="データを見る"
        lead="令和6年度「退院患者調査」の公開集計を、スマホで見やすく表示するビューアです。第3弾で公開予定です。"
      />
      <Card className="mb-6 gap-2 py-4">
        <CardHeader className="px-4">
          <CardTitle className="text-base">公開集計の元データ</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 px-4 text-[14px] leading-6">
          <p>
            厚生労働省のサイトで、約90本のExcelファイルとして公開されています。本アプリでは、必要な列だけをJSONに変換して同梱する予定です。
          </p>
          <a
            href={r6.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-start gap-1 break-all text-primary underline-offset-2 hover:underline"
          >
            {r6.title}
            <ExternalLink className="mt-1 size-3 shrink-0" aria-hidden />
          </a>
        </CardContent>
      </Card>
      <h2 className="mb-2 text-lg font-bold">作成予定のビュー</h2>
      <ul className="mb-8 grid gap-2">
        {planned.map((p) => (
          <li key={p.title} className="flex items-start justify-between gap-3 rounded-lg border border-dashed bg-card p-3">
            <div>
              <p className="font-medium">{p.title}</p>
              <p className="text-[13px] leading-5 text-muted-foreground">{p.desc}</p>
            </div>
            <Badge variant="outline" className="shrink-0">
              準備中
            </Badge>
          </li>
        ))}
      </ul>
      <h2 className="mb-2 text-lg font-bold">サマライズペーパーから（令和6年度）</h2>
      <Blocks
        blocks={[
          {
            type: 'table',
            caption: '在院日数の平均の年次推移',
            head: ['施設類型', '令和5年度', '令和6年度'],
            rows: [
              ['大学病院本院群', '11.50', '11.34'],
              ['DPC特定病院群', '11.12', '11.03'],
              ['DPC標準病院群', '11.72', '11.50'],
              ['DPC準備病院', '12.44', '12.13'],
              ['出来高算定病院', '13.12', '12.91'],
            ],
          },
          {
            type: 'table',
            caption: '救急車による搬送の率',
            head: ['施設類型', '令和5年度', '令和6年度'],
            rows: [
              ['大学病院本院群', '10.1%', '10.3%'],
              ['DPC特定病院群', '19.8%', '20.1%'],
              ['DPC標準病院群', '22.2%', '22.7%'],
              ['DPC準備病院', '18.8%', '19.2%'],
              ['出来高算定病院', '14.7%', '14.6%'],
            ],
          },
        ]}
      />
      <SourceList refs={[{ id: 'r6Summary', page: '2ページ' }, { id: 'r6Results' }]} />
    </>
  )
}
