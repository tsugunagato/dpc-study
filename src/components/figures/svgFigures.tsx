import { href } from '@/lib/router'
import { Svg, fill, ink, stroke, type Tone } from './parts'

const FG = 'var(--foreground)'
const MUTED = 'var(--muted-foreground)'
const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace'

type TextProps = {
  x: number
  y: number
  children: React.ReactNode
  size?: number
  color?: string
  anchor?: 'start' | 'middle' | 'end'
  weight?: number
  mono?: boolean
  center?: boolean
}
function Tx({ x, y, children, size = 10, color = FG, anchor = 'middle', weight, mono, center }: TextProps) {
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      fill={color}
      textAnchor={anchor}
      fontWeight={weight}
      fontFamily={mono ? MONO : undefined}
      dominantBaseline={center ? 'central' : undefined}
    >
      {children}
    </text>
  )
}

/** 縦書きのラベル（1文字ずつ積む） */
function VText({ x, y, text, size = 10, color = FG }: { x: number; y: number; text: string; size?: number; color?: string }) {
  return (
    <>
      {[...text].map((ch, i) => (
        <Tx key={i} x={x} y={y + i * (size + 1)} size={size} color={color}>
          {ch}
        </Tx>
      ))}
    </>
  )
}

/** 角かっこ（dir=1 で下向きに開く＝上側、dir=-1 で上向きに開く＝下側） */
function Bracket({ x1, x2, y, dir, color, bar }: { x1: number; x2: number; y: number; dir: 1 | -1; color: string; bar?: boolean }) {
  if (bar) return <rect x={x1} y={dir > 0 ? y - 4 : y} width={x2 - x1} height={4} rx={2} fill={color} />
  const h = 6 * dir
  return <path d={`M${x1 + 1} ${y + h}V${y}H${x2 - 1}V${y + h}`} fill="none" stroke={color} strokeWidth={1} />
}

/* ------------------------------------------------------------------ */
/* DPCコード（14桁）の構造                                              */
/* ------------------------------------------------------------------ */
const DIG = ['0', '1', '0', '0', '1', '0', 'x', 'x', '9', '9', '0', '0', '0', 'x']
// 層の色。第1章のほかの図（包括＝青緑、出来高＝青）と意味が重ならないよう、この図だけ紫・橙・グレーを使う
const L1: Tone = 'c1'
const L2: Tone = 'c2'
const L3: Tone = 'g'
const LAYER: Tone[] = [L1, L1, L1, L1, L1, L1, L3, L3, L2, L2, L3, L3, L3, L3]
const GROUP = [0, 0, 0, 0, 0, 0, 1, 2, 3, 3, 4, 5, 6, 7]
const VLBL: Record<number, string> = { 6: '病態等', 7: '年齢等', 10: '処置等１', 11: '処置等２', 12: '副傷病', 13: '重症度等' }
const SEGS: [number, number, Tone, number, string][] = [
  [0, 5, L1, 1, '傷病名'],
  [6, 7, L3, 3, 'その他'],
  [8, 9, L2, 2, '手術'],
  [10, 13, L3, 3, 'その他'],
]
const CX: number[] = (() => {
  const xs: number[] = []
  let x = 13
  for (let i = 0; i < 14; i++) {
    if (i > 0) x += GROUP[i] !== GROUP[i - 1] ? 6 : 2
    xs.push(x)
    x += 20
  }
  return xs
})()

export function DpcCodeFigure() {
  return (
    <Svg w={360} h={160} label="DPCコード14桁の構造。1〜6桁目が疾患コードで1層目、9〜10桁目が手術で2層目、それ以外が3層目">
      <Bracket x1={CX[0]} x2={CX[1] + 20} y={24} dir={1} color={MUTED} />
      <Tx x={(CX[0] + CX[1] + 20) / 2} y={17} size={9} color={MUTED} weight={600}>
        MDC
      </Tx>
      {DIG.map((d, i) => (
        <g key={i}>
          <Tx x={CX[i] + 10} y={34} size={7.5} color={MUTED} mono>
            {i + 1}
          </Tx>
          <rect x={CX[i]} y={39} width={20} height={28} rx={4} fill={fill(LAYER[i])} stroke={stroke(LAYER[i])} strokeWidth={1.4} />
          <Tx x={CX[i] + 10} y={53.5} size={14} weight={600} mono center>
            {d}
          </Tx>
        </g>
      ))}
      <Tx x={(CX[0] + CX[5] + 20) / 2} y={84}>
        疾患コード
      </Tx>
      <Tx x={(CX[8] + CX[9] + 20) / 2} y={84}>
        手術
      </Tx>
      {Object.entries(VLBL).map(([k, s]) => (
        <VText key={k} x={CX[Number(k)] + 10} y={84} text={s} />
      ))}
      {SEGS.map(([a, b, l, n, name], i) => {
        const x1 = CX[a]
        const x2 = CX[b] + 20
        return (
          <g key={i}>
            <Bracket x1={x1} x2={x2} y={126} dir={-1} color={l === 'g' ? 'var(--fig-line)' : stroke(l)} bar />
            <Tx x={(x1 + x2) / 2} y={141} color={ink(l)} weight={700}>
              {n}層目
            </Tx>
            <Tx x={(x1 + x2) / 2} y={154} size={9.5} color={MUTED}>
              {name}
            </Tx>
          </g>
        )
      })}
    </Svg>
  )
}

