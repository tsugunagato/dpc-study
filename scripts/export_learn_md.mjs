// 「学ぶ」タブの原稿を、読み手レビュー用の Markdown に書き出す（公開しない作業用ファイル）
// 使い方: node scripts/export_learn_md.mjs [--quiz] [章id ...] > review/learn.md
// --shots=<画像の置き場所> を付けると、図と表を scripts/shoot_figures.mjs で撮った画像への参照に置き換える（読み手が実物を見る）
// --quiz を付けると、各章の最後にクイズの問題を、文書の最後に答えと解説をまとめて付ける
import { pathToFileURL } from 'node:url'
const order = ['overview', 'hospitals', 'keisu', 'flow', 'receipt', 'shisetsu', 'bed', 'ndb']
const argv = process.argv.slice(2)
const withQuiz = argv.includes('--quiz')
const shots = argv.find((a) => a.startsWith('--shots='))?.slice(8)
const ids = argv.filter((a) => !a.startsWith('--'))
const pick = ids.length ? ids : order
const { questions } = await import(pathToFileURL('src/content/quiz.ts').href)
const answers = []
const FIG = {
  dpcCode: '14個の四角に「0 1 0 0 1 0 x x 9 9 0 0 0 x」が並ぶ。1〜6桁目（疾患コード、上2桁はMDC）が1層目・傷病名、9〜10桁目（手術）が2層目、7・8桁目（病態等・年齢等）と11〜14桁目（処置等1・処置等2・副傷病・重症度等）が3層目・その他。層ごとに色が違う（紫・橙・グレー。この図だけの色分け）。',
  hokatsu: '左の箱「包括部分：診断群分類点数表の点数 × 医療機関別係数 × 入院日数（入院基本料、検査、画像診断、投薬、注射、処置 など）」＋ 右の箱「出来高部分：医科点数表で行為ごとに点数を積み上げる（手術（Kコード）など、包括の一覧にないもの）」→ 下に「実際の請求 → Dファイル」。注記「入院EF統合ファイルには、包括された行為も含めて、すべての行為が出来高で計算した点数つきで入ります。」',
  stair: '階段状の棒グラフ。縦軸は1日当たりの点数、横軸は入院日数。Ⅰ（1〜7日）3,150点、Ⅱ（8〜14日）2,242点、Ⅲ（15〜60日）1,906点で、Ⅰ〜Ⅲは包括の色（青緑）。「Ⅰ〜Ⅲは包括（1日当たりの定額）」と注記。61日目以降は出来高の色（青）の点線の箱で「出来高」。',
  fileMap: '3段の箱と線の図。上段「入院ごと」：様式4・様式1（太枠）・Kファイル。中段「入院中の日ごと・行為ごと」：Dファイル・入院EF（太枠）・Hファイル。下段「入院のデータ以外」：外来EF・様式3。線と、その上の言葉：様式4—様式1「退院日」、様式1—入院EF「入院」、Kファイル—入院EF「入院・月」、Dファイル—入院EF「入院・日」、入院EF—Hファイル「入院・日」（以上は実線）、入院EF—外来EF「患者」（破線）、様式3—Hファイルと様式3—入院EF「病棟」（点線）。図の下に、それぞれの言葉が表す項目の一覧がある。',
  tensuParts: '見出し「医科点数表の章立て（模式図。実物の画面ではありません）」。第1章 基本診療料：第2部 入院料等（一部の節が包括：第1節 入院基本料・第2節 入院基本料等加算・第4節 短期滞在手術等基本料）。第2章 特掲診療料：第1部 医学管理等（包括）、第2部 在宅医療（出来高）、第3部 検査（包括。太い枠で囲み「↑ 本文の例「第2章第3部＝検査」」）、第4部 画像診断（包括）、第5部 投薬（包括）、第6部 注射（包括）、第7部 リハビリテーション（一部の節が包括：第2節 薬剤料）、第8部 精神科専門療法（同：第2節 薬剤料）、第9部 処置（包括）、第10部 手術（出来高。区分番号がKで始まる（Kコード））、第11部 麻酔（出来高）、第12部 放射線治療（出来高）、第13部 病理診断（一部の節が包括：第1節 病理標本作製料）。包括は青緑、出来高は青、一部だけ包括は破線の枠。凡例つき。',
  hospitalTypes: '点線の外枠「DPCデータを提出する病院 6,372」の中に、箱「DPC対象病院 1,767（DPC/PDPSで算定）」（中に 大学病院本院群 82／DPC特定病院群 179／DPC標準病院群 1,506）、箱「DPC準備病院 228（出来高で算定。参加を目指す）」、箱「出来高算定病院 4,377（出来高で算定。データ提出加算を算定）」。',
  keisuStack: '「医療機関別係数 ＝」の下に5つの箱を＋でつなぐ。基礎係数（病院群ごとに1つの値）＋ 機能評価係数Ⅰ（届け出た入院基本料・加算など）＋ 機能評価係数Ⅱ（病院ごとの実績。中に 効率性係数・複雑性係数・カバー率係数・地域医療係数）＋ 救急補正係数（救急医療入院の実績）＋ 激変緩和係数（改定による変動の調整（改定のない年度は0））。凡例：病院群で決まる／届出で決まる／実績で決まる／改定時の調整。',
  submitFlow: '縦に6つの箱が矢印でつながる。①元ファイルを作る（様式1、様式4、Hファイル、入院・外来のE・Fファイル、Dファイル、Kファイル生成用データ）→ ②EファイルとFファイルを統合する（→ 入院EF統合ファイル・外来EF統合ファイル）→ ③様式3（施設情報）を入力する → ④形式チェックにかける（エラー（ワーニングエラーを除く）があれば、元ファイルを直して①からやり直す）→ ⑤提出用データを出力する（Kファイル生成用データをKファイルに変換・同梱し、暗号化する）→ ⑥提出する（媒体（CD-Rなど）で配送するか、オンラインでアップロードする）。凡例：病院のシステム／DPCデータ提出支援ツール／提出。',
  receiptFile: '上から「IR 医療機関情報（ファイルの先頭に1つ）」、重なったカードの束「RE レセプト共通（レセプト1件の見出し）」（中に HO 保険者・KO 公費・SY 傷病名・SI 診療行為・IY 医薬品・TO 特定器材・CO コメント、「1件 ＝ 1患者 × 1か月 × 入院／入院外」）、「レセプトの件数だけ、RE以下をくり返す」、「GO 診療報酬請求書（ファイルの最後に1つ（総件数・総合計点数））」。',
  monthTimeline: '横軸に5月と6月、6/1に点線の区切り。上に「入院期間」の帯（5/28 入院〜6/15 退院）。その下の行：レセプト＝「5月分」「6月分」の2本、EF統合・D＝「5月分」「6月分」の2本（5月分の下に「退院年月日 00000000」）、様式1＝6/15の位置に印1つ「退院した6月分に1件」。一番下に「「5月の入院患者数」 レセプトでは1人、様式1では0人」。',
  hitsuyodo: '表のような図。列は必要度Ⅰ・必要度Ⅱ、行はＡ・Ｃ項目とＢ項目。Ａ・Ｃ項目：必要度Ⅰは「一部は看護職員が評価」と「一部はコードで判定」の2つの箱、必要度Ⅱは「すべてコードで判定」。Ｂ項目：どちらも「院内研修を受けた者が評価」。凡例：人が評価票で評価する／その日にレセプト電算処理システム用コードが入力されているかで判定する。',
  bedFunctions: '縦に4つの箱（左に「急性期 ↓ 長期療養」）。高度急性期機能：急性期の患者に、状態の早期安定化に向けて、診療密度が特に高い医療を提供する（入院料の例：救命救急入院料、特定集中治療室管理料）。急性期機能：急性期の患者に、状態の早期安定化に向けて医療を提供する（入院料の例：急性期一般入院料1〜6）。包括期機能［令和8年度から（旧：回復期機能）］：高齢者等の急性期患者への治療と早期からのリハビリテーション等、急性期を経過した患者の在宅復帰に向けた医療・リハビリを提供する（入院料の例：地域包括医療病棟入院料、回復期リハビリテーション病棟入院料、地域包括ケア病棟入院料）。慢性期機能：長期にわたり療養が必要な患者を入院させる（入院料の例：療養病棟入院料1・2）。下に「病棟ごとに1つ選ぶ → 報告時点と2040年時点の機能を報告」。',
  ndbVenn: '2つの楕円が重なる図。左「NDB」だけの部分：全国のレセプト（診療所・薬局も含む）、特定健診・特定保健指導。重なり：参加病院の入院の診療行為（外来は一部の病院）。右「DPCデータベース」だけの部分：医療資源を最も投入した傷病名（様式1）、重症度、医療・看護必要度（Hファイル）。',
}
const strip = (t) => t
const out = []
for (const [i, id] of order.entries()) {
  if (!pick.includes(id)) continue
  const mod = await import(pathToFileURL(`src/content/chapters/${id}.ts`).href)
  const ch = Object.values(mod)[0]
  out.push(`# 第${i + 1}章 ${ch.title}\n\n${ch.lead}\n`)
  let shot = 0
  const shotRef = () => `［${shots}/${String(i + 1).padStart(2, '0')}-${id}-${String(++shot).padStart(2, '0')}.png の画像を見る］\n`
  for (const s of ch.sections) {
    out.push(`## ${s.heading}\n`)
    for (const b of s.blocks) {
      if (b.type === 'p') out.push(strip(b.text) + '\n')
      else if (b.type === 'ul') out.push(b.items.map((x) => `- ${x}`).join('\n') + '\n')
      else if (b.type === 'ol') out.push(b.items.map((x, k) => `${k + 1}. ${x}`).join('\n') + '\n')
      else if (b.type === 'formula') out.push(`【式】${b.text}\n`)
      else if (b.type === 'code') out.push('```\n' + b.text + '\n```\n' + (b.caption ? `（${b.caption}）\n` : ''))
      else if (b.type === 'link') out.push(`［リンク：${b.label}］\n`)
      else if (b.type === 'note') out.push(`> **${b.title ?? '注'}**：${b.text}\n`)
      else if (b.type === 'english') out.push(`［英語の意味（開閉）：${b.term} = ${b.full}］\n` + b.words.map((x) => `- ${x.w}：${x.meaning}` + (x.nuance ? `／${x.nuance}` : '')).join('\n') + '\n' + (b.note ? `（${b.note}）\n` : ''))
      else if (b.type === 'figure') out.push(shots ? shotRef() : `［図］${FIG[b.id]}\n（図の説明：${b.caption}）\n`)
      else if (b.type === 'table' && shots) out.push(shotRef())
      else if (b.type === 'table') {
        const rows = [b.head, b.head.map(() => '---'), ...b.rows]
        out.push((b.caption ? `表：${b.caption}\n\n` : '') + rows.map((r) => `| ${r.join(' | ')} |`).join('\n') + '\n' + (b.note ? `\n（${b.note}）\n` : ''))
      }
    }
  }
  if (withQuiz) {
    const qs = questions.filter((q) => q.chapter === id)
    if (qs.length) {
      out.push(`## 第${i + 1}章のクイズ（答えは文書の最後）\n`)
      for (const q of qs) {
        // アプリと同じく選択肢を並べ替える（問題IDから決まる順。書き出すたびに同じ順になる）
        let h = 0
        for (const ch of q.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0
        const idx = q.choices.map((_, k) => k).sort((x, y) => ((x * 7 + h) % 11) - ((y * 7 + h) % 11))
        const pos = idx.indexOf(q.answer)
        out.push(`**${q.id}** ${q.question}\n` + idx.map((k, n) => `  ${'ABCD'[n]}. ${q.choices[k]}`).join('\n') + '\n')
        answers.push(`**${q.id}** 正解：${'ABCD'[pos]}. ${q.choices[q.answer]}\n解説：${q.explanation}\n`)
      }
    }
  }
}
if (withQuiz && answers.length) out.push('# クイズの答えと解説\n', ...answers)
process.stdout.write(out.join('\n'))
