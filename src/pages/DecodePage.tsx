import { useMemo, useState } from 'react'
import { useDeferredValue } from '@/lib/deferred'
import { Search, X } from 'lucide-react'
import { useDataset, fmtInt, type DatasetMeta } from '@/lib/dataset'
import { PageHeader } from '@/components/PageHeader'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { DatasetSource, LoadError, Loading } from '@/components/data/DataState'
import { SourceList } from '@/components/SourceList'
import { normalizeSearch } from '@/lib/utils'

type Def = Record<string, Record<string, [string, string][]>>
type TensuRow = [
  code: string,
  disease: string | null,
  ope: string | null,
  proc1: string | null,
  proc2: string | null,
  fuku: string | null,
  severity: string | null,
  day1: number | null,
  day2: number | null,
  day3: number | null,
  pt1: number | null,
  pt2: number | null,
  pt3: number | null,
]
type Tensu = DatasetMeta & {
  codeColumns: string[]
  codes: TensuRow[]
  mdc: Record<string, string>
  bunrui: Record<string, string>
  ope: Def
  proc1: Def
  proc2: Def
  fuku: Def
  patho: Record<string, Record<string, string>>
  age: Record<string, Record<string, string>>
}

const parts = [
  { id: 'disease', from: 0, to: 6, label: '疾患コード', layer: '1層目' },
  { id: 'patho', from: 6, to: 7, label: '病態等分類', layer: '3層目' },
  { id: 'age', from: 7, to: 8, label: '年齢・出生時体重等', layer: '3層目' },
  { id: 'ope', from: 8, to: 10, label: '手術', layer: '2層目' },
  { id: 'proc1', from: 10, to: 11, label: '手術・処置等1', layer: '3層目' },
  { id: 'proc2', from: 11, to: 12, label: '手術・処置等2', layer: '3層目' },
  { id: 'fuku', from: 12, to: 13, label: '副傷病', layer: '3層目' },
  { id: 'severity', from: 13, to: 14, label: '重症度等', layer: '3層目' },
] as const

const SHOW = 6

function DefList({ items }: { items?: [string, string][] }) {
  const [open, setOpen] = useState(false)
  if (!items || items.length === 0) return null
  const shown = open ? items : items.slice(0, SHOW)
  return (
    <div className="mt-1.5">
      <ul className="space-y-0.5 text-[12px] leading-5 text-muted-foreground">
        {shown.map(([name, code], i) => (
          <li key={i}>
            ・{name}
            {code && <span className="ml-1 font-mono">（{code}）</span>}
          </li>
        ))}
      </ul>
      {items.length > SHOW && (
        <button type="button" onClick={() => setOpen((v) => !v)} className="mt-0.5 text-[12px] text-primary">
          {open ? '閉じる' : `ほか${items.length - SHOW}件を見る`}
        </button>
      )}
    </div>
  )
}

