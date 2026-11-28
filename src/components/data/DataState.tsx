import { ExternalLink, Loader2 } from 'lucide-react'
import type { DatasetMeta } from '@/lib/dataset'

export function Loading() {
  return (
    <p className="flex items-center gap-2 py-8 text-sm text-muted-foreground" role="status">
      <Loader2 className="size-4 animate-spin" aria-hidden />
      データを読み込んでいます
    </p>
  )
}

export function LoadError({ message }: { message: string }) {
  return (
    <p className="py-8 text-sm text-destructive" role="alert">
      データを読み込めませんでした（{message}）。通信状況を確かめて、ページを再読み込みしてください。
    </p>
  )
}

/** データごとの出典（PDL1.0 の出典記載と加工表示） */
export function DatasetSource({ meta }: { meta: DatasetMeta }) {
  return (
    <p className="mt-6 rounded-lg border bg-muted/40 p-3 text-[12px] leading-5 text-muted-foreground">
      出典：「{meta.source.title}」（厚生労働省）
      <a
        href={meta.source.url}
        target="_blank"
        rel="noopener noreferrer"
        className="ml-1 inline-flex items-center gap-0.5 break-all text-primary underline-offset-2 hover:underline"
      >
        {meta.source.url}
        <ExternalLink className="size-3 shrink-0" aria-hidden />
      </a>
      を加工して作成（必要な行・列のみ抽出）。厚生労働省が作成したものではありません。
    </p>
  )
}
