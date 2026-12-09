import { ExternalLink } from 'lucide-react'
import { sources, CHECKED_AT } from '@/content/sources'
import { PageHeader } from '@/components/PageHeader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function SourcesPage() {
  return (
    <>
      <PageHeader
        title="出典リンク集"
        lead={`本アプリで使っている厚生労働省の資料です（${CHECKED_AT}に確認）。制度の歴史の一部は、厚生労働科学研究の報告書も参照しています。制度やコードの正確な内容は、必ずこちらの元資料で確認してください。`}
        back={{ to: '/search', label: '調べる' }}
      />
      <ul className="grid gap-3">
        {sources.map((s) => (
          <li key={s.id}>
            <Card className="gap-2 py-4">
              <CardHeader className="px-4">
                <CardTitle className="text-[15px] leading-6!">{s.title}</CardTitle>
                {s.edition && <p className="text-xs text-muted-foreground">{s.edition}</p>}
                {s.publisher && <p className="text-xs text-muted-foreground">{s.publisher}</p>}
              </CardHeader>
              <CardContent className="space-y-1.5 px-4 text-[13px] leading-5">
                <p>
                  <span className="text-muted-foreground">使っている箇所：</span>
                  {s.usedFor}
                </p>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-start gap-1 break-all text-primary underline-offset-2 hover:underline"
                >
                  {s.url}
                  <ExternalLink className="mt-0.5 size-3 shrink-0" aria-hidden />
                </a>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
      <section className="mt-8 rounded-xl border bg-muted/40 p-4 text-[13px] leading-6">
        <h2 className="mb-1 font-semibold">利用条件について</h2>
        <p>
          厚生労働省ホームページのコンテンツは、権利表記がない限り「公共データ利用規約（第1.0版）」（PDL1.0）に準拠して利用できます。本アプリは同規約に従い、各ページに出典を記載し、資料を要約・加工して作成したことを明記しています。厚生労働省のロゴ等は使用していません。
        </p>
      </section>
    </>
  )
}
