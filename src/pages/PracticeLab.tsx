import { useMemo, useState } from 'react'
import { Calculator, Check, RefreshCw, SlidersHorizontal, X } from 'lucide-react'
import { useDataset, fmtInt, type DatasetMeta, type TableDataset } from '@/lib/dataset'
import { PageHeader } from '@/components/PageHeader'
import { DatasetSource, LoadError, Loading } from '@/components/data/DataState'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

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

type TensuData = DatasetMeta & {
  codes: TensuRow[]
}

type KeisuData = TableDataset & {
  kino1: [string, number][]
}

type ValidDpc = {
  code: string
  disease: string
  ope: string
  proc1: string
  proc2: string
  day1: number
  day2: number
  day3: number
  pt1: number
  pt2: number
  pt3: number
}

type ValidHospital = {
  group: string
  pref: string
  name: string
  base: number
  k2: number
  er: number
  mitigation: number
}

const GROUP_LABEL: Record<string, string> = {
  別表第一: '大学病院本院群',
  別表第二: 'DPC特定病院群',
  別表第三: 'DPC標準病院群',
}

// 機能評価係数Ⅰは病院の届出ごとに変動するため、シミュレーション用の標準例示値として明示する
const SAMPLE_K1 = 0.25

function pickIndex(seed: number, length: number): number {
  if (length <= 0) return 0
  let h = (seed * 2654435761) >>> 0
  h = Math.imul(h ^ (h >>> 15), 2246822507)
  h = (h ^ (h >>> 13)) >>> 0
  return h % length
}

function calcInclusiveTotal(dpc: ValidDpc, days: number, totalKeisu: number) {
  const d1 = Math.min(days, dpc.day1)
  const d2 = Math.max(0, Math.min(days, dpc.day2) - dpc.day1)
  const d3 = Math.max(0, Math.min(days, dpc.day3) - dpc.day2)
  const over = Math.max(0, days - dpc.day3)
  const p1 = Math.round(dpc.pt1 * totalKeisu)
  const p2 = Math.round(dpc.pt2 * totalKeisu)
  const p3 = Math.round(dpc.pt3 * totalKeisu)
  const totalPt = Math.round((d1 * dpc.pt1 + d2 * dpc.pt2 + d3 * dpc.pt3) * totalKeisu)
  return { d1, d2, d3, over, p1, p2, p3, totalPt }
}

function periodOfDay(dpc: ValidDpc, day: number): 'p1' | 'p2' | 'p3' | 'dekidaka' {
  if (day <= dpc.day1) return 'p1'
  if (day <= dpc.day2) return 'p2'
  if (day <= dpc.day3) return 'p3'
  return 'dekidaka'
}

const PERIOD_LABEL: Record<'p1' | 'p2' | 'p3' | 'dekidaka', string> = {
  p1: '入院期間Ⅰ（高単価）',
  p2: '入院期間Ⅱ（標準単価）',
  p3: '入院期間Ⅲ（低単価）',
  dekidaka: '出来高へ切替（入院日Ⅲ超え）',
}

