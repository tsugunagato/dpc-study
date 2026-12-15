import { useMemo, useState } from 'react'
import { useDeferredValue } from '@/lib/deferred'
import { Search } from 'lucide-react'
import { useDataset, type TableDataset } from '@/lib/dataset'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Chips } from '@/components/data/Chips'
import { DatasetSource, LoadError, Loading } from '@/components/data/DataState'
import { normalizeSearch } from '@/lib/utils'

type Keisu = TableDataset & { kino1: [string, number][] }

const tables = ['すべて', '別表第一', '別表第二', '別表第三'] as const
const LIMIT = 50
const groupName: Record<string, string> = {
  別表第一: '大学病院本院群',
  別表第二: 'DPC特定病院群',
  別表第三: 'DPC標準病院群',
}
const f4 = (v: unknown) => (typeof v === 'number' ? v.toFixed(4) : '—')
const num = (v: string | number | null | undefined) => (typeof v === 'number' ? v : 0)

function quantiles(values: number[]): { min: number | null; median: number | null; max: number | null } {
  if (values.length === 0) return { min: null, median: null, max: null }
  const v = [...values].sort((a, b) => a - b)
  const q = (p: number) => v[Math.min(v.length - 1, Math.floor(p * (v.length - 1)))]
  return { min: v[0], median: q(0.5), max: v[v.length - 1] }
}

export function KeisuView() {
  const { data, error } = useDataset<Keisu>('r8-keisu')
  const [q, setQ] = useState('')
  const [table, setTable] = useState<(typeof tables)[number]>('すべて')
  const dq = useDeferredValue(q)
  const stats = useMemo(() => {
    if (!data) return []
    return (['別表第一', '別表第二', '別表第三'] as const).map((t) => {
      const rows = data.rows.filter((r) => r[0] === t)
      const values = rows.map((r) => r[5]).filter((v): v is number => typeof v === 'number')
      return { t, n: rows.length, k2: quantiles(values) }
    })
  }, [data])
  const results = useMemo(() => {
    if (!data) return []
    const nq = normalizeSearch(dq)
    return data.rows.filter(
      (r) =>
        (table === 'すべて' || r[0] === table) &&
        (!nq || normalizeSearch(String(r[3])).includes(nq) || normalizeSearch(String(r[2])).includes(nq)),
    )
  }, [data, dq, table])
  if (error) return <LoadError message={error} />
  if (!data) return <Loading />
  return (
    <section>
      <p className="mb-3 text-[14px] leading-6 text-muted-foreground">
        令和8年度の係数告示に載っている、DPC対象病院ごとの係数です。告示の別表第一〜第三は、それぞれ大学病院本院群・DPC特定病院群・DPC標準病院群の一覧です。病院名か都道府県で検索できます。機能評価係数Ⅰは病院ごとではなく、届け出た診療料ごとに決まるため、下の一覧に分けて載せています。
      </p>
      <div className="mb-4 overflow-x-auto rounded-lg border bg-card">
        <table className="w-full min-w-max text-[12px] leading-5">
          <caption className="px-3 pt-2 text-left text-[13px] font-semibold">機能評価係数Ⅱの分布</caption>
          <thead className="text-muted-foreground">
            <tr>
              <th className="px-3 py-1.5 text-left font-medium">告示の表</th>
              <th className="px-3 py-1.5 text-right font-medium">病院数</th>
              <th className="px-3 py-1.5 text-right font-medium">最小</th>
              <th className="px-3 py-1.5 text-right font-medium">中央値</th>
              <th className="px-3 py-1.5 text-right font-medium">最大</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {stats.map((s) => (
              <tr key={s.t} className="border-t">
                <td className="px-3 py-1.5">
                  {s.t}
                  <span className="block text-[11px] text-muted-foreground">{groupName[s.t]}</span>
                </td>
                <td className="px-3 py-1.5 text-right">{s.n.toLocaleString('ja-JP')}</td>
                <td className="px-3 py-1.5 text-right">{f4(s.k2.min)}</td>
                <td className="px-3 py-1.5 text-right">{f4(s.k2.median)}</td>
                <td className="px-3 py-1.5 text-right">{f4(s.k2.max)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Chips options={tables} value={table} onChange={setTable} label="告示の表" />
      <div className="relative mb-2">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          type="text"
          inputMode="search"
          enterKeyHint="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="病院名・都道府県で検索"
          aria-label="病院名・都道府県で検索"
          className="h-11 pl-9 text-base"
        />
      </div>
      <p className="mb-3 text-xs text-muted-foreground" aria-live="polite">
        {results.length.toLocaleString('ja-JP')}件{results.length > LIMIT && `（先頭の${LIMIT}件を表示）`}
      </p>
      <ul className="space-y-2">
        {results.slice(0, LIMIT).map((r) => {
          const partial = num(r[4]) + num(r[5]) + num(r[6]) + num(r[7])
          return (
            <li key={String(r[1])} className="rounded-xl border bg-card p-3">
              <div className="mb-1 flex flex-wrap items-center gap-1.5">
                <Badge variant="secondary" className="text-xs font-medium whitespace-nowrap">{r[2]}</Badge>
                <Badge variant="outline" className="text-xs font-normal whitespace-nowrap">
                  {groupName[String(r[0])]}
                </Badge>
                <span className="ml-auto font-mono text-[11px] text-muted-foreground">{r[1]}</span>
              </div>
              <p className="text-[15px] leading-6 font-semibold">{r[3]}</p>
              <dl className="mt-1 grid grid-cols-2 gap-x-3 gap-y-0.5 text-[12px] leading-5 tabular-nums">
                <dt className="text-muted-foreground">基礎係数</dt>
                <dd className="text-right">{f4(r[4])}</dd>
                <dt className="text-muted-foreground">機能評価係数Ⅱ</dt>
                <dd className="text-right">{f4(r[5])}</dd>
                <dt className="text-muted-foreground">救急補正係数</dt>
                <dd className="text-right">{f4(r[6])}</dd>
                <dt className="text-muted-foreground">激変緩和係数</dt>
                <dd className="text-right">{f4(r[7])}</dd>
                <dt className="font-medium">4つの合計</dt>
                <dd className="text-right font-medium">{f4(partial)}</dd>
              </dl>
            </li>
          )
        })}
      </ul>
      <p className="mt-2 text-[12px] leading-5 text-muted-foreground">
        「4つの合計」に、病院が届け出た診療料に応じた機能評価係数Ⅰを足したものが、医療機関別係数になります。
      </p>
      <details className="mt-4 rounded-lg border bg-card">
        <summary className="cursor-pointer px-3 py-2 text-sm font-medium">機能評価係数Ⅰ（診療料ごと・{data.kino1.length}項目）</summary>
        <ul className="divide-y border-t text-[12px] leading-5">
          {data.kino1.map(([name, v]) => (
            <li key={name} className="flex gap-2 px-3 py-1.5">
              <span className="min-w-0 flex-1">{name}</span>
              <span className="shrink-0 tabular-nums">{f4(v)}</span>
            </li>
          ))}
        </ul>
      </details>
      <DatasetSource meta={data} />
    </section>
  )
}