/* ------------------------------------------------------------------ */
/* 集計単位のずれ（5/28入院・6/15退院）                                 */
/* ------------------------------------------------------------------ */
const DX = (d: number) => 72 + d * 12 // 5/26 を 0 とした日

export function MonthTimelineFigure() {
  const lanes: [number, string][] = [
    [64, 'レセプト'],
    [102, 'EF統合・D'],
    [156, '様式1'],
  ]
  const mx = DX(21) - 7
  const my = 167
  return (
    <Svg w={360} h={208} label="5月28日入院・6月15日退院の患者は、レセプトとEF統合ファイル・Dファイルでは5月分と6月分に分かれ、様式1では6月分に1件だけ入る">
      <Tx x={108} y={14} size={10.5} color={MUTED} weight={600}>
        5月
      </Tx>
      <Tx x={246} y={14} size={10.5} color={MUTED} weight={600}>
        6月
      </Tx>
      <path d="M144 20V180" stroke={MUTED} strokeWidth={1.2} strokeDasharray="3 3" />
      <rect x={DX(2)} y={24} width={DX(21) - DX(2)} height={18} rx={4} fill={fill('g')} stroke={stroke('g')} />
      <Tx x={(DX(2) + DX(21)) / 2} y={33.5} weight={600} center>
        入院期間
      </Tx>
      <Tx x={DX(2)} y={55} size={9} color={MUTED} anchor="start">
        5/28 入院
      </Tx>
      <Tx x={DX(21)} y={55} size={9} color={MUTED} anchor="end">
        6/15 退院
      </Tx>
      {lanes.map(([y, name]) => (
        <Tx key={name} x={0} y={y + 11} size={10.5} anchor="start" weight={600} center>
          {name}
        </Tx>
      ))}
      {[64, 102].map((y) => (
        <g key={y}>
          <rect x={DX(2)} y={y} width={DX(6) - DX(2) - 2} height={22} rx={4} fill={fill(2)} stroke={stroke(2)} strokeWidth={1.2} />
          <rect x={DX(6) + 2} y={y} width={DX(21) - DX(6) - 2} height={22} rx={4} fill={fill(2)} stroke={stroke(2)} strokeWidth={1.2} />
          <Tx x={(DX(2) + DX(6) - 2) / 2} y={y + 11} size={9.5} center>
            5月分
          </Tx>
          <Tx x={(DX(6) + 2 + DX(21)) / 2} y={y + 11} size={9.5} center>
            6月分
          </Tx>
        </g>
      ))}
      <Tx x={(DX(2) + DX(6) - 2) / 2} y={135} size={8} color={MUTED}>
        退院年月日
      </Tx>
      <Tx x={(DX(2) + DX(6) - 2) / 2} y={146} size={8} color={MUTED} mono>
        00000000
      </Tx>
      <path d={`M${mx} ${my - 7}L${mx + 7} ${my}L${mx} ${my + 7}L${mx - 7} ${my}Z`} fill={stroke(3)} />
      <Tx x={mx - 12} y={my} size={9.5} anchor="end" center>
        退院した6月分に1件
      </Tx>
      <Tx x={180} y={202} size={10.5} weight={600}>
        「5月の入院患者数」 レセプトでは1人、様式1では0人
      </Tx>
    </Svg>
  )
}

/* ------------------------------------------------------------------ */
/* 入院期間Ⅰ・Ⅱ・Ⅲ（050130xx9900x0 心不全、令和8年度）                 */
/* ------------------------------------------------------------------ */
const STAIR = { d1: 7, d2: 14, d3: 60, p1: 3150, p2: 2242, p3: 1906 }
const SX = (d: number) => 44 + d * (308 / 66)
const SY = (v: number) => 160 - v * 0.04