function PeriodLab({ dpcs, hospitals }: { dpcs: ValidDpc[]; hospitals: ValidHospital[] }) {
  const [seed, setSeed] = useState(11)
  const dpc = dpcs[pickIndex(seed, dpcs.length)]
  const hospital = hospitals[pickIndex(seed * 7 + 3, hospitals.length)]
  const totalKeisu = hospital.base + SAMPLE_K1 + hospital.k2 + hospital.er + hospital.mitigation

  const maxSlider = Math.min(dpc.day3 + 12, 120)
  const [days, setDays] = useState<number>(() => Math.min(dpc.day2, maxSlider))
  const [pickedPeriod, setPickedPeriod] = useState<'p1' | 'p2' | 'p3' | 'dekidaka' | null>(null)

  const targetDay = useMemo(() => {
    const candidates = [
      Math.max(1, dpc.day1),
      Math.min(dpc.day2, dpc.day1 + 2),
      Math.min(dpc.day3, dpc.day2 + 3),
      dpc.day3 + 2,
    ]
    return candidates[seed % candidates.length]
  }, [dpc, seed])

  const correctPeriod = periodOfDay(dpc, targetDay)
  const safeDays = Math.max(1, Math.min(days, maxSlider))
  const currentPeriod = periodOfDay(dpc, safeDays)
  const calc = calcInclusiveTotal(dpc, safeDays, totalKeisu)
  const targetCalc = calcInclusiveTotal(dpc, targetDay, totalKeisu)
  const maxPt = Math.max(dpc.pt1, dpc.pt2, dpc.pt3, 1)

  const redraw = () => {
    const nextSeed = seed + 1
    const nextDpc = dpcs[pickIndex(nextSeed, dpcs.length)]
    setSeed(nextSeed)
    setDays(Math.min(nextDpc.day2, 120))
    setPickedPeriod(null)
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[13px] text-muted-foreground">令和8年DPC点数表・係数告示の実データから出題</p>
        <Button variant="outline" size="sm" onClick={redraw}>
          <RefreshCw className="size-3.5" aria-hidden />
          別の実データ
        </Button>
      </div>

      <div className="rounded-xl border bg-card p-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary" className="font-mono text-[12px]">
            {dpc.code}
          </Badge>
          <span className="text-[12px] text-muted-foreground">
            手術：{dpc.ope} ／ 処置1：{dpc.proc1} ／ 処置2：{dpc.proc2}
          </span>
        </div>
        <p className="mt-1.5 text-[16px] font-bold">{dpc.disease}</p>
        <div className="mt-3 grid grid-cols-3 gap-2 rounded-lg bg-muted/50 p-2.5 text-center text-[12px] tabular-nums">
          <div>
            <p className="text-muted-foreground">期間Ⅰ（〜{dpc.day1}日）</p>
            <p className="font-bold">{fmtInt(dpc.pt1)} 点/日</p>
          </div>
          <div>
            <p className="text-muted-foreground">期間Ⅱ（〜{dpc.day2}日）</p>
            <p className="font-bold">{fmtInt(dpc.pt2)} 点/日</p>
          </div>
          <div>
            <p className="text-muted-foreground">期間Ⅲ（〜{dpc.day3}日）</p>
            <p className="font-bold">{fmtInt(dpc.pt3)} 点/日</p>
          </div>
        </div>
        <div className="mt-2.5 space-y-0.5 text-[12px] leading-5 text-muted-foreground">
          <p>
            モデル病院：<span className="font-medium text-foreground">{hospital.name}</span>（
            {GROUP_LABEL[hospital.group] ?? hospital.group}・{hospital.pref}）
          </p>
          <p className="tabular-nums">
            合計係数 <span className="font-mono font-semibold text-foreground">{totalKeisu.toFixed(4)}</span>
            <span className="ml-1.5">
              （基礎係数 {hospital.base.toFixed(4)} ＋ 機能評価係数Ⅱ {hospital.k2.toFixed(4)} ＋ 救急補正{' '}
              {hospital.er.toFixed(4)} ＋ 機能評価係数Ⅰ例示 {SAMPLE_K1.toFixed(2)}）
            </span>
          </p>
        </div>
      </div>

      <div className="space-y-3 rounded-xl border border-primary/30 bg-primary/5 p-4">
        <p className="text-[12px] font-semibold text-primary">実データ判定チャレンジ</p>
        <p className="text-[14px] leading-6 font-medium">
          この症例で入院 <span className="font-bold tabular-nums">{targetDay}日目</span> を迎えました。この日のDPC算定区分はどれになりますか？
        </p>
        <div className="grid grid-cols-2 gap-2">
          {(['p1', 'p2', 'p3', 'dekidaka'] as const).map((k) => {
            const isAns = k === correctPeriod
            const isPicked = k === pickedPeriod
            return (
              <button
                key={k}
                type="button"
                disabled={pickedPeriod !== null}
                onClick={() => {
                  setPickedPeriod(k)
                  setDays(targetDay)
                }}
                className={cn(
                  'flex items-center gap-2 rounded-lg border bg-background px-3 py-2 text-left text-[13px] font-medium transition-colors',
                  pickedPeriod === null && 'hover:bg-accent',
                  pickedPeriod !== null && isAns && 'border-success bg-success/10',
                  pickedPeriod !== null && isPicked && !isAns && 'border-destructive bg-destructive/10',
                  pickedPeriod !== null && !isAns && !isPicked && 'opacity-55',
                )}
              >
                {pickedPeriod !== null && isAns && <Check className="size-3.5 shrink-0 text-success" aria-hidden />}
                {pickedPeriod !== null && isPicked && !isAns && (
                  <X className="size-3.5 shrink-0 text-destructive" aria-hidden />
                )}
                <span>{PERIOD_LABEL[k]}</span>
              </button>
            )
          })}
        </div>
        {pickedPeriod !== null && (
          <div className="rounded-lg border bg-background p-3 text-[13px] leading-6 tabular-nums">
            <p className="font-semibold">
              {pickedPeriod === correctPeriod ? '正解です。' : `正解は「${PERIOD_LABEL[correctPeriod]}」です。`}
            </p>
            <p className="mt-1 text-muted-foreground">
              入院日Ⅲは <strong className="text-foreground">{dpc.day3}日</strong> のため、出来高へ切り替わるのは{' '}
              <strong className="text-foreground">{dpc.day3 + 1}日目</strong> からです。{targetDay}日間入院したときの包括部分の累計は{' '}
              <strong className="text-foreground">
                {fmtInt(targetCalc.totalPt)} 点（約 {fmtInt(targetCalc.totalPt * 10)} 円）
              </strong>
              {targetCalc.over > 0 && ` ＋ 出来高期間 ${targetCalc.over}日分`} になります。
            </p>
          </div>
        )}
      </div>

      <div className="space-y-3 rounded-xl border bg-card p-4">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="los-slider" className="flex items-center gap-1.5 text-[14px] font-semibold">
            <SlidersHorizontal className="size-4 text-primary" aria-hidden />
            入院日数を動かして1日単価の変化を見る
          </label>
          <span className="text-[16px] font-bold tabular-nums">{safeDays} 日目</span>
        </div>
        <input
          id="los-slider"
          type="range"
          min={1}
          max={maxSlider}
          value={safeDays}
          onChange={(e) => setDays(Number(e.target.value))}
          className="w-full accent-primary"
        />
        <div className="flex justify-between text-[11px] tabular-nums text-muted-foreground">
          <span>1日</span>
          <span>Ⅰ末 {dpc.day1}日</span>
          <span>Ⅱ末 {dpc.day2}日</span>
          <span>Ⅲ末 {dpc.day3}日</span>
          <span>{maxSlider}日</span>
        </div>

        <div className="grid grid-cols-4 items-end gap-2 pt-2">
          {[
            { id: 'p1' as const, label: '期間Ⅰ', pt: dpc.pt1 },
            { id: 'p2' as const, label: '期間Ⅱ', pt: dpc.pt2 },
            { id: 'p3' as const, label: '期間Ⅲ', pt: dpc.pt3 },
            { id: 'dekidaka' as const, label: '出来高', pt: null },
          ].map((bar) => {
            const active = currentPeriod === bar.id
            const hPct = bar.pt != null ? Math.max(18, Math.round((bar.pt / maxPt) * 100)) : 35
            return (
              <div key={bar.id} className="flex flex-col items-center gap-1">
                <div className="flex h-20 w-full items-end">
                  <div
                    style={{ height: `${hPct}%` }}
                    className={cn(
                      'w-full rounded-t-md border transition-all',
                      bar.id === 'dekidaka' && 'border-dashed',
                      active
                        ? 'border-primary bg-primary/25'
                        : 'border-border bg-muted/60',
                    )}
                  />
                </div>
                <span className={cn('text-[11px]', active ? 'font-bold text-primary' : 'text-muted-foreground')}>
                  {bar.label}
                </span>
              </div>
            )
          })}
        </div>

        <div className="rounded-lg bg-muted/50 p-3 text-[13px] leading-6 tabular-nums">
          <p>
            現在の区分：<strong className="text-foreground">{PERIOD_LABEL[currentPeriod]}</strong>
          </p>
          <p>
            包括累計（{safeDays - calc.over}日分）：
            <strong className="text-foreground">
              {fmtInt(calc.totalPt)} 点（{fmtInt(calc.totalPt * 10)} 円）
            </strong>
            {calc.over > 0 && (
              <span className="ml-1 text-destructive">＋ {calc.over}日分は出来高で別計算</span>
            )}
          </p>
          <p className="text-[12px] text-muted-foreground">
            内訳：Ⅰ {calc.d1}日×{fmtInt(calc.p1)}点 ＋ Ⅱ {calc.d2}日×{fmtInt(calc.p2)}点 ＋ Ⅲ {calc.d3}日×
            {fmtInt(calc.p3)}点
          </p>
        </div>
      </div>
    </div>
  )
}

