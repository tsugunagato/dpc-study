import { useEffect, useMemo, useState } from 'react'
import { useSearchMisses } from '@/lib/notes'
import { BookMarked, ChevronRight, Hash, Search, X } from 'lucide-react'
import { terms } from '@/content/glossary'
import { getDataFile } from '@/content/files'
import type { Term } from '@/content/types'
import { href } from '@/lib/router'
import { PageHeader } from '@/components/PageHeader'
import { SourceList } from '@/components/SourceList'
import { RichText } from '@/components/RichText'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

const categories = ['すべて', '制度', '病院', 'コード', 'データ', '提出', '診療'] as const

/** ひらがな・カタカナ・全角英数を寄せて比較する */
function normalize(s: string) {
  return s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/\s+/g, '')
}

export function SearchPage() {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<(typeof categories)[number]>('すべて')
  const results = useMemo(() => {
    const nq = normalize(q)
    return terms
      .filter((t) => cat === 'すべて' || t.category === cat)
      .filter(
        (t) =>
          !nq ||
          normalize(t.term).includes(nq) ||
          normalize(t.reading).includes(nq) ||
          normalize(t.definition).includes(nq),
      )
      .sort((a, b) => a.reading.localeCompare(b.reading, 'ja'))
  }, [q, cat])

  // 1件も見つからなかった言葉を、手を止めてから少し待って記録する（解説が足りない用語の候補）
  const { add: addMiss } = useSearchMisses()
  const missed = cat === 'すべて' && q.trim().length > 0 && results.length === 0 ? q.trim() : ''
  useEffect(() => {
    if (!missed) return
    const t = window.setTimeout(() => addMiss(missed), 1500)
    return () => window.clearTimeout(t)
    // addMiss は毎回作り直されるので依存に入れない
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [missed])

  const sourceRefs = useMemo(() => {
    const seen = new Map<string, Term['sources'][number]>()
    for (const t of terms) for (const s of t.sources) if (!seen.has(s.id)) seen.set(s.id, { id: s.id })
    return [...seen.values()]
  }, [])

  return (
    <>
      <PageHeader title="調べる" lead="用語集と、DPCコード解読ツール、出典リンク集です。" />
      <div className="mb-6 grid grid-cols-2 gap-2">
        <a href={href('/search/sources')} className="block">
          <Card className="h-full gap-1 py-3 transition-colors hover:bg-accent/40">
            <CardHeader className="px-3">
              <BookMarked className="size-4 text-primary" aria-hidden />
              <CardTitle className="flex items-center justify-between text-sm">
                出典リンク集
                <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
              </CardTitle>
              <CardDescription className="text-xs!">元資料の一覧</CardDescription>
            </CardHeader>
          </Card>
        </a>
        <a href={href('/search/decode')} className="block">
          <Card className="h-full gap-1 py-3 transition-colors hover:bg-accent/40">
            <CardHeader className="px-3">
              <Hash className="size-4 text-primary" aria-hidden />
              <CardTitle className="flex items-center justify-between text-sm">
                DPCコード解読
                <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
              </CardTitle>
              <CardDescription className="text-xs!">14桁を桁ごとに読む</CardDescription>
            </CardHeader>
          </Card>
        </a>
      </div>

      <h2 className="mb-2 text-lg font-bold">用語集</h2>
      <div className="relative mb-3">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          type="text"
          inputMode="search"
          enterKeyHint="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="用語・よみ・説明で検索（例：ほうかつ、EF）"
          aria-label="用語を検索"
          className="h-11 pr-10 pl-9 text-base"
        />
        {q && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-1/2 right-1 size-9 -translate-y-1/2"
            onClick={() => setQ('')}
            aria-label="検索語を消す"
          >
            <X />
          </Button>
        )}
      </div>
      <div className="mb-4 flex gap-1.5 overflow-x-auto pb-1" role="group" aria-label="分類で絞り込む">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            aria-pressed={cat === c}
            className={cn(
              'shrink-0 rounded-full border px-3 py-1 text-[13px] transition-colors',
              cat === c ? 'border-primary bg-primary text-primary-foreground' : 'bg-card hover:bg-accent',
            )}
          >
            {c}
          </button>
        ))}
      </div>
      <p className="mb-2 text-xs text-muted-foreground" aria-live="polite">
        {results.length}件
      </p>
      <dl className="divide-y rounded-xl border bg-card">
        {results.map((t) => (
          <div key={t.term} className="space-y-1 px-4 py-3">
            <dt className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="font-semibold">{t.term}</span>
              <span className="text-xs text-muted-foreground">{t.reading}</span>
              <Badge variant="secondary" className="ml-auto text-[11px] font-medium whitespace-nowrap">
                {t.category}
              </Badge>
            </dt>
            <dd className="text-[14px] leading-6 text-foreground/85">
              <RichText text={t.definition} />
              {t.fileId && (
                <a href={href(`/files/${t.fileId}`)} className="ml-1 text-primary underline-offset-2 hover:underline">
                  図鑑：{getDataFile(t.fileId)?.short}
                </a>
              )}
            </dd>
          </div>
        ))}
        {results.length === 0 && <p className="px-4 py-6 text-center text-sm text-muted-foreground">該当する用語がありません。</p>}
      </dl>
      <SourceList refs={sourceRefs} />
    </>
  )
}
