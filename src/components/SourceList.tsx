import { ExternalLink } from 'lucide-react'
import { getSource, CHECKED_AT } from '@/content/sources'
import type { SourceRef } from '@/content/types'

/** 各ページ末尾の出典欄（公共データ利用規約 第1.0版の出典記載・加工表示） */
export function SourceList({ refs }: { refs: SourceRef[] }) {
  if (refs.length === 0) return null
  return (
    <section aria-labelledby="sources-heading" data-dopa-skip className="mt-8 rounded-xl border bg-muted/40 p-4">
      <h2 id="sources-heading" className="mb-2 text-sm font-semibold">
        出典
      </h2>
      <ul className="space-y-2 text-[13px] leading-5">
        {refs.map((ref, i) => {
          const s = getSource(ref.id)
          return (
            <li key={i}>
              「{s.title}」（{s.publisher ?? '厚生労働省'}）
              {s.edition && <span className="text-muted-foreground">［{s.edition}］</span>}
              {ref.page && <span className="text-muted-foreground"> {ref.page}</span>}
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-1 inline-flex items-center gap-0.5 break-all text-primary underline-offset-2 hover:underline"
              >
                {s.url}
                <ExternalLink className="size-3 shrink-0" aria-hidden />
              </a>
            </li>
          )
        })}
      </ul>
      <p className="mt-3 text-xs leading-5 text-muted-foreground">
        上記の資料をもとに、本アプリの作成者が要約・加工して作成しました（{CHECKED_AT}に確認）。厚生労働省が作成したものではありません。
      </p>
    </section>
  )
}