function KeisuCompareLab({ dpcs, hospitals }: { dpcs: ValidDpc[]; hospitals: ValidHospital[] }) {
  const [seed, setSeed] = useState(23)
  const [picked, setPicked] = useState<'base' | 'k2' | null>(null)

  const group1 = useMemo(() => hospitals.filter((h) => h.group === '別表第一' || h.group === '別表第二'), [hospitals])
  const group3 = useMemo(() => hospitals.filter((h) => h.group === '別表第三'), [hospitals])

  const dpc = dpcs[pickIndex(seed * 5, dpcs.length)]
  const hospA = group1[pickIndex(seed, group1.length)] ?? hospitals[0]
  const hospB = group3[pickIndex(seed * 3 + 1, group3.length)] ?? hospitals[1]

  const keisuA = hospA.base + SAMPLE_K1 + hospA.k2 + hospA.er + hospA.mitigation
  const keisuB = hospB.base + SAMPLE_K1 + hospB.k2 + hospB.er + hospB.mitigation
  const calcA = calcInclusiveTotal(dpc, dpc.day2, keisuA)
  const calcB = calcInclusiveTotal(dpc, dpc.day2, keisuB)
  const diffYenPerCase = (calcA.totalPt - calcB.totalPt) * 10
  const baseDiff = Math.abs(hospA.base - hospB.base)
  const k2Diff = Math.abs(hospA.k2 - hospB.k2)
  const dominant: 'base' | 'k2' = baseDiff >= k2Diff ? 'base' : 'k2'

  const redraw = () => {
    setSeed((s) => s + 1)
    setPicked(null)
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[13px] text-muted-foreground">同じ症例・同じ入院日数で2病院を比較</p>
        <Button variant="outline" size="sm" onClick={redraw}>
          <RefreshCw className="size-3.5" aria-hidden />
          別の病院ペア
        </Button>
      </div>

      <div className="rounded-xl border bg-card p-4">
        <p className="text-[12px] text-muted-foreground">比較する実症例（入院期間Ⅱの最終日まで：{dpc.day2}日間）</p>
        <p className="mt-1 text-[15px] font-bold">
          {dpc.disease} <span className="ml-1 font-mono text-[12px] font-normal text-muted-foreground">{dpc.code}</span>
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {[
            { tag: '病院A', h: hospA, k: keisuA },
            { tag: '病院B', h: hospB, k: keisuB },
          ].map(({ tag, h, k }) => (
            <div key={tag} className="rounded-lg border bg-muted/30 p-3 text-[12px] leading-5 tabular-nums">
              <p className="font-semibold text-primary">
                {tag}（{GROUP_LABEL[h.group] ?? h.group}）
              </p>
              <p className="truncate text-[13px] font-bold text-foreground">{h.name}</p>
              <p className="mt-1 text-muted-foreground">
                基礎係数：{h.base.toFixed(4)} ／ 機能評価係数Ⅱ：{h.k2.toFixed(4)} ／ 救急補正：{h.er.toFixed(4)}
              </p>
              <p className="font-semibold text-foreground">合計係数（機能Ⅰ例示込）：{k.toFixed(4)}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3 rounded-xl border border-primary/30 bg-primary/5 p-4">
        <p className="text-[12px] font-semibold text-primary">経営ベンチマーク課題</p>
        <p className="text-[14px] leading-6 font-medium">
          この2病院が同じ症例を {dpc.day2} 日間診たとき、収益差を生んでいる<strong>一番大きな要因</strong>はどちらですか？
        </p>
        <div className="grid grid-cols-2 gap-2">
          {[
            { id: 'base' as const, label: '基礎係数の差（病院群の違い）' },
            { id: 'k2' as const, label: '機能評価係数Ⅱの差（実績評価）' },
          ].map((opt) => {
            const isAns = opt.id === dominant
            const isPicked = opt.id === picked
            return (
              <button
                key={opt.id}
                type="button"
                disabled={picked !== null}
                onClick={() => setPicked(opt.id)}
                className={cn(
                  'rounded-lg border bg-background px-3 py-2.5 text-left text-[13px] font-medium transition-colors',
                  picked === null && 'hover:bg-accent',
                  picked !== null && isAns && 'border-success bg-success/10',
                  picked !== null && isPicked && !isAns && 'border-destructive bg-destructive/10',
                  picked !== null && !isAns && !isPicked && 'opacity-55',
                )}
              >
                {opt.label}
              </button>
            )
          })}
        </div>

        {picked !== null && (
          <div className="space-y-2 rounded-lg border bg-background p-3.5 text-[13px] leading-6 tabular-nums">
            <p className="font-semibold">
              {picked === dominant ? 'その通りです。' : '今回はもう一方の係数の差の方が大きく効いています。'}
            </p>
            <p className="text-muted-foreground">
              基礎係数の差は <strong className="text-foreground">{baseDiff.toFixed(4)}</strong>、機能評価係数Ⅱの差は{' '}
              <strong className="text-foreground">{k2Diff.toFixed(4)}</strong> です。
            </p>
            <div className="rounded-md bg-muted/50 p-2.5 text-[12px]">
              <p>
                病院Aの包括計：{fmtInt(calcA.totalPt)} 点（{fmtInt(calcA.totalPt * 10)} 円）
              </p>
              <p>
                病院Bの包括計：{fmtInt(calcB.totalPt)} 点（{fmtInt(calcB.totalPt * 10)} 円）
              </p>
              <p className="mt-1 font-semibold text-foreground">
                1症例あたりの差額：{diffYenPerCase >= 0 ? '+' : ''}
                {fmtInt(diffYenPerCase)} 円 ／ 年間100症例なら約{' '}
                {fmtInt(Math.round((Math.abs(diffYenPerCase) * 100) / 10000))} 万円の差
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export function PracticeLab() {
  const tensu = useDataset<TensuData>('r8-dpc-tensu')
  const keisu = useDataset<KeisuData>('r8-keisu')

  const validDpcs = useMemo<ValidDpc[]>(() => {
    if (!tensu.data) return []
    return tensu.data.codes
      .filter(
        (r): r is [string, string, string | null, string | null, string | null, string | null, string | null, number, number, number, number, number, number] =>
          typeof r[1] === 'string' &&
          typeof r[7] === 'number' &&
          typeof r[8] === 'number' &&
          typeof r[9] === 'number' &&
          typeof r[10] === 'number' &&
          typeof r[11] === 'number' &&
          typeof r[12] === 'number' &&
          r[7] > 0 &&
          r[8] > r[7] &&
          r[9] > r[8],
      )
      .map((r) => ({
        code: r[0],
        disease: r[1],
        ope: r[2] ?? 'なし',
        proc1: r[3] ?? 'なし',
        proc2: r[4] ?? 'なし',
        day1: r[7],
        day2: r[8],
        day3: r[9],
        pt1: r[10],
        pt2: r[11],
        pt3: r[12],
      }))
  }, [tensu.data])

  const validHospitals = useMemo<ValidHospital[]>(() => {
    if (!keisu.data) return []
    return keisu.data.rows
      .filter((r) => typeof r[4] === 'number' && typeof r[5] === 'number')
      .map((r) => ({
        group: String(r[0]),
        pref: String(r[2]),
        name: String(r[3]),
        base: Number(r[4]),
        k2: Number(r[5]),
        er: typeof r[6] === 'number' ? r[6] : 0,
        mitigation: typeof r[7] === 'number' ? r[7] : 0,
      }))
  }, [keisu.data])

  return (
    <div>
      <PageHeader
        eyebrow="実践演習ラボ"
        title="実データ点数・係数シミュレータ"
        lead="令和8年のDPC点数表と病院別係数の実データを使い、入院期間Ⅰ〜Ⅲの単価変化と病院間の収益差を触りながら確かめます。"
        back={{ to: '/quiz', label: '演習' }}
      />
      {(tensu.error || keisu.error) && <LoadError message={tensu.error ?? keisu.error ?? '読み込みに失敗しました'} />}
      {!tensu.error && !keisu.error && (!tensu.data || !keisu.data) && <Loading />}
      {validDpcs.length > 0 && validHospitals.length > 0 && (
        <>
          <Tabs defaultValue="period">
            <TabsList className="mb-4 grid w-full grid-cols-2">
              <TabsTrigger value="period">
                <Calculator className="size-3.5" aria-hidden />
                期間Ⅰ〜Ⅲ・出来高
              </TabsTrigger>
              <TabsTrigger value="keisu">病院係数ベンチマーク</TabsTrigger>
            </TabsList>
            <TabsContent value="period">
              <PeriodLab dpcs={validDpcs} hospitals={validHospitals} />
            </TabsContent>
            <TabsContent value="keisu">
              <KeisuCompareLab dpcs={validDpcs} hospitals={validHospitals} />
            </TabsContent>
          </Tabs>
          {tensu.data && <DatasetSource meta={tensu.data} />}
        </>
      )}
    </div>
  )
}
