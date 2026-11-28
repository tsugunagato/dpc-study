import type { Question, QuizChapterId, SourceRef } from './types'

export const quizChapters: { id: QuizChapterId; title: string; learnPath: string }[] = [
  { id: 'overview', title: 'DPC/PDPSの全体像', learnPath: '/learn/overview' },
  { id: 'hospitals', title: '病院の種類', learnPath: '/learn/hospitals' },
  { id: 'flow', title: 'データ提出の流れ', learnPath: '/learn/flow' },
  { id: 'ndb', title: 'NDBとの関係', learnPath: '/learn/ndb' },
  { id: 'files', title: 'データファイル図鑑', learnPath: '/files' },
]

const spec = (page: string): SourceRef[] => [{ id: 'spec', page }]

export const questions: Question[] = [
  // 全体像
  {
    id: 'overview-1',
    chapter: 'overview',
    question: 'DPC/PDPSで、包括部分の「1日当たりの点数」を求める式はどれ？',
    choices: [
      '診断群分類点数表の点数 × 医療機関別係数',
      '医科点数表の点数 × 入院日数',
      '診断群分類点数表の点数 ＋ 医療機関別係数',
      '入院日Ⅲの日数 × 医療機関別係数',
    ],
    answer: 0,
    explanation:
      '診断群分類点数表の点数（入院期間に応じた値）に医療機関別係数を掛けます。月の包括部分は、これにその月の入院日数を掛けて求めます。',
    sources: [{ id: 'santeiTsuchi', page: '7ページ' }],
  },
  {
    id: 'overview-2',
    chapter: 'overview',
    question: '診断群分類点数表の点数に含まれず、出来高で算定するものの代表例はどれ？',
    choices: ['入院基本料', '画像診断', '手術', '注射'],
    answer: 2,
    explanation:
      '入院基本料・画像診断・注射などは包括されます（一部例外あり）。手術（医科点数表の第2章第10部）は包括の一覧に入っていないので、出来高で算定します。',
    sources: [{ id: 'santeiTsuchi', page: '8〜9ページ' }],
  },
  {
    id: 'overview-3',
    chapter: 'overview',
    question: '入院期間が入院日Ⅲを超えた日以降は、どう算定する？',
    choices: [
      '入院期間Ⅲの点数を使い続ける',
      '医科点数表により算定する（出来高）',
      '入院期間Ⅰの点数に戻る',
      '算定できない',
    ],
    answer: 1,
    explanation: '入院日Ⅲを超えた日以降の診療報酬は、医科点数表により算定します。',
    sources: [{ id: 'santeiTsuchi', page: '15ページ' }],
  },
  {
    id: 'overview-4',
    chapter: 'overview',
    question: '医療機関別係数を構成する係数に「含まれない」ものはどれ？',
    choices: ['基礎係数', '機能評価係数Ⅱ', '救急補正係数', '入院日数係数'],
    answer: 3,
    explanation:
      '医療機関別係数は、基礎係数・機能評価係数Ⅰ・機能評価係数Ⅱ・救急補正係数・激変緩和係数の合計です。「入院日数係数」という係数はありません。',
    sources: [{ id: 'santeiTsuchi', page: '7ページ' }],
  },
  {
    id: 'overview-5',
    chapter: 'overview',
    question: '14桁の診断群分類番号で「手術」を表すのは何桁目？',
    choices: ['1〜2桁目', '7桁目', '9〜10桁目', '14桁目'],
    answer: 2,
    explanation:
      '9〜10桁目が手術（2層目）です。1〜2桁目はMDC、7桁目は病態等分類、14桁目は重症度等を表します。',
    sources: [{ id: 'codingText', page: '9ページ' }],
  },
  // 病院の種類
  {
    id: 'hospitals-1',
    chapter: 'hospitals',
    question: '令和6年度の退院患者調査で、DPC対象病院（3つの病院群の合計）は何施設？',
    choices: ['82', '1,506', '1,767', '4,377'],
    answer: 2,
    explanation:
      '大学病院本院群82、DPC特定病院群179、DPC標準病院群1,506で、合計1,767施設です。4,377は出来高算定病院の数です。',
    sources: [{ id: 'r6Summary', page: '1ページ' }],
  },
  {
    id: 'hospitals-2',
    chapter: 'hospitals',
    question: '「出来高算定病院」の説明として正しいものはどれ？',
    choices: [
      'DPCデータを提出しない病院',
      'DPC対象病院でもDPC準備病院でもなく、データ提出加算を算定している病院',
      '大学病院の分院',
      'DPC/PDPSで算定する病院のうち、病床数が少ない病院',
    ],
    answer: 1,
    explanation:
      '出来高算定病院は、入院医療費を出来高で算定しますが、データ提出加算を算定しており、DPCデータを提出しています。',
    sources: spec('6ページ'),
  },
  {
    id: 'hospitals-3',
    chapter: 'hospitals',
    question: 'Dファイル（包括レセプト情報）を作成するのはどの病院？',
    choices: ['調査に参加するすべての病院', 'DPC対象病院のみ', 'DPC準備病院のみ', '出来高算定病院のみ'],
    answer: 1,
    explanation: 'Dファイルは包括評価の請求情報なので、DPC対象病院だけが作成します。',
    sources: spec('9ページ'),
  },
  {
    id: 'hospitals-4',
    chapter: 'hospitals',
    question: '外来EF統合ファイルを作成するのはどの病院？',
    choices: [
      'DPC対象病院と、データ提出加算2を届け出ている病院',
      '調査に参加するすべての病院',
      '大学病院本院群のみ',
      'DPC準備病院のみ',
    ],
    answer: 0,
    explanation: '外来EF統合ファイルは、DPC対象病院とデータ提出加算2の届出病院だけが作成し、それ以外は作成不要です。',
    sources: spec('8ページ'),
  },
  {
    id: 'hospitals-5',
    chapter: 'hospitals',
    question: 'DPC対象病院の基準として、参加手続きの通知に挙げられているものはどれ？',
    choices: ['許可病床数が500床以上', '診療録管理体制加算の届出', '大学の附属病院であること', '救命救急センターの指定'],
    answer: 1,
    explanation:
      '通知の基準には、所定の入院基本料の届出、診療録管理体制加算の届出、DPC調査への適切な参加、（データ／病床）比0.875以上、データの質、コーディング委員会の開催などがあります。病床数・大学附属・救命救急センターは基準に挙がっていません。',
    sources: [{ id: 'sankaTsuchi', page: '1〜3ページ' }],
  },
  // データ提出の流れ
  {
    id: 'flow-1',
    chapter: 'flow',
    question: '2026年度の調査で、様式1の対象となる患者はどれ？',
    choices: [
      '2026年4月1日から2027年3月31日までに退院または転棟した患者',
      '2026年6月1日から2027年5月31日までに入院した患者',
      '2026年度中に入院した患者だけ',
      'DPC/PDPSで算定した患者だけ',
    ],
    answer: 0,
    explanation:
      '退院・転棟の日で決まり、入院した日は問いません。また、包括の診断群分類に該当しない出来高の症例も対象です。',
    sources: spec('6ページ'),
  },
  {
    id: 'flow-2',
    chapter: 'flow',
    question: '2026年4月・5月分のデータは、どの実施説明資料に基づいて作る？',
    choices: ['2025年度の実施説明資料', '2026年度の実施説明資料', 'どちらでもよい', '4月・5月分は提出しない'],
    answer: 0,
    explanation:
      '2026年度の診療報酬改定が6月1日施行のため、4月・5月分は2025年度版、6月分以降は2026年度版の仕様で作ります。',
    sources: spec('3ページ'),
  },
  {
    id: 'flow-3',
    chapter: 'flow',
    question: 'EファイルとFファイルを統合して入院EF統合ファイルを作るのは？',
    choices: [
      'DPCデータ提出支援ツールのEFファイル統合機能',
      'DPC調査事務局',
      '厚生労働省のシステム',
      '形式チェック機能の後に手作業で結合する',
    ],
    answer: 0,
    explanation: '病院がDPCデータ提出支援ツールのEFファイル統合機能で統合し、その後で形式チェック機能にかけます。',
    sources: spec('8、19ページ'),
  },
  {
    id: 'flow-4',
    chapter: 'flow',
    question: '元ファイル名「FF1_123456789_2606.txt」の「2606」は何を表す？',
    choices: ['2026年6月分', '26日6時に作成', '26回目の6版', '病棟コード'],
    answer: 0,
    explanation: '西暦の下2桁と月の4桁です。「123456789」は施設コード（県番＋医療機関コードの9桁）です。',
    sources: spec('19〜20ページ'),
  },
  {
    id: 'flow-5',
    chapter: 'flow',
    question: '調査期間を通じて「1患者＝1匿名ID」にする理由として、資料に書かれているものは？',
    choices: [
      '再入院率などの集計を行う予定があるため',
      '病院をまたいで患者を追跡するため',
      '患者の氏名を復元できるようにするため',
      'ファイルの容量を減らすため',
    ],
    answer: 0,
    explanation:
      '再入院率などの集計のため、複数の匿名IDを振らないよう求められています。病院をまたいだ連結にはKファイルの一次共通IDが使われます。',
    sources: spec('5、160ページ'),
  },
  // NDBとの関係
  {
    id: 'ndb-1',
    chapter: 'ndb',
    question: 'NDB（匿名医療保険等関連情報データベース）の根拠となる法律は？',
    choices: ['高齢者の医療の確保に関する法律', '健康保険法', '医療法', '個人情報の保護に関する法律'],
    answer: 0,
    explanation: 'NDBは高齢者の医療の確保に関する法律に基づくデータベースです。DPCデータの第三者提供は健康保険法に基づきます。',
    sources: [{ id: 'ndb' }, { id: 'dpcdb' }],
  },
  {
    id: 'ndb-2',
    chapter: 'ndb',
    question: 'DPCデータは、法律上どう呼ばれている？',
    choices: ['匿名診療等関連情報', '匿名医療保険等関連情報', '診療情報提供書', 'レセプト情報・特定健診等情報'],
    answer: 0,
    explanation: 'DPCデータは「匿名診療等関連情報」です。「匿名医療保険等関連情報」はNDBの方です。',
    sources: [{ id: 'dpcdb' }],
  },
  {
    id: 'ndb-3',
    chapter: 'ndb',
    question: 'DPCデータの「個票情報」の提供が始まったのはいつ？',
    choices: ['平成25年度', '平成29年度', '令和2年10月', '令和4年4月'],
    answer: 3,
    explanation: '平成29年度に集計表情報の提供が始まり、令和2年10月の法施行を経て、令和4年4月から個票情報の提供が始まりました。',
    sources: [{ id: 'dpcdb' }],
  },
  {
    id: 'ndb-4',
    chapter: 'ndb',
    question: 'Kファイルの目的として、実施説明資料に書かれているものは？',
    choices: [
      'NDBや介護DBとの連結解析を可能にすること',
      '患者の氏名を国に届け出ること',
      '包括部分の請求額を計算すること',
      '病棟ごとの看護必要度を集計すること',
    ],
    answer: 0,
    explanation:
      'Kファイルは、生年月日・カナ氏名・性別から作った一次共通IDを持ち、NDB・介護DBとの連結解析を可能にすることを目的としています。氏名そのものは提出されません。',
    sources: spec('160ページ'),
  },
  {
    id: 'ndb-5',
    chapter: 'ndb',
    question: '申請や審査なしに、誰でも見られるものはどれ？',
    choices: ['退院患者調査の結果報告（集計表）', 'DPCデータの個票情報', 'NDBの特別抽出データ', '病院が提出したKファイル'],
    answer: 0,
    explanation: '退院患者調査の結果報告は、厚生労働省のサイトでExcelとして公開されています。個票や特別抽出は、申出と審査が必要です。',
    sources: [{ id: 'r6Results' }, { id: 'dpcdb' }],
  },
  // データファイル図鑑
  {
    id: 'files-1',
    chapter: 'files',
    question: '様式1で入院件数を数えるとき、二重計上を避けるために必ず確認すべき項目は？',
    choices: ['統括診療情報番号', '連番', 'バージョン', '患者住所地域の郵便番号'],
    answer: 0,
    explanation:
      '1入院から親様式1・子様式1・一連の再入院をまとめた様式1・仮様式1ができ、期間が重なります。統括診療情報番号で絞ってから数えます。',
    sources: spec('42、129ページ'),
  },
  {
    id: 'files-2',
    chapter: 'files',
    question: '入院EF統合ファイルで「行為点数」が入るのはどの行？',
    choices: ['E由来の行（行為明細番号000）', 'F由来の行（行為明細番号001〜）', '両方の行', 'どの行にも入らない'],
    answer: 0,
    explanation:
      '行為点数・行為薬剤料・行為材料料はE由来の行に、出来高実績点数と明細点数・金額はF由来の行に入ります。両方を足すと二重に数えます。',
    sources: spec('192、234ページ'),
  },
  {
    id: 'files-3',
    chapter: 'files',
    question: '14桁の診断群分類番号が項目として入っているファイルはどれ？',
    choices: ['様式1', 'Dファイル', 'Hファイル', '様式4'],
    answer: 1,
    explanation: 'Dファイルの「分類番号」に14桁の診断群分類番号が入ります。様式1には14桁のコードそのものの項目はありません。',
    sources: spec('136、202ページ'),
  },
  {
    id: 'files-4',
    chapter: 'files',
    question: '入院EF統合ファイルとHファイルの病棟コードを対応づけるには？',
    choices: [
      '様式3-4の病棟コードの対応表を経由する',
      '同じ値なので、そのまま結合する',
      '様式4の項目を使う',
      'Kファイルの一次共通IDを使う',
    ],
    answer: 0,
    explanation:
      '同じ病床でも、EFとHで病棟コードが別の値になることがあります。様式3-4に、届出入院料・EFの病棟コード・Hの病棟コードの対応があります。',
    sources: spec('141ページ'),
  },
  {
    id: 'files-5',
    chapter: 'files',
    question: '入院EF統合ファイルで、月末時点でまだ入院中の患者の「退院年月日」はどうなる？',
    choices: ['00000000', '99999999', '空欄', 'その月の末日'],
    answer: 0,
    explanation:
      '00000000になります。同じ入院でも月によって値が変わるので、月をまたいで結合するときはデータ識別番号＋入院年月日を軸にします。',
    sources: spec('191ページ'),
  },
]