export function StairFigure() {
  const { d1, d2, d3, p1, p2, p3 } = STAIR
  // Ⅰ〜Ⅲはどれも包括（青緑）。入院日Ⅲを超えた後の出来高は青（「包括と出来高」の図と同じ色の意味）
  const periods: [number, number, number, Tone, string][] = [
    [0, d1, p1, 1, 'Ⅰ'],
    [d1, d2, p2, 1, 'Ⅱ'],
    [d2, d3, p3, 1, 'Ⅲ'],
  ]
  return (
    <Svg w={360} h={196} label="心不全（050130xx9900x0）の1日当たりの点数。1〜7日目は3,150点、8〜14日目は2,242点、15〜60日目は1,906点、61日目以降は出来高">
      {[0, 1000, 2000, 3000].map((v) => (
        <g key={v}>
          <line x1={44} x2={352} y1={SY(v)} y2={SY(v)} stroke="var(--border)" strokeWidth={v === 0 ? 1.2 : 0.8} />
          <Tx x={38} y={SY(v) + 3} size={8.5} color={MUTED} anchor="end">
            {v.toLocaleString()}
          </Tx>
        </g>
      ))}
      <Tx x={0} y={8} size={9} color={MUTED} anchor="start">
        1日当たりの点数
      </Tx>
      {periods.map(([a, b, p, t, roman]) => {
        const x = SX(a) + 1
        const w = SX(b) - SX(a) - 2
        return (
          <g key={roman}>
            <rect x={x} y={SY(p)} width={w} height={160 - SY(p)} fill={fill(t)} />
            <line x1={x} x2={x + w} y1={SY(p)} y2={SY(p)} stroke={stroke(t)} strokeWidth={2.4} />
            <Tx x={x + w / 2} y={SY(p) - 5} size={10} color={ink(t)} weight={700}>
              {roman}
            </Tx>
            <Tx x={x + w / 2} y={SY(p) + 13} size={9} weight={600}>
              {p.toLocaleString()}
            </Tx>
          </g>
        )
      })}
      <rect x={SX(d3) + 1} y={SY(p3)} width={SX(66) - SX(d3) - 1} height={160 - SY(p3)} fill={fill(2)} stroke={stroke(2)} strokeDasharray="3 2" />
      <VText x={(SX(d3) + SX(66)) / 2 + 0.5} y={SY(p3) + 16} text="出来高" size={9} color={ink(2)} />
      <Tx x={SX(d2) + 6} y={SY(p3) - 22} size={9} color={ink(1)} weight={600} anchor="start">
        Ⅰ〜Ⅲは包括（1日当たりの定額）
      </Tx>
      {[d1, d2, d3].map((d) => (
        <g key={d}>
          <line x1={SX(d)} x2={SX(d)} y1={160} y2={164} stroke={MUTED} />
          <Tx x={SX(d)} y={174} size={8.5} color={MUTED}>
            {d}日
          </Tx>
        </g>
      ))}
      <Tx x={352} y={190} size={9} color={MUTED} anchor="end">
        入院日数 →
      </Tx>
    </Svg>
  )
}

/* ------------------------------------------------------------------ */
/* NDB と DPCデータベースの範囲                                          */
/* ------------------------------------------------------------------ */
export function NdbVennFigure() {
  return (
    <Svg w={360} h={192} label="NDBとDPCデータベースの範囲。NDBは全国のレセプトと特定健診など、DPCデータベースは参加病院のデータで、医療資源を最も投入した傷病名や重症度、医療・看護必要度も含む。参加病院の診療行為は両方に入る">
      <ellipse cx={122} cy={108} rx={112} ry={82} fill={fill(2)} fillOpacity={0.8} stroke={stroke(2)} strokeWidth={1.5} />
      <ellipse cx={238} cy={108} rx={112} ry={82} fill={fill(1)} fillOpacity={0.65} stroke={stroke(1)} strokeWidth={1.5} />
      <Tx x={70} y={14} size={12} color={ink(2)} weight={700}>
        NDB
      </Tx>
      <Tx x={290} y={14} size={12} color={ink(1)} weight={700}>
        DPCデータベース
      </Tx>
      <Tx x={66} y={90} size={11} weight={600}>
        全国のレセプト
      </Tx>
      <Tx x={66} y={105} size={9.5} color={MUTED}>
        診療所・薬局も含む
      </Tx>
      <Tx x={66} y={128} size={11} weight={600}>
        特定健診・
      </Tx>
      <Tx x={66} y={143} size={11} weight={600}>
        特定保健指導
      </Tx>
      <Tx x={180} y={96} size={11} weight={600}>
        参加病院の
      </Tx>
      <Tx x={180} y={111} size={11} weight={600}>
        入院の診療行為
      </Tx>
      <Tx x={180} y={126} size={9} color={MUTED}>
        （外来は一部の病院）
      </Tx>
      <Tx x={290} y={74} size={11} weight={600}>
        医療資源を最も
      </Tx>
      <Tx x={290} y={89} size={11} weight={600}>
        投入した傷病名
      </Tx>
      <Tx x={290} y={103} size={9.5} color={MUTED}>
        （様式1）
      </Tx>
      <Tx x={290} y={126} size={11} weight={600}>
        重症度、医療・
      </Tx>
      <Tx x={290} y={141} size={11} weight={600}>
        看護必要度
      </Tx>
      <Tx x={290} y={155} size={9.5} color={MUTED}>
        （Hファイル）
      </Tx>
    </Svg>
  )
}