function Decoded({ code, t }: { code: string; t: Tensu }) {
  const row = t.codes.find((c) => c[0] === code)
  const mdc6 = code.slice(0, 6)
  const v = (i: number, j: number) => code.slice(i, j)
  const meaning = (p: (typeof parts)[number]): { text: string; list?: [string, string][] } => {
    const value = v(p.from, p.to)
    if (/^x+$/.test(value)) return { text: '該当する項目なし（x）' }
    switch (p.id) {
      case 'disease':
        return {
          text: `MDC${value.slice(0, 2)} ${t.mdc[value.slice(0, 2)] ?? '（不明）'} ／ ${t.bunrui[value] ?? '分類名が見つかりません'}`,
        }
      case 'ope':
        if (value === '99') return { text: '手術なし' }
        return { text: row?.[2] ?? (value === '97' ? 'その他の手術あり' : `値 ${value}`), list: t.ope[mdc6]?.[value] }
      case 'proc1':
        if (value === '0') return { text: 'なし' }
        return { text: row?.[3] ?? `値 ${value}`, list: t.proc1[mdc6]?.[value] }
      case 'proc2':
        if (value === '0') return { text: 'なし' }
        return { text: row?.[4] ?? `値 ${value}`, list: t.proc2[mdc6]?.[value] }
      case 'fuku':
        if (value === '0') return { text: 'なし' }
        return { text: row?.[5] ?? `値 ${value}（あり）`, list: t.fuku[mdc6]?.[value] }
      case 'patho':
        return { text: t.patho[mdc6]?.[value] ?? `値 ${value}` }
      case 'age':
        return { text: t.age[mdc6]?.[value] ?? `値 ${value}` }
      case 'severity':
        return { text: row?.[6] ?? `値 ${value}` }
      default: {
        const _exhaustive: never = p
        return _exhaustive
      }
    }
  }
  const days = row ? [row[7], row[8], row[9]] : []
  const points = row ? [row[10], row[11], row[12]] : []
  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-1 font-mono text-[15px]" aria-label="14桁の区切り">
        {parts.map((p) => (
          <span key={p.label} className="rounded-md border bg-card px-1.5 py-1">
            {v(p.from, p.to)}
          </span>
        ))}
      </div>
      {row ? (
        <p className="mb-3 text-[15px] leading-6 font-semibold">
          {[row[1], row[2] && `手術${row[2]}`, row[3] && `手術・処置等1 ${row[3]}`, row[4] && `手術・処置等2 ${row[4]}`, row[5] && `定義副傷病 ${row[5]}`, row[6] && `重症度等 ${row[6]}`]
            .filter(Boolean)
            .join('　')}
        </p>
      ) : (
        <p className="mb-3 rounded-lg border border-dashed p-3 text-[14px] leading-6">
          電子点数表の「診断群分類点数表」に、このコードはありません。桁ごとの一般的な意味だけを表示しています。
        </p>
      )}
      <ol className="divide-y rounded-xl border bg-card">
        {parts.map((p) => {
          const m = meaning(p)
          return (
            <li key={p.label} className="px-3 py-2.5">
              <div className="flex items-baseline gap-2">
                <span className="w-12 shrink-0 font-mono text-[12px] text-muted-foreground">
                  {p.from + 1 === p.to ? p.to : `${p.from + 1}〜${p.to}`}桁
                </span>
                <span className="text-[13px] font-semibold">{p.label}</span>
                <Badge variant="outline" className="ml-auto text-[10px] font-normal whitespace-nowrap">
                  {p.layer}
                </Badge>
              </div>
              <p className="mt-0.5 pl-14 text-[14px] leading-6">
                <span className="mr-1.5 font-mono text-primary">{v(p.from, p.to)}</span>
                {m.text}
              </p>
              <div className="pl-14">
                <DefList items={m.list} />
              </div>
            </li>
          )
        })}
      </ol>
      {row && (
        <section className="mt-4 rounded-xl border bg-card p-3">
          <h3 className="mb-2 text-[14px] font-bold">入院期間と1日当たりの点数</h3>
          {points[0] == null ? (
            <p className="text-[14px] leading-6">
              点数の設定がない分類です。<strong>包括評価の対象外</strong>のため、出来高で算定します。
            </p>
          ) : (
            <table className="w-full text-[13px] leading-6">
              <thead className="text-muted-foreground">
                <tr>
                  <th className="text-left font-medium">区間</th>
                  <th className="text-right font-medium">日数</th>
                  <th className="text-right font-medium">1日当たりの点数</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {['入院期間Ⅰ', '入院期間Ⅱ', '入院期間Ⅲ'].map((label, i) => (
                  <tr key={label} className="border-t">
                    <td>{label}</td>
                    <td className="text-right">
                      {i === 0 ? '1' : fmtInt((days[i - 1] ?? 0) + 1)}〜{fmtInt(days[i])}日
                    </td>
                    <td className="text-right">{fmtInt(points[i])}点</td>
                  </tr>
                ))}
                <tr className="border-t text-muted-foreground">
                  <td>入院日Ⅲ超</td>
                  <td className="text-right">{fmtInt((days[2] ?? 0) + 1)}日〜</td>
                  <td className="text-right">出来高</td>
                </tr>
              </tbody>
            </table>
          )}
          <p className="mt-2 text-[12px] leading-5 text-muted-foreground">
            点数は医療機関別係数を掛ける前の値です。
          </p>
        </section>
      )}
    </div>
  )
}

