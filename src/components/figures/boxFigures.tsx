import { ArrowDown, ArrowRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Box, Legend, ink, stroke, fill, type Tone } from './parts'

function Title({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <p className="text-[13px] leading-5 font-bold" style={{ color: ink(tone) }}>
      {children}
    </p>
  )
}

function Down({ label }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-1 py-0.5 text-[12px] text-muted-foreground">
      <ArrowDown className="size-4" style={{ color: 'var(--fig-line)' }} strokeWidth={1.5} aria-hidden />
      {label}
    </div>
  )
}

function Chip({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span
      className="inline-block rounded border bg-card px-1.5 text-[11.5px] leading-5 whitespace-nowrap"
      style={{ borderColor: stroke(tone) }}
    >
      {children}
    </span>
  )
}

/* ------------------------------------------------------------------ */
/* 包括と出来高                                                          */
/* ------------------------------------------------------------------ */
export function HokatsuFigure() {
  return (
    <div className="text-[12.5px] leading-5">
      <div className="grid grid-cols-[1fr_auto_1fr] items-stretch gap-1.5">
        <Box tone={1}>
          <Title tone={1}>包括部分（1日定額）</Title>
          <p>診断群分類点数表の点数 × 医療機関別係数 × 入院日数</p>
          <p className="mt-1 text-muted-foreground">入院基本料、検査、画像診断、投薬、注射、処置 など</p>
        </Box>
        <span className="self-center text-base font-bold text-muted-foreground">＋</span>
        <Box tone={2}>
          <Title tone={2}>出来高部分（行為ごとに加算）</Title>
          <p>医科点数表で、実施した行為ごとに点数を積み上げる</p>
          <p className="mt-1 text-muted-foreground">手術（Kコード）、麻酔、放射線治療、包括除外項目 など</p>
        </Box>
      </div>
      <Down />
      <Box tone="g" className="text-center">
        <p className="font-bold">その月の入院医療費（請求点数の合計）</p>
      </Box>
    </div>
  )
}

export function BillingFlowFigure() {
  return (
    <div className="space-y-1.5 text-[12.5px] leading-5">
      <div className="grid grid-cols-[1fr_auto_1fr] items-stretch gap-1.5">
        <Box tone="g">
          <Title tone="g">患者（被保険者）</Title>
          <p className="text-muted-foreground">保険証を提示して受診し、窓口で一部負担金（原則1〜3割）を払う</p>
        </Box>
        <span className="self-center text-xs font-semibold text-muted-foreground">⇄</span>
        <Box tone={1}>
          <Title tone={1}>医療機関（病院・診療所）</Title>
          <p className="text-muted-foreground">診療を提供し、残りの医療費を月1回のレセプトにまとめる（1点＝10円）</p>
        </Box>
      </div>
      <Down label="翌月10日までにレセプト（診療報酬明細書）を請求" />
      <Box tone={2}>
        <Title tone={2}>審査支払機関（支払基金・国保連）</Title>
        <p className="text-muted-foreground">
          レセプトの内容を審査する。不備があれば差し戻し（返戻）、算定ルールに合わなければ減額（査定）を行う
        </p>
      </Box>
      <Down label="審査済みの請求 ⇄ 医療費の支払い（審査支払機関を経由して医療機関へ）" />
      <Box tone={3}>
        <Title tone={3}>医療保険者（健康保険組合・協会けんぽ・市町村など）</Title>
        <p className="text-muted-foreground">加入者の保険料と公費を財源に、残りの医療費（7〜9割）を支払う</p>
      </Box>
    </div>
  )
}

