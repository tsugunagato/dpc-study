import { useMemo, useState } from 'react'
import { useDeferredValue } from '@/lib/deferred'
import { Search } from 'lucide-react'
import { useDataset, fmtDays, fmtInt, type TableDataset } from '@/lib/dataset'
import { facilityTypes, mdcNames } from '@/content/mdc'
import { Input } from '@/components/ui/input'
import { BarList } from '@/components/data/BarList'
import { DatasetSource, LoadError, Loading } from '@/components/data/DataState'
import { normalizeSearch } from '@/lib/utils'

const LIMIT = 30

export function LosView() {
  const { data, error } = useDataset<TableDataset>('r6-los-by-dpc')
  const [q, setQ] = useState('')
  const dq = useDeferredValue(q)
  const colIdx = useMemo(() => {
    if (!data) return []
    return facilityTypes.map((t) => ({
      t,
      count: data.columns.indexOf(`令和6年度 / ${t} / 件数`),
      avg: data.columns.indexOf(`令和6年度 / ${t} / 平均値`),
    }))
  }, [data])
  const results = useMemo(() => {
    if (!data) return []
    const nq = normalizeSearch(dq)
    return data.rows.filter(
      (r) => !nq || normalizeSearch(String(r[0])).startsWith(nq) || normalizeSearch(String(r[1] ?? '')).includes(nq),
    )
  }, [data, dq])
  if (error) return <LoadError message={error} />
  if (!data) return <Loading />
  return (
    <section>
      <p className="mb-3 text-[14px] leading-6 text-muted-foreground">
        診断群分類ごとの件数と在院日数の平均値（令和6年度）です。14桁のコードの先頭か、分類の名称で検索できます。同じ分類でも、病院の種類によって在院日数が違うことがわかります。
      </p>
      <div className="relative mb-2">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          type="text"
          inputMode="search"
          enterKeyHint="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="例：040080、肺炎、心不全"
          aria-label="診断群分類を検索"
          className="h-11 pl-9 text-base"
        />
      </div>
      <p className="mb-3 text-xs text-muted-foreground" aria-live="polite">
        {results.length.toLocaleString('ja-JP')}件{results.length > LIMIT && `（先頭の${LIMIT}件を表示）`}
      </p>
      <ul className="space-y-3">
        {results.slice(0, LIMIT).map((r) => {
          const code = String(r[0])
          const items = colIdx.map(({ t, count, avg }) => {
            const rawAvg = r[avg]
            return {
              key: t,
              label: `${t}（${fmtInt(r[count])}件）`,
              value: typeof rawAvg === 'number' ? rawAvg : null,
              display: fmtDays(rawAvg),
            }
          })
          return (
            <li key={code} className="rounded-xl border bg-card p-3">
              <p className="font-mono text-[13px] text-muted-foreground">
                {code}
                <span className="ml-2 font-sans">MDC{code.slice(0, 2)} {mdcNames[code.slice(0, 2)]}</span>
              </p>
              <p className="mb-3 text-[14px] leading-6 font-semibold">{r[1]}</p>
              <BarList items={items} caption={`${code}の在院日数の平均値`} />
            </li>
          )
        })}
      </ul>
      <p className="mt-3 text-[12px] leading-5 text-muted-foreground">
        「—」は、元の表で値が空欄（該当なし、または件数が少なく非表示）であることを示します。
      </p>
      <DatasetSource meta={data} />
    </section>
  )
}