export function DecodePage() {
  const { data, error } = useDataset<Tensu>('r8-dpc-tensu')
  const [q, setQ] = useState('')
  const dq = useDeferredValue(q)
  const code = /^[0-9a-z]{14}$/i.test(q.trim()) ? q.trim().toLowerCase().replace(/[a-z]/g, (c) => (c === 'x' ? 'x' : c.toUpperCase())) : null
  const candidates = useMemo(() => {
    if (!data || code) return []
    const nq = normalizeSearch(dq)
    if (!nq) return []
    return data.codes.filter(
      (c) => normalizeSearch(c[0]).startsWith(nq) || normalizeSearch([c[1], c[2], c[3], c[4]].filter(Boolean).join(' ')).includes(nq),
    )
  }, [data, dq, code])

  return (
    <>
      <PageHeader
        title="DPCコード解読"
        lead="14桁の診断群分類番号を、桁ごとの意味に分けて表示します。コードの一部や、病名・手術名でも検索できます。"
        back={{ to: '/search', label: '調べる' }}
      />
      <div className="relative mb-2">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          type="text"
          inputMode="search"
          enterKeyHint="search"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck="false"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="例：050130xx9900x0、040080、心不全"
          aria-label="診断群分類番号または名称"
          className="h-11 pr-10 pl-9 font-mono text-base"
        />
        {q && (
          <Button variant="ghost" size="icon" className="absolute top-1/2 right-1 size-9 -translate-y-1/2" onClick={() => setQ('')} aria-label="入力を消す">
            <X />
          </Button>
        )}
      </div>
      {error && <LoadError message={error} />}
      {!data && !error && <Loading />}
      {data && !q && (
        <div className="mt-4 space-y-2 text-[14px] leading-6 text-muted-foreground">
          <p>試しに入れてみる：</p>
          <div className="flex flex-wrap gap-2">
            {['010010xx9902xx', '050130xx9900x0', '0400802499x1x4'].map((c) => (
              <button key={c} type="button" onClick={() => setQ(c)} className="rounded-md border bg-card px-2 py-1 font-mono text-[13px] text-foreground hover:bg-accent">
                {c}
              </button>
            ))}
          </div>
        </div>
      )}
      {data && code && <Decoded code={code} t={data} />}
      {data && !code && q && (
        <>
          <p className="mb-2 text-xs text-muted-foreground" aria-live="polite">
            {candidates.length.toLocaleString('ja-JP')}件{candidates.length > 30 && '（先頭の30件を表示）'}
          </p>
          <ul className="divide-y rounded-xl border bg-card">
            {candidates.slice(0, 30).map((c) => (
              <li key={c[0]}>
                <button type="button" onClick={() => setQ(c[0])} className="w-full px-3 py-2 text-left hover:bg-accent">
                  <span className="block font-mono text-[13px] text-primary">{c[0]}</span>
                  <span className="block text-[13px] leading-5">
                    {[c[1], c[2] && `手術${c[2]}`, c[3] && `処置等1 ${c[3]}`, c[4] && `処置等2 ${c[4]}`].filter(Boolean).join('　')}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      {data && <DatasetSource meta={data} />}
      <SourceList refs={[{ id: 'codingText', page: '9〜10ページ' }, { id: 'tensuR8' }]} />
    </>
  )
}