/* ------------------------------------------------------------------ */
/* ファイルの全体図（ER図風）。図鑑の一覧ページで使う                       */
/* ------------------------------------------------------------------ */
const FM_W = 92
const FM_H = 54
const FM_COL = [0, 134, 268]
const FM_ROW = [26, 150, 276]

type FmNode = { id: string; title: string; sub: [string, string]; col: number; row: number; tone: Tone }
const FM_NODES: FmNode[] = [
  { id: 'yoshiki4', title: '様式4', sub: ['医科保険以外の', '支払いの有無'], col: 0, row: 0, tone: 1 },
  { id: 'yoshiki1', title: '様式1', sub: ['退院時サマリ', '1入院に複数'], col: 1, row: 0, tone: 1 },
  { id: 'k', title: 'Kファイル', sub: ['一次共通ID', '入院×月×保険'], col: 2, row: 0, tone: 1 },
  { id: 'd', title: 'Dファイル', sub: ['実際の請求', 'DPC対象病院のみ'], col: 0, row: 1, tone: 2 },
  { id: 'ef-nyuin', title: '入院EF', sub: ['診療行為の明細', '出来高の点数つき'], col: 1, row: 1, tone: 2 },
  { id: 'h', title: 'Hファイル', sub: ['看護必要度の', '日ごとの評価'], col: 2, row: 1, tone: 2 },
  { id: 'ef-gairai', title: '外来EF', sub: ['外来の診療行為', '患者単位'], col: 1, row: 2, tone: 'g' },
  { id: 'yoshiki3', title: '様式3', sub: ['病床・病棟', '病院単位'], col: 2, row: 2, tone: 'g' },
]
const FM_ROW_LABEL = ['入院ごと', '入院中の日ごと・行為ごと', '入院のデータ以外']

function FmPill({ x, y, text }: { x: number; y: number; text: string }) {
  const w = [...text].length * 8.5 + 7
  return (
    <g>
      <rect x={x - w / 2} y={y - 7.5} width={w} height={15} rx={7.5} fill="var(--card)" stroke="var(--fig-line)" strokeWidth={0.8} />
      <Tx x={x} y={y} size={8.5} center>
        {text}
      </Tx>
    </g>
  )
}

