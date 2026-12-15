import { useMemo, useState } from 'react'
import { useDeferredValue } from '@/lib/deferred'
import { Search } from 'lucide-react'
import { useDataset, fmtInt, type TableDataset } from '@/lib/dataset'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { DatasetSource, LoadError, Loading } from '@/components/data/DataState'
import { normalizeSearch } from '@/lib/utils'

const LIMIT = 50

export function FacilityView() {
  const { data, error } = useDataset<TableDataset>('r6-facilities')
  const [q, setQ] = useState('')
  const [pref, setPref] = useState('すべて')
  const dq = useDeferredValue(q)
  const cols = useMemo(() => {
    const idx = (name: string) => data?.columns.indexOf(name) ?? -1
    return {
      pref: idx('都道府県'),
      group: idx('病院類型'),
      name: idx('施設名'),
      dpcBeds: idx('DPC算定病床数'),
      fee: idx('DPC算定病床の入院基本料'),
      totalBeds: idx('病床総数'),
      months: idx('提出月数'),
      kokuji: idx('告示番号'),
    }
  }, [data])
  const prefs = useMemo(() => (data ? ['すべて', ...new Set(data.rows.map((r) => String(r[1])))] : []), [data])
  const results = useMemo(() => {
    if (!data) return []
    const nq = normalizeSearch(dq)
    return data.rows.filter(
      (r) => (pref === 'すべて' || r[1] === pref) && (!nq || normalizeSearch(String(r[2])).includes(nq)),
    )
  }, [data, dq, pref])
  if (error) return <LoadError message={error} />
  if (!data) return <Loading />
  return (
    <section>
      <p className="mb-3 text-[14px] leading-6 text-muted-foreground">
        退院患者調査に参加した病院の一覧（施設概要表）です。「病院類型」は、DPC制度に参加した年度、またはDPC準備病院・出来高算定病院になった年度を表します。
      </p>
      <div className="mb-2 flex gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            type="text"
            inputMode="search"
            enterKeyHint="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="病院名で検索"
            aria-label="病院名で検索"
            className="h-11 pl-9 text-base"
          />
        </div>
        <select
          value={pref}
          onChange={(e) => setPref(e.target.value)}
          aria-label="都道府県"
          className="h-11 rounded-md border bg-card px-2 text-[15px]"
        >
          {prefs.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      </div>
      <p className="mb-3 text-xs text-muted-foreground" aria-live="polite">
        {results.length.toLocaleString('ja-JP')}件{results.length > LIMIT && `（先頭の${LIMIT}件を表示）`}
      </p>
      <ul className="space-y-2">
        {results.slice(0, LIMIT).map((r) => (
          <li key={String(r[0])} className="rounded-xl border bg-card p-3">
            <div className="mb-1 flex flex-wrap items-center gap-1.5">
              <Badge variant="secondary" className="text-xs font-medium whitespace-nowrap">{r[cols.pref]}</Badge>
              <Badge variant="outline" className="text-xs font-normal whitespace-nowrap">
                {r[cols.group]}
              </Badge>
            </div>
            <p className="text-[15px] leading-6 font-semibold">{r[cols.name]}</p>
            <dl className="mt-1 grid grid-cols-2 gap-x-3 gap-y-0.5 text-[12px] leading-5">
              <dt className="text-muted-foreground">DPC算定病床数</dt>
              <dd className="text-right tabular-nums">{fmtInt(r[cols.dpcBeds])}床</dd>
              <dt className="text-muted-foreground">入院基本料</dt>
              <dd className="text-right">{r[cols.fee] ?? '—'}</dd>
              <dt className="text-muted-foreground">病床総数</dt>
              <dd className="text-right tabular-nums">{fmtInt(r[cols.totalBeds])}床</dd>
              <dt className="text-muted-foreground">様式1の提出月数</dt>
              <dd className="text-right tabular-nums">{fmtInt(r[cols.months])}か月</dd>
              <dt className="text-muted-foreground">告示番号</dt>
              <dd className="text-right font-mono">{r[cols.kokuji]}</dd>
            </dl>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[12px] leading-5 text-muted-foreground">
        病床数は医療保険の対象病床に限ります。提出月数は、令和6年6月〜令和7年5月に様式1を提出した月数です（元資料の注記より）。
      </p>
      <DatasetSource meta={data} />
    </section>
  )
}
