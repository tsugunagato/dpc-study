import { useMemo, useState } from 'react'
import { useDataset, fmtInt, type TableDataset } from '@/lib/dataset'
import { mdcNames } from '@/content/mdc'
import { BarList } from '@/components/data/BarList'
import { DatasetSource, LoadError, Loading } from '@/components/data/DataState'

export function RegionView() {
  const { data, error } = useDataset<TableDataset>('r6-region-mdc')
  const prefs = useMemo(() => (data ? [...new Set(data.rows.map((r) => String(r[0])))] : []), [data])
  const [pref, setPref] = useState('東京')
  const activePref = prefs.includes(pref) ? pref : (prefs[0] ?? '')
  const regions = useMemo(() => (data ? data.rows.filter((r) => r[0] === activePref) : []), [data, activePref])
  const [region, setRegion] = useState<string | null>(null)
  if (error) return <LoadError message={error} />
  if (!data) return <Loading />
  const row = regions.find((r) => r[1] === region) ?? regions[0]
  const total = (r: (string | number | null)[]) => r.slice(2).reduce<number>((s, v) => s + (typeof v === 'number' ? v : 0), 0)
  const items = row
    ? data.columns.slice(2).map((col, i) => {
        const code = col.replace('MDC', '')
        const raw = row[i + 2]
        const v = typeof raw === 'number' ? raw : null
        return { key: col, sub: code, label: mdcNames[code] ?? col, value: v, display: fmtInt(v) }
      })
    : []
  return (
    <section>
      <p className="mb-3 text-[14px] leading-6 text-muted-foreground">
        二次医療圏ごとの、MDC別の件数（令和6年度）です。都道府県と医療圏を選ぶと、その地域でどの疾患の入院が多いかがわかります。
      </p>
      <div className="mb-3 flex gap-2">
        <select
          value={activePref}
          onChange={(e) => {
            setPref(e.target.value)
            setRegion(null)
          }}
          aria-label="都道府県"
          className="h-11 rounded-md border bg-card px-2 text-[15px]"
        >
          {prefs.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
        <select
          value={row ? String(row[1] ?? '') : ''}
          onChange={(e) => setRegion(e.target.value)}
          aria-label="二次医療圏"
          className="h-11 min-w-0 flex-1 rounded-md border bg-card px-2 text-[15px]"
        >
          {regions.map((r, i) => (
            <option key={`${r[0]}-${r[1] ?? i}`} value={String(r[1] ?? '')}>
              {r[1] ?? '（医療圏なし）'}（{fmtInt(total(r))}件）
            </option>
          ))}
        </select>
      </div>
      {row && (
        <>
          <h3 className="mb-3 text-[15px] font-bold">
            {row[0]} {row[1] ?? ''}（合計 {fmtInt(total(row))}件）
          </h3>
          <BarList items={items} caption={`${row[0]} ${row[1] ?? ''}のMDC別件数`} />
        </>
      )}
      <DatasetSource meta={data} />
    </section>
  )
}