export function FileMapFigure({ linkTo }: { linkTo?: (id: string) => string }) {
  const L = 'var(--fig-line)'
  const cx = (c: number) => FM_COL[c] + FM_W / 2
  const solid = { stroke: L, strokeWidth: 1.4, fill: 'none' }
  const dashed = { ...solid, strokeDasharray: '5 3' }
  const dotted = { ...solid, strokeDasharray: '1.5 2.5', strokeLinecap: 'round' as const }
  const rB = FM_ROW[0] + FM_H
  const rC = FM_ROW[1]
  const midB = FM_ROW[0] + FM_H / 2
  const midC = FM_ROW[1] + FM_H / 2
  const gap = (a: number) => FM_COL[a] + FM_W + (FM_COL[a + 1] - FM_COL[a] - FM_W) / 2
  const jy = 240
  return (
    <Svg w={360} h={FM_ROW[2] + FM_H} label="DPCデータの8ファイルのつながりを示した図。様式1と入院EF統合ファイルを中心に、ほかのファイルがどの項目で結ばれるかを示す">
      {FM_ROW_LABEL.map((t, i) => (
        <Tx key={t} x={0} y={FM_ROW[i] - 9} size={10} anchor="start" weight={700} color={MUTED}>
          {t}
        </Tx>
      ))}
      {/* 線（箱より先に描く） */}
      <line x1={cx(1)} y1={rB} x2={cx(1)} y2={rC} {...solid} />
      <line x1={FM_COL[0] + FM_W} y1={midB} x2={FM_COL[1]} y2={midB} {...solid} />
      <line x1={cx(2) - 20} y1={rB} x2={FM_COL[1] + FM_W - 14} y2={rC} {...solid} />
      <line x1={FM_COL[0] + FM_W} y1={midC} x2={FM_COL[1]} y2={midC} {...solid} />
      <line x1={FM_COL[1] + FM_W} y1={midC} x2={FM_COL[2]} y2={midC} {...solid} />
      <line x1={cx(1)} y1={rC + FM_H} x2={cx(1)} y2={FM_ROW[2]} {...dashed} />
      <path d={`M${cx(2)} ${FM_ROW[2]}V${rC + FM_H}M${cx(2)} ${jy}H${FM_COL[1] + FM_W - 14}V${rC + FM_H}`} {...dotted} />
      {/* 結ぶ項目 */}
      <FmPill x={cx(1)} y={(rB + rC) / 2} text="入院" />
      <FmPill x={gap(0)} y={midB} text="退院日" />
      <FmPill x={(cx(2) - 20 + FM_COL[1] + FM_W - 14) / 2} y={(rB + rC) / 2} text="入院・月" />
      <FmPill x={gap(0)} y={midC} text="入院・日" />
      <FmPill x={gap(1)} y={midC} text="入院・日" />
      <FmPill x={cx(1)} y={(rC + FM_H + FM_ROW[2]) / 2 + 6} text="患者" />
      <FmPill x={cx(2)} y={(jy + FM_ROW[2]) / 2 + 2} text="病棟" />
      {/* 箱 */}
      {FM_NODES.map((n) => {
        const x = FM_COL[n.col]
        const y = FM_ROW[n.row]
        const hub = n.id === 'yoshiki1' || n.id === 'ef-nyuin'
        const box = (
          <g>
            <rect x={x} y={y} width={FM_W} height={FM_H} rx={6} fill={fill(n.tone)} stroke={stroke(n.tone)} strokeWidth={hub ? 2.4 : 1.4} />
            <Tx x={x + FM_W / 2} y={y + 17} size={11.5} weight={700} color={ink(n.tone)}>
              {n.title}
            </Tx>
            <Tx x={x + FM_W / 2} y={y + 33} size={9} color={MUTED}>
              {n.sub[0]}
            </Tx>
            <Tx x={x + FM_W / 2} y={y + 45} size={9} color={MUTED}>
              {n.sub[1]}
            </Tx>
          </g>
        )
        return linkTo ? (
          <a key={n.id} href={linkTo(n.id)} aria-label={`${n.title}のカードを開く`}>
            {box}
          </a>
        ) : (
          <g key={n.id}>{box}</g>
        )
      })}
    </Svg>
  )
}

/** 全体図の線の上の言葉の説明。図鑑では注意書きつき、本文では短い版 */
export function FileMapKeys({ items }: { items: [string, string][] }) {
  return (
    <dl className="mt-3 grid gap-1.5 text-[12.5px] leading-5">
      {items.map(([k, v]) => (
        <div key={k} className="flex gap-2">
          <dt className="w-[4.5em] shrink-0 font-semibold">{k}</dt>
          <dd className="min-w-0 text-muted-foreground">{v}</dd>
        </div>
      ))}
    </dl>
  )
}

const FM_KEYS_SHORT: [string, string][] = [
  ['入院', '施設コード＋データ識別番号＋入院年月日'],
  ['入院・日', '「入院」＋実施年月日'],
  ['入院・月', '「入院」＋実施年月'],
  ['退院日', '「入院」＋退院年月日'],
  ['患者', '施設コード＋データ識別番号'],
  ['病棟', '病棟コード＋調査年月（様式3にある病棟コードの対応を経由する）'],
]

/** 第4章で使う版。箱を押すと図鑑のカードを開く */
export function FileMapChapterFigure() {
  return (
    <div>
      <FileMapFigure linkTo={(id) => href(`/files/${id}`)} />
      <FileMapKeys items={FM_KEYS_SHORT} />
    </div>
  )
}
