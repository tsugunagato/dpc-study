import { useMemo, useState } from 'react'
import { useDataset, fmtPct, type LongDataset } from '@/lib/dataset'
import { facilityTypes, type FacilityType } from '@/content/mdc'
import { BarList } from '@/components/data/BarList'
import { Chips } from '@/components/data/Chips'
import { DatasetSource, LoadError, Loading } from '@/components/data/DataState'

type Row = { mdc: string; 施設類型: FacilityType; 年度: string; 構成比: number }

export function MdcView() {
  const { data, error } = useDataset<LongDataset<Row>>('r6-mdc-composition')
  const [type, setType] = useState<FacilityType>('DPC標準病院群')
  const { rows, mdcs, byKey } = useMemo(() => {
    const r6 = data ? data.rows.filter((r) => r.年度 === '令和6年度') : []
    const map = new Map<string, number>()
    for (const r of r6) map.set(`${r.mdc}\0${r.施設類型}`, r.構成比)
    return { rows: r6, mdcs: [...new Set(r6.map((r) => r.mdc))], byKey: map }
  }, [data])
  if (error) return <LoadError message={error} />
  if (!data) return <Loading />
  const items = rows
    .filter((r) => r.施設類型 === type)
    .map((r) => ({
      key: r.mdc,
      sub: r.mdc.slice(0, 2),
      label: r.mdc.slice(3),
      value: r.構成比,
      display: fmtPct(r.構成比),
    }))
  const get = (mdc: string, t: FacilityType) => byKey.get(`${mdc}\0${t}`)
  return (
    <section>
      <p className="mb-3 text-[14px] leading-6 text-muted-foreground">
        退院患者のMDC（主要診断群）別の割合です。施設類型を切り替えると、病院の種類ごとの患者構成の違いがわかります。
      </p>
      <Chips options={facilityTypes} value={type} onChange={setType} label="施設類型" />
      <h3 className="mb-3 text-[15px] font-bold">{type}（令和6年度）</h3>
      <BarList items={items} max={0.3} caption={`${type}のMDC構成比`} />
      <details className="mt-5 rounded-lg border bg-card">
        <summary className="cursor-pointer px-3 py-2 text-sm font-medium">表で見る（5つの施設類型）</summary>
        <div className="overflow-x-auto border-t">
          <table className="w-full min-w-max text-[12px] leading-5">
            <thead className="bg-muted/70">
              <tr>
                <th className="sticky left-0 bg-muted px-2 py-1.5 text-left font-medium">MDC</th>
                {facilityTypes.map((t) => (
                  <th key={t} className="px-2 py-1.5 text-right font-medium whitespace-nowrap">
                    {t}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {mdcs.map((m) => (
                <tr key={m} className="border-t">
                  <td className="sticky left-0 bg-card px-2 py-1.5 whitespace-nowrap">{m}</td>
                  {facilityTypes.map((t) => (
                    <td key={t} className="px-2 py-1.5 text-right tabular-nums">
                      {fmtPct(get(m, t))}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      <DatasetSource meta={data} />
    </section>
  )
}