export function DpcTreeFigure() {
  return (
    <div className="space-y-1 text-[12.5px] leading-5">
      <Box tone="c1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-2">
          <Title tone="c1">1層目：傷病名（1〜6桁目）</Title>
          <span className="font-mono text-xs">例：050130（心不全）</span>
        </div>
        <p className="text-muted-foreground">医療資源を最も投入した傷病名（ICD-10）から疾患コードが決まる</p>
      </Box>
      <Down label="手術の有無・種類で枝分かれ" />
      <Box tone="c2">
        <div className="flex flex-wrap items-baseline justify-between gap-x-2">
          <Title tone="c2">2層目：手術（9〜10桁目）</Title>
          <span className="font-mono text-xs">99（手術なし）／97／01〜</span>
        </div>
        <p className="text-muted-foreground">定義テーブルに定められた手術（Kコード）を実施したかで分岐する</p>
      </Box>
      <Down label="処置・副傷病・重症度などでさらに枝分かれ" />
      <Box tone="g">
        <div className="flex flex-wrap items-baseline justify-between gap-x-2">
          <Title tone="g">3層目：処置・副傷病・重症度等（7・8・11〜14桁目）</Title>
          <span className="font-mono text-xs">xx / 00x0 など</span>
        </div>
        <p className="text-muted-foreground">病態・年齢等、手術・処置等1・2、定義副傷病（併存症・後発疾患）、重症度等で分岐</p>
      </Box>
      <Down />
      <Box tone={1} className="text-center">
        <p className="font-bold">1つの14桁コード（診断群分類）に確定 → 入院日Ⅰ・Ⅱ・Ⅲと日額点数が決まる</p>
      </Box>
    </div>
  )
}

