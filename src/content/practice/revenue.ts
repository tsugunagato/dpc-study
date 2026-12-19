import type { DrillItem } from '../practiceTypes'
import type { SourceRef } from '../types'

const spec = (page: string): SourceRef[] => [{ id: 'spec', page }]

export const revenueDrills: readonly DrillItem[] = [
  // =========================================================================
  // 第1章 医療費と病院のきほん（5問）
  // =========================================================================
  {
    id: 'rev-basics-classify',
    chapter: 'basics',
    track: 'revenue',
    kind: 'classify',
    reviewPath: '/learn/basics/0',
    reviewLabel: '第1章「医療費の流れと点数（1点＝10円）」',
    scenario:
      '審査支払機関へ出したレセプトのうち、算定条件を満たさない検査の点数だけが減額されました。残りの金額はそのまま病院へ振り込まれています。',
    prompt: 'このように一部の点数だけ減額されることを何と呼びますか？',
    buckets: [
      { id: 'satei', label: '査定（減点）' },
      { id: 'henrei', label: '返戻（へんれい）' },
      { id: 'houkatsu', label: '包括' },
      { id: 'tentou', label: '転棟' },
    ],
    answerId: 'satei',
    feedbackByBucket: {
      satei:
        'ルールに合わない一部の点数だけを減額されるのが「査定」です。DPCデータの明細には審査前の請求点数が入るため、査定後の確定収益とはわずかに差が出ます。',
      henrei:
        '「返戻」は一部減額ではなく、記載不備などでレセプト全体が病院へ差し戻される処理です。修正したあと、翌月以降に再請求します。',
      houkatsu: '「包括」はDPCの1日定額の仕組みを指す言葉です。審査での減額処理とは関係ありません。',
      tentou: '「転棟」は同じ病院の中で別の病棟へ移ることです。レセプト審査の用語ではありません。',
    },
    sources: [{ id: 'rezeKiroku', page: '6〜8ページ' }, ...spec('192ページ')],
  },
  {
    id: 'rev-basics-bug',
    chapter: 'basics',
    track: 'revenue',
    kind: 'bug',
    reviewPath: '/learn/basics/0',
    reviewLabel: '第1章「医療費の流れと点数（1点＝10円）」',
    requirement:
      '経営改善アプリに「月次確定売上」画面を作ります。入力データにはDPCデータ（EF統合ファイル・Dファイル）だけを使う計画です。',
    prompt: '経理上の「確定売上」と金額がズレてしまう前提ミスはどこですか？',
    segments: [
      {
        id: 'unit',
        label: '点数の円換算',
        code: '金額（円） = 請求点数 × 10',
        isBug: false,
        feedback: '診療報酬は1点＝10円で計算するため、この換算式は正しいです。',
      },
      {
        id: 'source',
        label: '売上の確定扱い',
        code: 'DファイルとEFファイルの点数を「審査確定済みの売上」として集計する',
        isBug: true,
        feedback:
          'DPCデータ（D・EFファイル）に入るのは、審査へ出す前の「査定前の請求点数」です。その後の査定や返戻が反映されないため、確定売上とは差が出ます。',
      },
      {
        id: 'payer',
        label: '総医療費の捉え方',
        code: '患者の窓口負担と保険者への請求分を合わせた総額（10割）として扱う',
        isBug: false,
        feedback: '点数×10円は窓口負担と保険給付を合わせた総医療費（10割）を表すので、捉え方として正しいです。',
      },
    ],
    fix: 'DPCデータから出す金額は「請求ベース（査定前）」と画面に明記します。確定売上と突合したい場合は、医事会計の入金・査定データと分けて管理します。',
    sources: [{ id: 'iryouhoken01b', page: '1〜2ページ' }, ...spec('192ページ')],
  },
  {
    id: 'rev-basics-recall',
    chapter: 'basics',
    track: 'revenue',
    kind: 'recall',
    tag: '因果',
    reviewPath: '/learn/basics/0',
    reviewLabel: '第1章「医療費の流れと点数（1点＝10円）」',
    question:
      'レセプトの「診療年月」と「請求年月」がズレるのはなぜですか？また、診療実績を分析するときはどちらを軸にしますか？',
    keyPoints: [
      '返戻の再請求や月遅れ請求があると、診療した月より後の月に請求される',
      '患者数や診療実態を分析するときは「診療年月」を軸にする',
      '入金のタイミング（資金繰り）を追うときは「請求年月」を見る',
    ],
    answer:
      '返戻による再請求や月遅れ請求が起きると、実際に診療した「診療年月」より後の「請求年月」に計上されるためです。診療実績や症例推移を分析するときは「診療年月」を軸にします。',
    pitfall: '請求年月だけで月次グラフを作ると、返戻が多かった翌月に売上が急に伸びたように見え、現場の実態を見誤ります。',
    sources: [{ id: 'rezeKiroku', page: '6〜8ページ' }],
  },
  {
    id: 'rev-basics-classify-facility',
    chapter: 'basics',
    track: 'revenue',
    kind: 'classify',
    reviewPath: '/learn/basics/2',
    reviewLabel: '第1章「外来と入院、病床・病棟と患者の流れ」',
    scenario: '地域にある医療機関で、入院用のベッド（病床）を19床持っています。手術や短期入院にも対応しています。',
    prompt: '医療法上、この施設はどれに区分されますか？',
    buckets: [
      { id: 'yusho', label: '有床診療所' },
      { id: 'hospital', label: '病院' },
      { id: 'musho', label: '無床診療所' },
    ],
    answerId: 'yusho',
    feedbackByBucket: {
      yusho: '医療法では、病床が20床以上なら「病院」、19床以下なら「有床診療所」、病床がなければ「無床診療所」と区分されます。',
      hospital: '「病院」と呼べるのは20床以上の病床を持つ施設からです。19床以下は診療所扱いになります。',
      musho: '無床診療所は入院用の病床を一切持たない施設（街のクリニックなど）を指します。',
    },
    sources: [{ id: 'bedManual', page: '4〜5ページ' }],
  },
  {
    id: 'rev-basics-bug-revision',
    chapter: 'basics',
    track: 'revenue',
    kind: 'bug',
    reviewPath: '/learn/basics/1',
    reviewLabel: '第1章「出来高払いと2年ごとの診療報酬改定」',
    requirement: '診療報酬の点数マスタと算定ロジックを、令和6年度・令和8年度の改定スケジュールに合わせて自動切替する仕組みを作ります。',
    prompt: '近年の改定スケジュールやルール参照でズレを生む箇所はどこですか？',
    segments: [
      {
        id: 'cycle',
        label: '改定サイクルの前提',
        code: '診療報酬は原則2年に1度見直される前提でマスタの世代を管理する',
        isBug: false,
        feedback: '診療報酬改定は原則2年ごとの見直しなので、世代管理の前提は正しいです。',
      },
      {
        id: 'switch-date',
        label: '新点数の切替日',
        code: '改定年度の4月1日 00:00 に自動で新点数マスタへ切り替える',
        isBug: true,
        feedback:
          '従来は4月1日施行でしたが、令和6年度改定と令和8年度改定はいずれも「6月1日施行」です。4月1日に切り替えると4〜5月分の点数計算がすべて誤ります。',
      },
      {
        id: 'rule-docs',
        label: '算定条件の確認先',
        code: '点数表の告示・留意事項の通知・施設基準の告示と通知をセットで確認する',
        isBug: false,
        feedback: '点数（告示）・運用細則（通知）・届出要件（施設基準）の3点セットで確認するのが実務の基本です。',
      },
    ],
    fix: 'マスタ切替日は「4月1日固定」にせず、改定ごとの施行日（令和6年度・令和8年度は6月1日）を設定値として持ちます。',
    sources: [{ id: 'iryouhoken01b' }, { id: 'kihonKokuji' }, { id: 'kihonTsuchi' }],
  },

  // =========================================================================
  // 第2章 DPC/PDPSの計算のしくみ（7問）
  // =========================================================================
  {
    id: 'rev-overview-classify-1',
    chapter: 'overview',
    track: 'revenue',
    kind: 'classify',
    reviewPath: '/learn/overview/1',
    reviewLabel: '第2章「包括と出来高の組み合わせ」',
    scenario:
      'DPC対象病院の一般病棟に入院し、DPC包括評価で計算されている患者です。入院5日目に全身麻酔で外科手術を行いました。',
    prompt: 'この「手術料」はどのように算定されますか？',
    buckets: [
      { id: 'dekidaka', label: '出来高（1日定額とは別に算定）' },
      { id: 'houkatsu', label: '包括（1日定額の中に含まれる）' },
      { id: 'outside', label: 'DPC対象外（入院全体が出来高に切り替わる）' },
    ],
    answerId: 'dekidaka',
    feedbackByBucket: {
      dekidaka:
        '手術（ほかに麻酔・放射線治療・リハビリなど）は包括に含まれず、出来高で上乗せします。なお、手術の有無は14桁コードにも反映され、包括側の1日点数も変わります。',
      houkatsu:
        '入院基本料・検査・画像診断・投薬・注射などは包括ですが、手術は出来高の代表例です。手術まで定額にすると、難易度の高い手術ほど赤字になるため別計算になっています。',
      outside:
        '手術をしても入院全体がDPC対象外にはなりません。「包括（1日定額）＋出来高（手術など）」の組み合わせで計算します。',
    },
    sources: [{ id: 'santeiTsuchi', page: '8〜9ページ' }],
  },
  {
    id: 'rev-overview-classify-2',
    chapter: 'overview',
    track: 'revenue',
    kind: 'classify',
    reviewPath: '/learn/overview/3',
    reviewLabel: '第2章「DPC対象病院でも『出来高』で計算する患者と病棟」',
    scenario:
      'DPC対象病院に救急搬送された患者が、大手術のあとICU（特定集中治療室管理料の届出がある治療室）へ3日間入りました。その後は一般病棟へ移っています。',
    prompt: 'ICUに入っていた3日間のDPC上の扱いはどれですか？',
    buckets: [
      { id: 'dpc-plus', label: 'DPC包括をベースに、特定入院料の加算を1日ごとに上乗せする' },
      { id: 'full-dekidaka', label: 'ICUの3日間だけDPCを離れ、完全な出来高へ切り替える' },
      { id: 'no-extra', label: '一般病棟と同じ1日定額だけで、ICUの上乗せはない' },
    ],
    answerId: 'dpc-plus',
    feedbackByBucket: {
      'dpc-plus':
        'ICU・HCU・救命救急入院料などの治療室に入っても、出来高へは切り替わりません。診断群分類の包括評価をベースにしたまま、治療室ごとの上限日数まで所定の加算点数を1日ずつ足します。',
      'full-dekidaka':
        '回復期リハ病棟や精神病棟はDPC対象外（出来高）ですが、ICUなどの急性期治療室は「包括＋特定入院料の上乗せ加算」です。混同しやすいポイントです。',
      'no-extra': 'ICUの濃い医療体制は通常の1日定額だけでは賄えないため、治療室の種類ごとに上乗せ加算が用意されています。',
    },
    sources: [{ id: 'santeiTsuchi', page: '9〜15ページ' }],
  },
  {
    id: 'rev-overview-bug',
    chapter: 'overview',
    track: 'revenue',
    kind: 'bug',
    reviewPath: '/learn/overview/2',
    reviewLabel: '第2章「入院期間Ⅰ・Ⅱ・Ⅲ」',
    requirement: 'あるDPC症例の「包括評価部分の累計点数」を、入院1日目からN日目まで計算するシミュレータを作ります。',
    prompt: '入院が長引いた症例で計算結果が大きくズレるバグはどこですか？',
    segments: [
      {
        id: 'p1',
        label: '期間Ⅰ・Ⅱの単価判定',
        code: 'if (day <= day1) dailyPt = pt1\nelse if (day <= day2) dailyPt = pt2',
        isBug: false,
        feedback: '入院日Ⅰまでが期間Ⅰの点数、入院日Ⅱまでが期間Ⅱの点数という条件分岐は正しいです。',
      },
      {
        id: 'p3-over',
        label: '期間Ⅲ以降の単価判定',
        code: 'else {\n  dailyPt = pt3\n}',
        isBug: true,
        feedback:
          '入院日Ⅲ（day3）を超えた日からはDPC包括が終わり、医科点数表の「出来高算定」へ切り替わります。else で一律 pt3 を使い続けると、長期入院の試算が誤ります。',
      },
      {
        id: 'keisu',
        label: '医療機関別係数の計算',
        code: 'const dailyBilledPt = dailyPt * hospitalKeisu // 月の合計で四捨五入',
        isBug: false,
        feedback: '1日あたりの包括点数は「診断群分類点数表の点数 × 医療機関別係数」で求め、月の合計点数で小数点以下第1位を四捨五入します。',
      },
    ],
    fix: 'day <= day3 までは期間Ⅲとして包括計算し、day > day3 の日は包括計算から外して「出来高算定期間」として別集計に分岐させます。',
    sources: [{ id: 'santeiTsuchi', page: '7、15ページ' }],
  },
  {
    id: 'rev-overview-bug-readmit',
    chapter: 'overview',
    track: 'revenue',
    kind: 'bug',
    reviewPath: '/learn/overview/2',
    reviewLabel: '第2章「入院期間Ⅰ・Ⅱ・Ⅲ」',
    requirement: '同じ患者が短期間で再入院したケースのDPC包括点数を試算するロジックを作ります。',
    prompt: '「7日以内の再入院ルール」を見落として点数を高く見積もりすぎる箇所はどこですか？',
    segments: [
      {
        id: 'same-disease',
        label: '再入院の間隔チェック',
        code: '前回の退院日の翌日から7日以内に同じ傷病で再入院したかを判定する',
        isBug: false,
        feedback: '退院日の翌日から7日以内の同一・関連傷病による再入院をチェックする条件は正しいです。',
      },
      {
        id: 'reset-day1',
        label: '入院期間の再計算',
        code: '再入院した日を「入院1日目」にリセットし、入院期間Ⅰの高単価から算定し直す',
        isBug: true,
        feedback:
          '退院日の翌日から7日以内に同じ傷病等で再入院した場合は「一連の入院」とみなされます。1日目へリセットせず、前回の入院日数の続きから期間Ⅰ・Ⅱ・Ⅲを判定します。',
      },
      {
        id: 'exclude-gap',
        label: '退院していた期間の扱い',
        code: '前回退院から再入院までの在宅期間は入院日数に含めない',
        isBug: false,
        feedback: '一連の入院でも、退院して病院にいなかった日数は入院期間に数えません。',
      },
    ],
    fix: '7日以内の関連再入院では前回の入院日数を引き継ぎ、起算日は初回入院日として続きの日数で期間Ⅰ・Ⅱ・Ⅲを判定します。',
    sources: [{ id: 'santeiTsuchi', page: '16〜18ページ' }],
  },
  {
    id: 'rev-overview-classify-outside',
    chapter: 'overview',
    track: 'revenue',
    kind: 'classify',
    reviewPath: '/learn/overview/3',
    reviewLabel: '第2章「DPC対象病院でも『出来高』で計算する患者と病棟」',
    scenario: 'DPC対象病院の一般病棟へ救急搬送された患者が、治療の甲斐なく入院から18時間後に亡くなりました。',
    prompt: 'この症例の診療報酬の算定方式はどれになりますか？',
    buckets: [
      { id: 'dekidaka', label: '出来高算定（DPC包括の対象外）' },
      { id: 'dpc-1day', label: 'DPC包括評価の1日分として算定' },
      { id: 'short-stay', label: '短期滞在手術等基本料で算定' },
    ],
    answerId: 'dekidaka',
    feedbackByBucket: {
      dekidaka:
        '入院後24時間以内に死亡した患者（および生後1週間以内に死亡した新生児）は、DPC対象病院の一般病棟でもDPC包括の対象外となり出来高で算定します。',
      'dpc-1day':
        '24時間以内の死亡症例は通常の入院経過と医療資源の投入が大きく異なるため、DPC包括ではなく出来高算定のルールになっています。',
      'short-stay': '短期滞在手術等基本料は白内障や大腸ポリープなど定められた日帰り・短期手術の定額料であり、24時間以内死亡とは無関係です。',
    },
    sources: [{ id: 'santeiTsuchi', page: '2ページ' }],
  },
  {
    id: 'rev-overview-recall-settingd',
    chapter: 'overview',
    track: 'revenue',
    kind: 'recall',
    tag: '因果',
    reviewPath: '/learn/overview/4',
    reviewLabel: '第2章「病院ごとに単価を変える医療機関別係数と参照細則」',
    question:
      'DPC包括で高額な新規薬剤を使う患者や、入院初日に高額な検査・薬剤が集中する分類には、どのような例外措置（五号告示や点数設定方式D）がありますか？',
    keyPoints: [
      '特に高額な新規薬剤等を使う患者として厚労大臣が定めるケース（五号告示）は出来高算定になる',
      '高額な薬剤や手術等に係る一部DPCでは「点数設定方式D」が採られ、入院期間Ⅰ（初日等）の点数を高く設定してコストを吸収する',
    ],
    answer:
      '厚労大臣が定める高額な新規薬剤を使う患者（五号告示）はDPC対象外として出来高で算定します。また、高額薬剤や処置が初日に集中する一部DPCでは「点数設定方式D」により入院期間Ⅰの点数を高く設定して賄います。',
    pitfall: '「DPC対象病院では高額な薬を使うと必ず病院が大赤字になる」とは限らず、五号告示の出来高除外や点数設定方式Dなどの安全弁があります。',
    sources: [{ id: 'santeiTsuchi', page: '2ページ' }, { id: 'chuikyoR5Dpc', page: '79ページ' }],
  },
  {
    id: 'rev-overview-design-outside-wards',
    chapter: 'overview',
    track: 'revenue',
    kind: 'design',
    reviewPath: '/learn/overview/3',
    reviewLabel: '第2章「DPC対象病院でも『出来高』で計算する患者と病棟」',
    requirement: 'DPC対象病院の院内データから、DPC包括評価の「対象外」となる病棟・入院を除外フィルタにかけたい場面です。',
    prompt: '原則としてDPC包括評価の対象外になるものをすべて選んでください。',
    options: [
      { id: 'kaifukuki', label: '回復期リハビリテーション病棟', detail: '回復期リハ病棟入院料を算定する病棟' },
      { id: 'seishin', label: '精神病棟・療養病棟', detail: '急性期一般病棟以外の病床区分' },
      { id: 'chiken', label: '治験や先進医療（評価療養）を受ける患者', detail: '保険外併用療養費の対象となる入院' },
      { id: 'icu', label: '特定集中治療室（ICU）に入室した3日間', detail: 'DPC対象患者が術後に入った急性期治療室' },
      { id: 'ippan-ope', label: '一般病棟で外科手術を受けた患者', detail: '公的医療保険の通常の急性期入院' },
    ],
    requiredIds: ['kaifukuki', 'seishin', 'chiken'],
    explanation:
      '回復期リハ病棟・精神病棟・療養病棟・緩和ケア病棟や、治験・臓器移植・労災などの患者はDPC包括の対象外です。一方、ICU入室中は「包括＋加算上乗せ」、一般病棟での手術患者も「包括＋手術・麻酔など出来高項目は別算定」でDPC対象のままです。',
    sources: [{ id: 'santeiTsuchi', page: '2〜3、8〜9ページ' }],
  },

  // =========================================================================
  // 第3章 14桁のDPCコードと傷病名（7問）
  // =========================================================================
  {
    id: 'rev-coding-classify',
    chapter: 'coding',
    track: 'revenue',
    kind: 'classify',
    reviewPath: '/learn/coding/1',
    reviewLabel: '第3章「5種類の傷病名とそれぞれの役割」',
    scenario:
      '肺炎の治療で入院した患者が、入院中に急性心筋梗塞を発症しました。緊急カテーテル手術と集中治療を行い、入院全体で最も医療資源（手間や費用）を要したのは急性心筋梗塞でした。',
    prompt: 'この患者のDPCコード（先頭6桁の疾患分類）を決める傷病名はどれですか？',
    buckets: [
      { id: 'resource', label: '医療資源を最も投入した傷病名（急性心筋梗塞）' },
      { id: 'trigger', label: '入院の契機となった傷病名（肺炎）' },
      { id: 'main', label: '入院時に付けた主傷病名（肺炎で固定）' },
    ],
    answerId: 'resource',
    feedbackByBucket: {
      resource:
        'DPCの分類は、退院時に振り返って「一入院で最も医療資源を投入した傷病名」1つを基準に決めます。最初の肺炎は「入院の契機となった傷病名」として別に記録します。',
      trigger:
        '「入院の契機となった傷病名」は入院のきっかけを残す別枠です。入院後に重い合併症が起きてそちらに資源を集中した場合、DPC分類の基準にはなりません。',
      main: '入院時の診断で固定するのではなく、退院時の振り返りで決める「医療資源を最も投入した傷病名」がDPC分類の決定キーになります。',
    },
    sources: [{ id: 'codingText', page: '14〜15、19ページ' }, ...spec('72、79〜80ページ')],
  },
  {
    id: 'rev-coding-bug',
    chapter: 'coding',
    track: 'revenue',
    kind: 'bug',
    reviewPath: '/learn/coding/2',
    reviewLabel: '第3章「樹形図（ツリー図）で見る14桁コードの3層構造とCCPマトリックス」',
    requirement: '14桁のDPCコード（例：040080xx99x0xx）を切り出し、MDC・手術区分・副傷病で集計する処理を作ります。',
    prompt: '桁位置の切り出しを間違えている箇所はどこですか？',
    segments: [
      {
        id: 'mdc',
        label: 'MDC（主要診断群）の切り出し',
        code: 'const mdc = dpc14.slice(0, 2)',
        isBug: false,
        feedback: '先頭1〜2桁目（slice(0, 2)）がMDC（01〜18の18分類）、1〜6桁目が疾患コードです。',
      },
      {
        id: 'ope',
        label: '手術区分の切り出し',
        code: 'const ope = dpc14.slice(6, 8)',
        isBug: true,
        feedback:
          '7桁目は「病態等分類」、8桁目は「年齢・出生時体重等」です。手術コードは9〜10桁目（slice(8, 10)）に入るため、このままでは手術あり／なしの集計が壊れます。',
      },
      {
        id: 'fuku',
        label: '副傷病の切り出し',
        code: 'const fuku = dpc14.slice(12, 13)',
        isBug: false,
        feedback: '11桁目が処置等1、12桁目が処置等2、13桁目（slice(12, 13)）が副傷病、14桁目が重症度等です。',
      },
    ],
    fix: '14桁の切り出しは、[0..6]疾患・[6..7]病態・[7..8]年齢等・[8..10]手術です。続く[10..11]処置1・[11..12]処置2・[12..13]副傷病・[13..14]重症度等へ直します。',
    sources: [{ id: 'codingText', page: '8〜9ページ' }],
  },
  {
    id: 'rev-coding-recall',
    chapter: 'coding',
    track: 'revenue',
    kind: 'recall',
    tag: '対比',
    reviewPath: '/learn/coding/1',
    reviewLabel: '第3章「5種類の傷病名とそれぞれの役割」',
    question:
      '様式1で「入院の契機となった傷病名」と「医療資源を最も投入した傷病名」を分けて記録するのはなぜですか？分析ではどう役立ちますか？',
    keyPoints: [
      '入院したきっかけの病気と、実際に最も手がかかった病気が違うケースがある',
      '両者がズレた症例を追うと、入院中の合併症や併存疾患の発生傾向が見える',
      'コーディングが適切かどうかの監査にも使える',
    ],
    answer:
      '入院のきっかけと、結果的に最も医療資源を使った病気が食い違うことがあるためです。両者のズレを追うことで、入院中の合併症の発生傾向や、コーディングの妥当性を分析できます。',
    pitfall: '「医療資源病名」だけを見て入院理由と決めつけると、入院後に発症した合併症を入院目的と取り違えます。',
    sources: [{ id: 'codingText', page: '14〜15ページ' }],
  },
  {
    id: 'rev-coding-classify-comorbid',
    chapter: 'coding',
    track: 'revenue',
    kind: 'classify',
    reviewPath: '/learn/coding/1',
    reviewLabel: '第3章「5種類の傷病名とそれぞれの役割」',
    scenario:
      '大腿骨骨折で入院した高齢患者です。入院前から持っていた2型糖尿病の血糖管理にインスリン調整を要し、さらに術後5日目に院内で誤嚥性肺炎を発症しました。',
    prompt: 'このうち「術後5日目に発症した誤嚥性肺炎」は、様式1の5種類の傷病名のどれに記録しますか？',
    buckets: [
      { id: 'after', label: '入院後発症疾患' },
      { id: 'comorbid', label: '入院時併存症' },
      { id: 'trigger', label: '入院の契機となった傷病名' },
    ],
    answerId: 'after',
    feedbackByBucket: {
      after:
        '入院時点では存在せず、入院したあとに新しく起きた病気や術後合併症は「入院後発症疾患」に入れます。入院前からあった糖尿病は「入院時併存症」です。',
      comorbid:
        '「入院時併存症」は、入院する前からすでに持っていた持病（この例では2型糖尿病）を記録する枠です。入院後に起きた肺炎は別枠になります。',
      trigger: '「入院の契機となった傷病名」は入院の直接のきっかけである大腿骨骨折です。',
    },
    sources: [{ id: 'codingText', page: '14〜15、22ページ' }, ...spec('79〜80ページ')],
  },
  {
    id: 'rev-coding-bug-digit-meaning',
    chapter: 'coding',
    track: 'revenue',
    kind: 'bug',
    reviewPath: '/learn/coding/2',
    reviewLabel: '第3章「樹形図（ツリー図）で見る14桁コードの3層構造とCCPマトリックス」',
    requirement: '14桁DPCコードから「手術・処置等1/2」や「手術あり」を横断的に集計する分析画面を作ります。',
    prompt: '14桁コードの仕様を誤解して意味のない集計をしてしまう箇所はどこですか？',
    segments: [
      {
        id: 'ope-99',
        label: '手術なしの判定',
        code: '9〜10桁目が "99" の症例を「定義上の手術なし」として集計する',
        isBug: false,
        feedback: '9〜10桁目の "99" は手術なし、"97" は定義外のその他の手術、"01"〜 は定義テーブルの手術ありを意味します。',
      },
      {
        id: 'proc-global',
        label: '処置コードの横断ラベル付け',
        code: '全疾患共通で、11桁目（手術・処置等1）が "1" の症例をすべて同じ処置名で束ねる',
        isBug: true,
        feedback:
          '11・12桁目の "1" や "2" の意味は、先頭6桁の疾患コードごとに定義テーブルでまったく別々に決まります。疾患をまたいで "1" 同士を同じ処置として合算してはいけません。',
      },
      {
        id: 'x-meaning',
        label: '"x" の扱い',
        code: '桁が "x" の箇所は「その分類には分岐条件がない」と表示する',
        isBug: false,
        feedback: '"x" はエラーや欠損ではなく、その疾患分類に分岐条件自体が存在しないことを示します。',
      },
    ],
    fix: '9〜14桁目の意味をラベル化するときは、必ず「先頭6桁の疾患コード × 桁の値」をキーに電子点数表（定義テーブル）を引いて表示します。',
    sources: [{ id: 'codingText', page: '9ページ' }],
  },
  {
    id: 'rev-coding-recall-ccp',
    chapter: 'coding',
    track: 'revenue',
    kind: 'recall',
    tag: '実務',
    reviewPath: '/learn/coding/2',
    reviewLabel: '第3章「樹形図（ツリー図）で見る14桁コードの3層構造とCCPマトリックス」',
    question:
      '脳梗塞や肺炎・糖尿病などで使われる「CCPマトリックス」とは何ですか？通常のツリー分岐とどう違いますか？',
    keyPoints: [
      '手術・処置等と副傷病・重症度などの細かい組み合わせが大量に増える疾患で採用される仕組み',
      '1日あたりの医療資源必要度が近い組み合わせ同士を、統計的に少数の支払いグループへ束ねる',
      '14桁コードが違っても、同じCCPマトリックスの支払い分類（同じ点数）にまとまることがある',
    ],
    answer:
      '脳梗塞や肺炎のように処置・副傷病・重症度の組み合わせが膨大になる疾患で、医療資源の必要度が近い組み合わせ同士を少数の支払いグループへ束ねる仕組みです。通常のツリーのように1枝＝1点数にせず、マトリックス表で支払い分類に対応づけます。',
    pitfall: '「14桁コードが違うから点数表の点数も必ず違う」と思い込むと、CCPマトリックス対象疾患で同じ点数になる理由が読めなくなります。',
    sources: [{ id: 'ccpMatrix' }, { id: 'codingText' }],
  },
  {
    id: 'rev-coding-classify-codes',
    chapter: 'coding',
    track: 'revenue',
    kind: 'classify',
    reviewPath: '/learn/coding/3',
    reviewLabel: '第3章「横断で見るコード体系（病名・手術・診療行為）とMDC 18分類（参照用）」',
    scenario:
      'データ分析で「入院EF統合ファイル」や「電子レセプトのSIレコード」から、特定の検査や手術を実施した行を正確に抽出したい場面です。',
    prompt: '明細ファイル（EF・D・レセプト）で個々の手術・検査・処置を一意に表すコードはどれですか？',
    buckets: [
      { id: 'receden9', label: '診療行為コード（レセ電用・数字9桁）' },
      { id: 'icd10', label: 'ICD-10コード（英字＋数字4〜5桁）' },
      { id: 'kcode', label: 'Kコード（診療報酬点数表の区分番号）' },
      { id: 'sy7', label: '傷病名コード（レセ電用・数字7桁）' },
    ],
    answerId: 'receden9',
    feedbackByBucket: {
      receden9:
        'EFファイル・Dファイル・電子レセプトの明細行では、手術・検査・処置・入院料すべてを「数字9桁の診療行為コード（レセ電コード）」で記録します。',
      icd10: 'ICD-10は「傷病名」を国際基準で分類するコードです（様式1では小数点を省いて I500 のように記録）。診療行為には使いません。',
      kcode: 'Kコードは医科点数表の「手術」の区分番号で、様式1やDPC定義テーブルで使いますが、検査や処置を含む明細行の共通キーは9桁の診療行為コードです。',
      sy7: '数字7桁はレセ電用の「傷病名コード」です（未コード化傷病名は 0000999）。',
    },
    sources: [{ id: 'icdAbc' }, { id: 'rezeKiroku' }, ...spec('72、79、192、204〜207ページ')],
  },

  // =========================================================================
  // 第4章 DPCデータと提出する病院（5問）
  // =========================================================================
  {
    id: 'rev-hospitals-classify',
    chapter: 'hospitals',
    track: 'revenue',
    kind: 'classify',
    reviewPath: '/learn/hospitals/0',
    reviewLabel: '第4章「なぜ出来高の病院もDPCデータを出すのか（3種類の病院）」',
    scenario:
      'ある病院は入院費を出来高で請求しています。一方で「データ提出加算」を取るために、様式1やEF統合ファイルを作って厚労省の調査事務局へ提出しています。',
    prompt: 'この病院はDPC制度上どの区分にあたりますか？',
    buckets: [
      { id: 'kasan', label: 'データ提出加算を算定する出来高病院（DPC対象外）' },
      { id: 'target', label: 'DPC対象病院' },
      { id: 'prep', label: 'DPC準備病院' },
    ],
    answerId: 'kasan',
    feedbackByBucket: {
      kasan:
        'DPCデータを提出している病院には「DPC対象病院」「DPC準備病院」だけでなく、出来高請求のままデータ提出加算を取る病院も数多く含まれます。',
      target: 'DPC対象病院はDPC/PDPSの包括評価で請求する病院です。この病院は出来高請求なので該当しません。',
      prep: 'DPC準備病院は将来DPC対象病院へ参加するために準備している病院です。データ提出加算だけの出来高病院とは区別されます。',
    },
    sources: [{ id: 'r6Summary', page: '1ページ' }, { id: 'sankaTsuchi', page: '1〜3ページ' }],
  },
  {
    id: 'rev-hospitals-bug',
    chapter: 'hospitals',
    track: 'revenue',
    kind: 'bug',
    reviewPath: '/learn/hospitals/0',
    reviewLabel: '第4章「なぜ出来高の病院もDPCデータを出すのか（3種類の病院）」',
    requirement:
      '厚労省の公開データを使い、地域内のDPCデータ提出病院すべてを対象に「DPC包括収益」を横並び比較する画面を作ります。',
    prompt: '比較の前提が崩れている箇所はどこですか？',
    segments: [
      {
        id: 'group',
        label: '病院群のラベル分け',
        code: '大学病院本院群・DPC特定病院群・DPC標準病院群に分けて表示する',
        isBug: false,
        feedback: 'DPC対象病院を3つの病院群に分けて比べるのは、機能や基礎係数の差を揃えるうえで妥当です。',
      },
      {
        id: 'assume-dpc',
        label: '提出病院の包括収益推計',
        code: 'データ提出病院すべてに医療機関別係数を掛けて包括収益を推計する',
        isBug: true,
        feedback:
          '退院患者調査の提出病院には、包括請求をしていない「DPC準備病院」や「データ提出加算のみの出来高病院」も含まれます。これらには医療機関別係数がありません。',
      },
      {
        id: 'mdc',
        label: 'MDC別の症例構成比',
        code: 'MDC（主要診断群）ごとの退院患者割合を地域内の病院間で比較する',
        isBug: false,
        feedback: 'MDC別の症例構成比は、出来高の提出病院も含めて地域の診療シェアを見るのに役立ちます。',
      },
    ],
    fix: '包括収益や係数シミュレーションの対象は「DPC対象病院（係数告示の別表第一〜第三に載る病院）」に絞り、出来高の提出病院と明確に分けます。',
    sources: [{ id: 'r6Summary', page: '1ページ' }, { id: 'keisuKokuji' }],
  },
  {
    id: 'rev-hospitals-recall',
    chapter: 'hospitals',
    track: 'revenue',
    kind: 'recall',
    tag: '因果',
    reviewPath: '/learn/keisu/1',
    reviewLabel: '第6章「基礎係数と病院群」',
    question:
      'DPC対象病院が「大学病院本院群」「DPC特定病院群」「DPC標準病院群」の3群に分かれているのはなぜですか？収益にはどう効きますか？',
    keyPoints: [
      '高度医療の体制や医師研修の有無によって、同じ病気でも1日あたりのコスト構造が違う',
      '3群ごとに異なる「基礎係数」が設定され、包括点数の掛け率（土台）が変わる',
      '機能評価係数Ⅱの評価も、基本は同じ病院群の中での比較になる',
    ],
    answer:
      '高度医療や医師研修を担う病院と、地域の標準的な急性期病院では同じ病気でもコスト構造が違うためです。3群に分けて別の「基礎係数」を設定しているため、同じDPCコード・同じ入院日数でも病院群によって包括点数に差が出ます。',
    pitfall: '病院群をまたいで機能評価係数Ⅱや在院日数だけを比べると、高度急性期と標準病院の構造差を見落とします。',
    sources: [{ id: 'keisuKokuji' }, { id: 'sankaTsuchi' }],
  },
  {
    id: 'rev-hospitals-bug-dfile',
    chapter: 'hospitals',
    track: 'revenue',
    kind: 'bug',
    reviewPath: '/learn/hospitals/2',
    reviewLabel: '第4章「病院の種類で変わる提出ファイル」',
    requirement:
      '顧客病院（DPC対象病院・DPC準備病院・出来高病院が混在）のDPCデータ一式を取り込むアップロード機能を作ります。',
    prompt: 'DPC準備病院や出来高病院のデータ取り込みが毎回エラーになるバグはどこですか？',
    segments: [
      {
        id: 'core5',
        label: '全病院共通の必須チェック',
        code: '様式1・様式3・様式4・入院EF統合ファイル・Kファイルの5種を必須にする',
        isBug: false,
        feedback: 'これら5種類はDPCデータ提出に参加する全病院が作成するため、共通必須チェックとして正しいです。',
      },
      {
        id: 'require-d',
        label: 'Dファイルの必須チェック',
        code: '全病院共通でDファイル（Dn）が存在しないと「データ欠損エラー」にする',
        isBug: true,
        feedback:
          'Dファイルが作られるのは「DPC対象病院」だけです。DPC準備病院や出来高算定病院ではそもそもDファイルが存在しないため、ないのが正常です。',
      },
      {
        id: 'optional-g',
        label: '外来EF・Hファイルの任意扱い',
        code: '外来EF統合ファイルとHファイルは、病院の届出状況に応じて任意取り込みにする',
        isBug: false,
        feedback: '外来EFはDPC対象病院とデータ提出加算2の病院のみ、Hファイルは評価対象入院料の患者がいる病院のみのため任意扱いが適切です。',
      },
    ],
    fix: '病院区分（DPC対象／準備／出来高）ごとに期待ファイル一覧を持ち、準備病院・出来高病院ではDファイルなしで正常取り込みさせます。',
    sources: spec('7〜10ページ'),
  },
  {
    id: 'rev-hospitals-recall-criteria',
    chapter: 'hospitals',
    track: 'revenue',
    kind: 'recall',
    tag: '実務',
    reviewPath: '/learn/hospitals/3',
    reviewLabel: '第4章「ファイル同士のつながりとDPC対象病院の参加基準（参照用）」',
    question:
      'DPC対象病院であり続けるために監視される「データの量と質」の代表的な基準を挙げてください（経営改善アプリでアラートを出す観点）。',
    keyPoints: [
      'データ量：1か月あたり「データ数90以上」かつ「（データ／病床）比 0.875以上」',
      'データの質：①部位不明・詳細不明コード 10％未満、②様式間の記載矛盾 1％未満、③未コード化傷病名（0000999） 2％未満',
      '体制：適切なコーディングに関する委員会を年4回以上開催、診療録管理体制加算の届出',
    ],
    answer:
      '量では「1か月あたりデータ数90以上」と「データ／病床比 0.875以上」が求められます。質では「部位不明・詳細不明コード10％未満」「様式間矛盾1％未満」「未コード化傷病名2％未満」の3基準があり、下回るとDPC制度からの退出対象になります。',
    pitfall: '「1度DPC対象病院になればずっと維持できる」わけではなく、データ数やコーディング品質が基準割れすると退出リスクが生じます。',
    sources: [{ id: 'sankaTsuchi', page: '1〜3ページ' }, { id: 'chuikyoR6Dpc', page: '3ページ' }],
  },
]