export function HospitalSystemsFigure() {
  return (
    <div className="space-y-1.5 text-[12.5px] leading-5">
      <Box tone="g">
        <Title tone="g">電子カルテ・オーダリングシステム（日々の診療記録）</Title>
        <p className="text-muted-foreground">医師・看護師が毎日の診察・検査・処方・手術・看護必要度（Hファイルの元）を記録する</p>
      </Box>
      <Down label="目的と単位の異なる2つの流れに分かれる" />
      <div className="grid gap-1.5 sm:grid-cols-2">
        <Box tone={2}>
          <Title tone={2}>医事会計システム（レセコン）</Title>
          <p className="mt-0.5 font-semibold">単位：診療月ごと（毎月）</p>
          <p className="mt-0.5 text-muted-foreground">
            毎月の保険請求（電子レセプト）を計算し、同じ明細から入院・外来のE・FファイルとDファイルを書き出す
          </p>
        </Box>
        <Box tone={1}>
          <Title tone={1}>退院時サマリ・コーディング</Title>
          <p className="mt-0.5 font-semibold">単位：退院・転棟ごと（1入院）</p>
          <p className="mt-0.5 text-muted-foreground">
            退院・転棟時に主治医と診療情報管理部門が医療資源病名と分類を確定し、様式1（および様式4）を作る
          </p>
        </Box>
      </div>
      <Down label="月ごとにそろえて統合・チェック・匿名化" />
      <Box tone={3}>
        <Title tone={3}>DPCデータ提出支援ツール → DPC調査事務局へ提出</Title>
        <p className="text-muted-foreground">E・Fの統合、様式3の入力、Kファイル（一次共通ID）生成、形式チェックを行う</p>
      </Box>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 病院の種類（令和6年度の施設数）                                        */
/* ------------------------------------------------------------------ */
export function HospitalTypesFigure() {
  return (
    <div className="rounded-lg border-[1.5px] border-dashed p-2.5 text-[12.5px] leading-5" style={{ borderColor: stroke('g') }}>
      <p className="mb-2 font-bold">
        DPCデータを提出する病院 <span className="tabular-nums">6,372</span>
      </p>
      <div className="space-y-2">
        <Box tone={1}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-2">
            <Title tone={1}>
              DPC対象病院 <span className="tabular-nums">1,767</span>
            </Title>
            <span className="text-muted-foreground">DPC/PDPSで算定</span>
          </div>
          <div className="mt-1.5 grid grid-cols-3 gap-1.5">
            {[
              ['大学病院', '本院群', '82'],
              ['DPC', '特定病院群', '179'],
              ['DPC', '標準病院群', '1,506'],
            ].map(([n1, n2, c]) => (
              <div key={n2} className="rounded border bg-card px-1 py-1 text-center" style={{ borderColor: stroke(1) }}>
                <p className="text-[11px] leading-4">
                  {n1}
                  <br />
                  {n2}
                </p>
                <p className="font-bold tabular-nums">{c}</p>
              </div>
            ))}
          </div>
        </Box>
        <Box tone={2}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-2">
            <Title tone={2}>
              DPC準備病院 <span className="tabular-nums">228</span>
            </Title>
            <span className="text-muted-foreground">出来高で算定。参加を目指す</span>
          </div>
        </Box>
        <Box tone={3}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-2">
            <Title tone={3}>
              出来高算定病院 <span className="tabular-nums">4,377</span>
            </Title>
            <span className="text-muted-foreground">出来高で算定。データ提出加算を算定</span>
          </div>
        </Box>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 医療機関別係数の5つの係数                                              */
/* ------------------------------------------------------------------ */
export function KeisuStackFigure() {
  const rows: [Tone, string, string][] = [
    [1, '基礎係数', '病院群ごとに1つの値'],
    [2, '機能評価係数Ⅰ', '届け出た入院基本料・加算など'],
    [3, '機能評価係数Ⅱ', '病院ごとの実績'],
    [3, '救急補正係数', '救急医療入院の実績'],
    ['g', '激変緩和係数', '改定による変動の調整（改定のない年度は0）'],
  ]
  return (
    <div className="text-[12.5px] leading-5">
      <p className="mb-1.5 font-bold">医療機関別係数 ＝</p>
      <div className="space-y-1">
        {rows.map(([t, name, desc], i) => (
          <div key={name}>
            {i > 0 && <p className="text-center leading-4 font-bold text-muted-foreground">＋</p>}
            <Box tone={t}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                <Title tone={t}>{name}</Title>
                <span className="text-muted-foreground">{desc}</span>
              </div>
              {name === '機能評価係数Ⅱ' && (
                <div className="mt-1 flex flex-wrap gap-1">
                  {['効率性係数', '複雑性係数', 'カバー率係数', '地域医療係数'].map((c) => (
                    <Chip key={c} tone={3}>
                      {c}
                    </Chip>
                  ))}
                </div>
              )}
            </Box>
          </div>
        ))}
      </div>
      <Legend
        items={[
          [1, '病院群で決まる'],
          [2, '届出で決まる'],
          [3, '実績で決まる'],
          ['g', '改定時の調整'],
        ]}
      />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* データ作成から提出までの流れ                                          */
/* ------------------------------------------------------------------ */
export function SubmitFlowFigure() {
  const steps: [Tone, string, ReactNode][] = [
    [
      'g',
      '元ファイルを作る',
      <div className="mt-1 flex flex-wrap gap-1">
        {['様式1', '様式4', 'Hファイル', '入院・外来のE・Fファイル', 'Dファイル', 'Kファイル生成用データ'].map((f) => (
          <Chip key={f} tone="g">
            {f}
          </Chip>
        ))}
      </div>,
    ],
    [1, 'EファイルとFファイルを統合する', <p className="text-muted-foreground">→ 入院EF統合ファイル・外来EF統合ファイル</p>],
    [1, '様式3（施設情報）を入力する', null],
    [1, '形式チェックにかける', <p className="text-muted-foreground">エラー（ワーニングエラーを除く）があれば、元ファイルを直して①からやり直す</p>],
    [1, '提出用データを出力する', <p className="text-muted-foreground">Kファイル生成用データをKファイルに変換・同梱し、暗号化する</p>],
    [3, '提出する', <p className="text-muted-foreground">媒体（CD-Rなど）で配送するか、オンラインでアップロードする</p>],
  ]
  const nums = '①②③④⑤⑥'
  return (
    <div className="text-[12.5px] leading-5">
      {steps.map(([t, title, body], i) => (
        <div key={title}>
          {i > 0 && <Down />}
          <Box tone={t}>
            <Title tone={t}>
              {nums[i]} {title}
            </Title>
            {body}
          </Box>
        </div>
      ))}
      <Legend
        items={[
          ['g', '病院のシステム'],
          [1, 'DPCデータ提出支援ツール'],
          [3, '提出'],
        ]}
      />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 電子レセプトのファイル構造                                            */
/* ------------------------------------------------------------------ */
export function ReceiptFileFigure() {
  const recs = [
    ['HO', '保険者'],
    ['KO', '公費'],
    ['SY', '傷病名'],
    ['SI', '診療行為'],
    ['IY', '医薬品'],
    ['TO', '特定器材'],
    ['CO', 'コメント'],
  ]
  return (
    <div className="space-y-2 text-[12.5px] leading-5">
      <Box tone="g">
        <Title tone="g">IR　医療機関情報</Title>
        <p className="text-muted-foreground">ファイルの先頭に1つ</p>
      </Box>
      <div className="relative pr-2 pb-2">
        <div className="absolute inset-0 translate-x-2 translate-y-2 rounded-md border-[1.5px]" style={{ background: fill(1), borderColor: stroke(1) }} aria-hidden />
        <div className="absolute inset-0 translate-x-1 translate-y-1 rounded-md border-[1.5px]" style={{ background: fill(1), borderColor: stroke(1) }} aria-hidden />
        <Box tone={1} className="relative">
          <Title tone={1}>RE　レセプト共通（レセプト1件の見出し）</Title>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {recs.map(([id, name]) => (
              <Chip key={id} tone="g">
                <b className="font-mono">{id}</b> {name}
              </Chip>
            ))}
          </div>
          <p className="mt-1.5 text-muted-foreground">1件 ＝ 1患者 × 1か月 × 入院／入院外</p>
        </Box>
      </div>
      <p className="text-center text-[12px] text-muted-foreground">レセプトの件数だけ、RE以下をくり返す</p>
      <Box tone="g">
        <Title tone="g">GO　診療報酬請求書</Title>
        <p className="text-muted-foreground">ファイルの最後に1つ（総件数・総合計点数）</p>
      </Box>
      <Legend
        items={[
          ['g', 'ファイルに1つ'],
          [1, 'レセプト1件分（RE以下をくり返す）'],
        ]}
      />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 必要度Ⅰと必要度Ⅱ                                                    */
/* ------------------------------------------------------------------ */
export function HitsuyodoFigure() {
  const cell = (t: Tone, text: string) => (
    <div className="rounded border-[1.5px] px-2 py-1.5" style={{ background: fill(t), borderColor: stroke(t) }}>
      {text}
    </div>
  )
  return (
    <div className="text-[12.5px] leading-5">
      <div className="grid grid-cols-[4.2rem_1fr_1fr] gap-1.5">
        <span />
        <p className="text-center font-bold">必要度Ⅰ</p>
        <p className="text-center font-bold">必要度Ⅱ</p>
        <p className="self-center font-bold">Ａ・Ｃ項目</p>
        <div className="grid gap-1">
          {cell(1, '一部は看護職員が評価')}
          {cell(2, '一部はコードで判定')}
        </div>
        <div className="grid">{cell(2, 'すべてコードで判定')}</div>
        <p className="self-center font-bold">Ｂ項目</p>
        {cell(1, '院内研修を受けた者が評価')}
        {cell(1, '院内研修を受けた者が評価')}
      </div>
      <Legend
        items={[
          [1, '人が評価票で評価する'],
          [2, 'その日にレセプト電算処理システム用コードが入力されているかで判定する'],
        ]}
      />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 4つの病床機能（令和8年度）                                            */
/* ------------------------------------------------------------------ */
export function BedFunctionsFigure() {
  const rows: [string, string, string, number, boolean?][] = [
    ['高度急性期機能', '急性期の患者に、状態の早期安定化に向けて、診療密度が特に高い医療を提供する', '救命救急入院料、特定集中治療室管理料', 1],
    ['急性期機能', '急性期の患者に、状態の早期安定化に向けて医療を提供する', '急性期一般入院料1〜6', 0.7],
    ['包括期機能', '高齢者等の急性期患者への治療と早期からのリハビリテーション等、急性期を経過した患者の在宅復帰に向けた医療・リハビリを提供する', '地域包括医療病棟入院料、回復期リハビリテーション病棟入院料、地域包括ケア病棟入院料', 0.45, true],
    ['慢性期機能', '長期にわたり療養が必要な患者を入院させる', '療養病棟入院料1・2', 0.22],
  ]
  return (
    <div className="text-[12.5px] leading-5">
      <div className="flex gap-2">
        <div className="flex w-5 flex-col items-center justify-between py-1 text-[11px] text-muted-foreground">
          <span className="[writing-mode:vertical-rl]">急性期</span>
          <ArrowDown className="size-3.5" aria-hidden />
          <span className="[writing-mode:vertical-rl]">長期療養</span>
        </div>
        <div className="flex-1 space-y-1.5">
          {rows.map(([name, desc, ex, op, isNew]) => (
            <div key={name} className="flex overflow-hidden rounded-md border" style={{ borderColor: stroke('g') }}>
              <span className="w-2 shrink-0" style={{ background: 'var(--fig-line)', opacity: op }} aria-hidden />
              <div className="min-w-0 flex-1 px-2.5 py-1.5" style={{ background: fill('g') }}>
                <p className="flex flex-wrap items-center gap-x-2 font-bold">
                  {name}
                  {isNew && (
                    <span className="rounded border px-1 text-[10.5px] leading-4 font-medium" style={{ borderColor: stroke(3), color: ink(3) }}>
                      令和8年度から（旧：回復期機能）
                    </span>
                  )}
                </p>
                <p>{desc}</p>
                <p className="mt-0.5 text-[12px] text-muted-foreground">入院料の例：{ex}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <p className="mt-2 flex items-center gap-1 text-[12px] text-muted-foreground">
        病棟ごとに1つ選ぶ <ArrowRight className="size-3.5" aria-hidden /> 報告時点と2040年時点の機能を報告
      </p>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 医科点数表の章立てと包括の範囲（模式図）                                */
/* ------------------------------------------------------------------ */
type PartState = 'all' | 'part' | 'none'
const TENSU: { chapter: string; parts: [string, string, PartState, string?][] }[] = [
  {
    chapter: '第1章 基本診療料',
    parts: [['第2部', '入院料等', 'part', '第1節 入院基本料・第2節 入院基本料等加算・第4節 短期滞在手術等基本料']],
  },
  {
    chapter: '第2章 特掲診療料',
    parts: [
      ['第1部', '医学管理等', 'all'],
      ['第2部', '在宅医療', 'none'],
      ['第3部', '検査', 'all'],
      ['第4部', '画像診断', 'all'],
      ['第5部', '投薬', 'all'],
      ['第6部', '注射', 'all'],
      ['第7部', 'リハビリテーション', 'part', '第2節 薬剤料'],
      ['第8部', '精神科専門療法', 'part', '第2節 薬剤料'],
      ['第9部', '処置', 'all'],
      ['第10部', '手術', 'none', '区分番号がKで始まる（Kコード）'],
      ['第11部', '麻酔', 'none'],
      ['第12部', '放射線治療', 'none'],
      ['第13部', '病理診断', 'part', '第1節 病理標本作製料'],
    ],
  },
]
const STATE_LABEL: Record<PartState, string> = { all: '包括', part: '一部の節が包括', none: '出来高' }

export function TensuPartsFigure() {
  return (
    <div className="text-[12.5px] leading-5">
      <p className="mb-2 text-[12px] text-muted-foreground">医科点数表の章立て（模式図。実物の画面ではありません）</p>
      <div className="space-y-3">
        {TENSU.map((c) => (
          <div key={c.chapter}>
            <p className="mb-1 font-bold">{c.chapter}</p>
            <ul className="space-y-1">
              {c.parts.map(([no, name, st, sub]) => {
                const tone: Tone = st === 'none' ? 2 : 1
                return (
                  <li
                    key={no}
                    className="relative rounded-md border-[1.5px] px-2.5 py-1"
                    style={{
                      background: st === 'part' ? 'var(--card)' : fill(tone),
                      borderColor: stroke(tone),
                      borderStyle: st === 'part' ? 'dashed' : 'solid',
                    }}
                  >
                    <div className="flex items-baseline gap-2">
                      <span className="w-[3.6em] shrink-0 tabular-nums text-muted-foreground">{no}</span>
                      <span className="font-semibold">{name}</span>
                      <span className="ml-auto shrink-0 text-[11.5px] font-semibold" style={{ color: ink(tone) }}>
                        {STATE_LABEL[st]}
                      </span>
                    </div>
                    {sub && <p className="pl-[calc(3.6em+0.5rem)] text-[11.5px] text-muted-foreground">{st === 'part' ? `包括されるのは ${sub}` : sub}</p>}
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>
      <Legend
        items={[
          [1, '包括（診断群分類点数表の点数に含まれる）'],
          [2, '出来高（包括の一覧にない）'],
        ]}
      />
    </div>
  )
}
