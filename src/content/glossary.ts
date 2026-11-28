import type { SourceRef, Term } from './types'

/**
 * 用語集。見出し語は厚生労働省の資料の表記どおり。説明は作成者の要約。
 */
const spec = (page: string): SourceRef[] => [{ id: 'spec', page }]
const coding = (page: string): SourceRef[] => [{ id: 'codingText', page }]
const santei = (page: string): SourceRef[] => [{ id: 'santeiTsuchi', page }]

export const terms: Term[] = [
  // 基本の言葉
  {
    term: '点数',
    reading: 'てんすう',
    category: '制度',
    definition:
      '診療報酬（病院が受け取る医療費）を表す単位。医科点数表では診療行為ごとに、診断群分類点数表では分類と入院期間ごとに、点数が決まっている。',
    sources: santei('7〜8ページ'),
  },
  {
    term: 'レセプト',
    reading: 'れせぷと',
    category: '制度',
    definition:
      '診療報酬明細書。病院が医療保険に医療費を請求するための明細。EF統合ファイルやDファイルは、レセプトの情報をもとに作られる。',
    sources: spec('8、189ページ'),
  },
  {
    term: '加算',
    reading: 'かさん',
    category: '制度',
    definition:
      '基本となる入院料などに、条件を満たした場合に上乗せされる点数。入院基本料等加算やデータ提出加算など。',
    sources: santei('8ページ'),
  },
  {
    term: '届出',
    reading: 'とどけで',
    category: '病院',
    definition:
      '病院が施設基準などを満たしていることを、地方厚生（支）局に届け出ること。届け出た内容によって、算定できる入院料や機能評価係数Ⅰが変わる。',
    sources: [{ id: 'sankaTsuchi', page: '1〜3ページ' }, { id: 'keisuKokuji', page: '別表第四' }],
  },
  {
    term: '定義テーブル',
    reading: 'ていぎてーぶる',
    category: 'コード',
    definition:
      '診断群分類ごとに、どの傷病名（ICDコード）・手術・処置などが、14桁の診断群分類番号のどの値に当たるかを定めた表。通知の別添として公開されている。',
    sources: [...coding('9〜10ページ'), { id: 'r8Revision' }],
  },
  {
    term: '電子点数表',
    reading: 'でんしてんすうひょう',
    category: 'コード',
    definition:
      '診断群分類（DPC）電子点数表。診断群分類点数表などをExcelにまとめたもので、厚生労働省のサイトで更新版が公開される。',
    sources: [{ id: 'tensuR8' }],
  },
  // 制度
  {
    term: 'DPC/PDPS',
    reading: 'でぃーぴーしー・ぴーでぃーぴーえす',
    category: '制度',
    definition:
      '入院医療費を、診断群分類ごとの1日当たりの点数と入院日数から計算する方式。英語の Diagnosis Procedure Combination / Per-Diem Payment System の略で、資料では「診断群分類に基づく1日当たり定額報酬算定方式」と説明される。',
    sources: coding('4ページ'),
  },
  {
    term: '診断群分類',
    reading: 'しんだんぐんぶんるい',
    category: '制度',
    definition:
      '傷病名、手術、処置、副傷病名、重症度などの組み合わせで患者を分類したもの。14桁の診断群分類番号で表す。',
    sources: coding('8〜9ページ'),
  },
  {
    term: '診断群分類点数表',
    reading: 'しんだんぐんぶんるいてんすうひょう',
    category: '制度',
    definition:
      '診断群分類ごとに、入院日Ⅰ・Ⅱ・Ⅲと、入院期間ごとの1日当たりの点数を定めた表。電子点数表としてExcelでも公開されている。',
    sources: santei('4、7ページ'),
  },
  {
    term: '包括',
    reading: 'ほうかつ',
    category: '制度',
    definition:
      '診断群分類点数表の点数に含まれ、個別には算定しない費用のこと。入院基本料、検査、画像診断、投薬、注射、処置などが対象（例外あり）。',
    sources: santei('8〜9ページ'),
  },
  {
    term: '出来高',
    reading: 'できだか',
    category: '制度',
    definition:
      '診療行為ごとに医科点数表の点数を積み上げて算定する方式。DPC/PDPSでも、手術など包括に含まれない費用は出来高で算定する。',
    sources: santei('8ページ'),
  },
  {
    term: '医科点数表',
    reading: 'いかてんすうひょう',
    category: '制度',
    definition:
      '医科の診療報酬の点数を定めた表。出来高で算定するときの基準になる。手術は第2章第10部で、区分番号がKで始まる。',
    sources: santei('8ページ'),
  },
  {
    term: '入院期間Ⅰ・Ⅱ・Ⅲ',
    reading: 'にゅういんきかんいち・に・さん',
    category: '制度',
    definition:
      '診断群分類点数表の入院日Ⅰ・Ⅱ・Ⅲで区切った3つの期間。期間ごとに1日当たりの点数が決まっている。入院日Ⅲを超えた日以降は医科点数表（出来高）で算定する。',
    sources: santei('4、15ページ'),
  },
  {
    term: '医療機関別係数',
    reading: 'いりょうきかんべつけいすう',
    category: '制度',
    definition:
      '診断群分類点数表の点数に掛ける、病院ごとの係数。基礎係数・機能評価係数Ⅰ・機能評価係数Ⅱ・救急補正係数・激変緩和係数の合計。Dファイルの医療機関別係数の列にも入る。',
    sources: [...santei('7ページ'), ...spec('202ページ')],
    fileId: 'd',
  },
  {
    term: '基礎係数',
    reading: 'きそけいすう',
    category: '制度',
    definition:
      '医療機関別係数を構成する係数の1つ。病院群（大学病院本院群・DPC特定病院群・DPC標準病院群１・２）ごとに1つの値で、令和8年度は1.1245・1.0769・1.0583・1.0283。係数告示の別表第一〜第三に載っている。',
    sources: [{ id: 'chuikyoR8Genkyo', page: '3ページ' }, { id: 'keisuKokuji', page: '別表第一〜第三' }],
  },
  {
    term: '機能評価係数Ⅰ',
    reading: 'きのうひょうかけいすういち',
    category: '制度',
    definition:
      '医療機関別係数を構成する係数の1つ。病院が届け出ている入院基本料や加算に応じて決まる。係数告示の別表第四に診療料ごとの値がある。',
    sources: [{ id: 'keisuKokuji', page: '別表第四' }],
  },
  {
    term: '機能評価係数Ⅱ',
    reading: 'きのうひょうかけいすうに',
    category: '制度',
    definition: '医療機関別係数を構成する係数の1つ。病院ごとの実績を、効率性係数・複雑性係数・カバー率係数・地域医療係数の4つで評価した合計。係数告示の別表第一〜第三に病院ごとの値が載っている。',
    sources: [{ id: 'chuikyoR8Hyoka', page: '1〜2ページ' }, { id: 'chuikyoR6Dpc', page: '2ページ' }],
  },
  {
    term: '一連の入院',
    reading: 'いちれんのにゅういん',
    category: '制度',
    definition:
      'DPC算定の病棟を退院した日の翌日から7日以内に、同一傷病等で再入院した場合に、前回の入院とひとまとまりとみなすこと。入院期間の起算日は初回の入院日になる。',
    sources: santei('16ページ'),
  },
  {
    term: 'データ提出加算',
    reading: 'でーたていしゅつかさん',
    category: '制度',
    definition:
      'DPC調査のデータを提出する病院が算定できる入院料の加算（A245）。DPC対象病院でもDPC準備病院でもなく、この加算を算定する病院を出来高算定病院と呼ぶ。',
    sources: [{ id: 'dataKasan' }, ...spec('6ページ')],
  },
  {
    term: 'DPCの評価・検証等に係る調査',
    reading: 'でぃーぴーしーのひょうか・けんしょうとうにかかるちょうさ',
    category: '制度',
    definition:
      '病院がDPCデータを提出する調査。「退院患者調査」とも呼ばれる。旧名は「DPC導入の影響評価に係る調査」。',
    sources: [{ id: 'spec', page: '表紙' }, { id: 'pastResults' }],
  },
  {
    term: '匿名診療等関連情報',
    reading: 'とくめいしんりょうとうかんれんじょうほう',
    category: '制度',
    definition: 'DPCデータの法律上の呼び方。健康保険法に基づき、審査を経て研究機関などに提供される。',
    sources: [{ id: 'dpcdb' }],
  },
  {
    term: '匿名医療保険等関連情報データベース（NDB）',
    reading: 'とくめいいりょうほけんとうかんれんじょうほうでーたべーす',
    category: '制度',
    definition:
      'レセプト情報や特定健診・特定保健指導情報などを格納したデータベース。高齢者の医療の確保に関する法律に基づく。DPCデータベース（DPCDB）などとの連結解析が進められている。',
    sources: [{ id: 'ndb' }],
  },
  {
    term: '連結可能匿名化',
    reading: 'れんけつかのうとくめいか',
    category: '制度',
    definition:
      '提出するデータは匿名化するが、病院の中では匿名化した情報と実際の患者の対応表を管理しておくこと。事務局からの問い合わせに答えられるようにするため。',
    sources: spec('5ページ'),
  },
  {
    term: '記録条件仕様',
    reading: 'きろくじょうけんしよう',
    category: 'データ',
    definition: '電子レセプトのファイル形式を定めた仕様。CSV・シフトJISで、IR・RE・SY・SIなどのレコードの並びと項目が決まっている。診療報酬情報提供サービスで公開されている。',
    sources: [{ id: 'rezeKiroku', page: '1〜8ページ' }],
  },
  {
    term: 'レセプト種別',
    reading: 'れせぷとしゅべつ',
    category: 'コード',
    definition: '電子レセプトのREレコードにある4桁のコード。医科・医保単独・本人・入院なら1111、入院外なら1112のように、保険の組み合わせと入院・入院外を表す。',
    sources: [{ id: 'rezeKiroku', page: '30ページ' }],
  },
  {
    term: '診療識別',
    reading: 'しんりょうしきべつ',
    category: 'コード',
    definition: '診療行為などの種類を表す2桁のコード（11 初診、50 手術、90 入院基本料 など）。レセプトのSI・IY・TO・COレコードと、DPCデータのデータ区分で共通に使われる。',
    sources: [{ id: 'rezeKiroku', page: '38ページ' }],
  },
  {
    term: '診療年月',
    reading: 'しんりょうねんげつ',
    category: 'データ',
    definition: 'レセプト1件が対象とする月。月をまたぐ入院は月ごとに別のレセプトになるため、退院単位の様式1とは集計の単位が違う。',
    sources: [{ id: 'rezeKiroku', page: '6〜8ページ' }],
  },
  {
    term: '基本マスター',
    reading: 'きほんますたー',
    category: 'コード',
    definition: '電子レセプトで使うコードの一覧（医科診療行為・医薬品・特定器材・傷病名・修飾語・コメント）。診療報酬情報提供サービスで全件をダウンロードでき、改定などのたびに更新される。',
    sources: [{ id: 'shinryohoshu' }],
  },
  {
    term: '救急補正係数',
    reading: 'きゅうきゅうほせいけいすう',
    category: '制度',
    definition: '医療機関別係数を構成する係数の1つ。救急医療入院の患者の入院後2日間について、包括範囲出来高点数と点数表の設定点数との差を評価する。令和6年度に機能評価係数Ⅱから独立した。',
    sources: [{ id: 'chuikyoR8Hyoka', page: '2ページ' }, { id: 'chuikyoR6Dpc', page: '2ページ' }],
  },
  {
    term: '激変緩和係数',
    reading: 'げきへんかんわけいすう',
    category: '制度',
    definition: '診療報酬改定の年度に、病院ごとの推計の診療報酬変動率が2％を超えて変わらないように設定する係数。改定のない年度は0。',
    sources: [{ id: 'kobetsuR8', page: '219ページ（PDFのページ）' }],
  },
  {
    term: '体制評価指数',
    reading: 'たいせいひょうかしすう',
    category: '制度',
    definition: '地域医療係数を構成する指数の1つ。5疾病6事業などの医療提供体制での役割や実績をポイントで評価する。病院情報の公表もここで評価される。',
    sources: [{ id: 'chuikyoR8Hyoka', page: '1、5ページ' }],
  },
  {
    term: '定量評価指数',
    reading: 'ていりょうひょうかしすう',
    category: '制度',
    definition: '地域医療係数を構成する指数の1つ。所属する地域での「担当患者数 ÷ 発生患者数」、つまり地域でのシェアを評価する。',
    sources: [{ id: 'chuikyoR8Hyoka', page: '1ページ' }],
  },
  // 病院
  {
    term: 'DPC対象病院',
    reading: 'でぃーぴーしーたいしょうびょういん',
    category: '病院',
    definition:
      'DPC/PDPSで入院医療費を算定する病院。係数告示の別表第一〜第三に載っており、所定の入院基本料の届出やDPC調査への参加などが基準。',
    sources: [{ id: 'sankaTsuchi', page: '1〜3ページ' }],
  },
  {
    term: 'DPC準備病院',
    reading: 'でぃーぴーしーじゅんびびょういん',
    category: '病院',
    definition: 'DPC制度への参加を目指してデータを提出している病院。DPC対象病院の基準をすべて満たすと、参加を届け出られる。',
    sources: [{ id: 'sankaTsuchi', page: '3ページ' }],
  },
  {
    term: '出来高算定病院',
    reading: 'できだかさんていびょういん',
    category: '病院',
    definition: 'DPC対象病院でもDPC準備病院でもなく、データ提出加算を算定している病院。入院医療費は出来高で算定する。',
    sources: spec('6ページ'),
  },
  {
    term: '大学病院本院群',
    reading: 'だいがくびょういんほんいんぐん',
    category: '病院',
    definition: 'DPC対象病院の区分の1つ。令和6年度の退院患者調査では82施設。',
    sources: [{ id: 'r6Summary', page: '1ページ' }],
  },
  {
    term: 'DPC特定病院群',
    reading: 'でぃーぴーしーとくていびょういんぐん',
    category: '病院',
    definition: 'DPC対象病院の区分の1つ。令和6年度の退院患者調査では179施設。',
    sources: [{ id: 'r6Summary', page: '1ページ' }],
  },
  {
    term: 'DPC標準病院群',
    reading: 'でぃーぴーしーひょうじゅんびょういんぐん',
    category: '病院',
    definition: 'DPC対象病院の区分の1つ。令和6年度の退院患者調査では1,506施設で、DPC対象病院の大半を占める。令和8年度からは、救急車等による入院の実績などで「DPC標準病院群１」と「２」に分かれ、基礎係数が異なる。',
    sources: [{ id: 'r6Summary', page: '1ページ' }],
  },
  // コード
  {
    term: '診断群分類番号',
    reading: 'しんだんぐんぶんるいばんごう',
    category: 'コード',
    definition:
      '診断群分類を表す14桁の英数字（DPCコード）。上6桁が疾患コード、9〜10桁目が手術など。Dファイルの「分類番号」に入る。様式1には直接の項目はない。',
    sources: [...coding('9ページ'), ...spec('136、202ページ')],
    fileId: 'd',
  },
  {
    term: 'MDC（主要診断群）',
    reading: 'えむでぃーしー（しゅようしんだんぐん）',
    category: 'コード',
    definition: '診断群分類番号の上2桁で表す、疾患の大きな分類（Major Diagnostic Category）。01（神経系疾患）から18（その他）までの18分類。',
    sources: coding('10、83ページ'),
  },
  {
    term: 'ICD-10',
    reading: 'あいしーでぃーてん',
    category: 'コード',
    definition:
      'WHOが作成した国際疾病分類の第10版。DPCでは2013年版を使う。様式1の傷病名にはICD10コードが小数点を除いて記録される（B18.2→B182）。',
    sources: [...coding('83ページ'), ...spec('7、72ページ')],
  },
  {
    term: 'Kコード',
    reading: 'けーこーど',
    category: 'コード',
    definition: '医科点数表の第2章第10部（手術）の区分番号。Kで始まる。様式1の手術情報には細項目まで記録される。',
    sources: [{ id: 'r8Revision' }, ...spec('86ページ')],
  },
  {
    term: '手術基幹コード（STEM7）',
    reading: 'しゅじゅつきかんこーど（すてむせぶん）',
    category: 'コード',
    definition: '外保連の手術試案が定める7桁の手術コード。様式1の手術情報に、Kコードとは別に記録される。',
    sources: spec('87ページ'),
  },
  {
    term: 'レセプト電算処理システム用コード',
    reading: 'れせぷとでんさんしょりしすてむようこーど',
    category: 'コード',
    definition: '診療行為・医薬品・特定器材・コメントなどを表す9桁の標準コード。EF統合ファイルやDファイルに入る。8で始まるものはコメント。',
    sources: spec('192ページ'),
    fileId: 'ef-nyuin',
  },
  {
    term: 'データ区分',
    reading: 'でーたくぶん',
    category: 'コード',
    definition:
      '診療行為の種類（投薬・注射・手術・入院料など）を表す2桁のコード。Dファイルでは出来高理由（01）、DPC包括点数（93）、DPC調整点数（94）も使う。',
    sources: spec('191、201ページ'),
    fileId: 'ef-nyuin',
  },
  {
    term: '出来高理由コード',
    reading: 'できだかりゆうこーど',
    category: 'コード',
    definition: 'DPC対象病院の患者が、包括ではなく出来高で算定された理由を表す2桁のコード。Dファイルに日ごとに記録される。',
    sources: spec('200〜201ページ'),
    fileId: 'd',
  },
  // データ
  {
    term: '施設コード',
    reading: 'しせつこーど',
    category: 'データ',
    definition: '都道府県番号2桁と医療機関コード7桁をつないだ9桁の病院番号。すべてのファイルに共通する。前ゼロ必須。',
    sources: spec('20、41ページ'),
  },
  {
    term: 'データ識別番号',
    reading: 'でーたしきべつばんごう',
    category: 'データ',
    definition:
      '患者ごとに振る10桁の番号。入退院を繰り返しても、年度をまたいでも、入院・外来でも同じ番号を使う。ファイル同士をつなぐ中心のキー。',
    sources: spec('41、191ページ'),
  },
  {
    term: '統括診療情報番号',
    reading: 'とうかつしんりょうじょうほうばんごう',
    category: 'データ',
    definition: '様式1のヘッダ項目。その様式1が親様式1（0）、子様式1（1〜）、一連の再入院の集約（A・B）、仮様式1（Z）のどれかを表す。',
    sources: spec('42ページ'),
    fileId: 'yoshiki1',
  },
  {
    term: '回数管理番号',
    reading: 'かいすうかんりばんごう',
    category: 'データ',
    definition: '様式1のヘッダ項目。同じ日に入院して退院した1日入院を区別するための番号。1日入院でなければ0。',
    sources: spec('41ページ'),
    fileId: 'yoshiki1',
  },
  {
    term: '親様式1',
    reading: 'おやようしきいち',
    category: 'データ',
    definition: '入院日から退院日までの全期間を対象にした様式1。統括診療情報番号は0。',
    sources: spec('42ページ'),
    fileId: 'yoshiki1',
  },
  {
    term: '子様式1',
    reading: 'こようしきいち',
    category: 'データ',
    definition: '病棟グループをまたいで転棟したときに、グループごとの在院期間を対象に作られる様式1。統括診療情報番号は1、2、3…。',
    sources: spec('42ページ'),
    fileId: 'yoshiki1',
  },
  {
    term: '仮様式1',
    reading: 'かりようしきいち',
    category: 'データ',
    definition: '入院から90日目の時点で、まだ転棟も退院もしていない患者を対象に作られる様式1。統括診療情報番号はZ。',
    sources: spec('7、42ページ'),
    fileId: 'yoshiki1',
  },
  {
    term: '病棟グループ',
    reading: 'びょうとうぐるーぷ',
    category: 'データ',
    definition: '算定する入院料によって病棟を一般・精神・その他の3つに分けたもの。グループをまたぐ転棟があると子様式1が作られる。',
    sources: spec('43ページ'),
    fileId: 'yoshiki1',
  },
  {
    term: 'ペイロード',
    reading: 'ぺいろーど',
    category: 'データ',
    definition: '様式1やHファイルのレコードのうち、ヘッダ以外の中身の部分。コードとバージョンで種類が決まり、ペイロード1、2…の位置に値が入る。',
    sources: spec('21、151ページ'),
  },
  {
    term: '順序番号',
    reading: 'じゅんじょばんごう',
    category: 'データ',
    definition: '入院EF統合ファイルなどで、一連の診療行為ごとに振る番号。EとFをつなぐキーの一部。月をまたいだキーには使えない。',
    sources: spec('191ページ'),
    fileId: 'ef-nyuin',
  },
  {
    term: '行為明細番号',
    reading: 'こういめいさいばんごう',
    category: 'データ',
    definition: 'EF統合ファイルの項目。E由来の行は000、その中の行為・薬剤・材料（F由来の行）は001〜999になる。',
    sources: spec('191ページ'),
    fileId: 'ef-nyuin',
  },
  {
    term: '行為点数',
    reading: 'こういてんすう',
    category: 'データ',
    definition: 'EF統合ファイルのE由来の行に入る、一連の行為の点数。レセプトで請求した点数と同じで、包括項目や持参薬では0になる。',
    sources: spec('192ページ'),
    fileId: 'ef-nyuin',
  },
  {
    term: '出来高実績点数',
    reading: 'できだかじっせきてんすう',
    category: 'データ',
    definition: 'EF統合ファイルのF由来の行に入る、出来高で算定したと仮定した場合の点数。包括される項目にも点数が入る。',
    sources: spec('194ページ'),
    fileId: 'ef-nyuin',
  },
  {
    term: '円・点区分',
    reading: 'えん・てんくぶん',
    category: 'データ',
    definition: '値が円単位か点単位かを示す1桁の区分。薬剤料・材料料などは円で記録される。',
    sources: spec('192ページ'),
    fileId: 'ef-nyuin',
  },
  {
    term: 'DPC包括点数レコード',
    reading: 'でぃーぴーしーほうかつてんすうれこーど',
    category: 'データ',
    definition: 'Dファイルのデータ区分93の行。包括期間の1日ごとに、医療機関別係数を掛ける前の診断群分類点数を持つ。',
    sources: spec('201ページ'),
    fileId: 'd',
  },
  {
    term: 'DPC調整点数レコード',
    reading: 'でぃーぴーしーちょうせいてんすうれこーど',
    category: 'データ',
    definition: 'Dファイルのデータ区分94の行。医療機関別係数を掛けた後の調整点数を持つ。',
    sources: spec('201ページ'),
    fileId: 'd',
  },
  {
    term: '一次共通ID',
    reading: 'いちじきょうつうあいでぃー',
    category: 'データ',
    definition: '生年月日・カナ氏名・性別の3情報から、DPCデータ提出支援ツールが自動で作るID（最大64桁）。Kファイルに入り、NDBや介護DBとの連結解析に使う。',
    sources: spec('160ページ'),
    fileId: 'k',
  },
  {
    term: '持参薬',
    reading: 'じさんやく',
    category: 'データ',
    definition: '入院前に処方され、患者が持ち込んで入院中に使った薬。EF統合ファイルに記録され、行為点数は0、出来高実績点数は通常どおり入る。',
    sources: spec('198ページ'),
    fileId: 'ef-nyuin',
  },
  // 提出
  {
    term: 'DPCデータ提出支援ツール',
    reading: 'でぃーぴーしーでーたていしゅつしえんつーる',
    category: '提出',
    definition: '病院がデータを提出するときに使うツール。EFファイル統合機能、様式3入力機能、形式チェック機能などがある。',
    sources: spec('5、19ページ'),
  },
  {
    term: '形式チェック機能',
    reading: 'けいしきちぇっくきのう',
    category: '提出',
    definition: 'DPCデータ提出支援ツールの、元ファイルの形式を確かめる機能。エラー（ワーニングエラーを除く）がなくなると、提出用データを出力できる。',
    sources: spec('19ページ'),
  },
  {
    term: 'レセプトデータダウンロード方式',
    reading: 'れせぷとでーただうんろーどほうしき',
    category: '提出',
    definition: 'レセプトコンピュータから決まった形式でデータを書き出し、D・E・Fファイルを作る方式。',
    sources: spec('8、189ページ'),
  },
  {
    term: '検証用レセプト',
    reading: 'けんしょうようれせぷと',
    category: '提出',
    definition: '提出データとレセプトの内容が合っているかを確かめるため、依頼を受けた病院が提出するレセプトの写し。',
    sources: spec('12ページ'),
  },
  // 診療
  {
    term: '医療資源を最も投入した傷病名',
    reading: 'いりょうしげんをもっともとうにゅうしたしょうびょうめい',
    category: '診療',
    definition:
      '様式1の対象期間中に、最も医療資源を使った傷病で、1つだけ選ぶ。診断群分類（上6桁）を決める中心の病名で、「医療資源病名」とも呼ばれる。',
    sources: [...coding('8、83ページ'), ...spec('79ページ')],
    fileId: 'yoshiki1',
  },
  {
    term: '主傷病名',
    reading: 'しゅしょうびょうめい',
    category: '診療',
    definition: '医師が診療録に記載した主な傷病名。医療資源を最も投入した傷病名と一致するとは限らない。',
    sources: coding('8ページ'),
    fileId: 'yoshiki1',
  },
  {
    term: '入院の契機となった傷病名',
    reading: 'にゅういんのけいきとなったしょうびょうめい',
    category: '診療',
    definition: '入院（子様式1では転棟）の時点で、入院のきっかけと判断された傷病名。',
    sources: spec('79ページ'),
    fileId: 'yoshiki1',
  },
  {
    term: '入院時併存症',
    reading: 'にゅういんじへいぞんしょう',
    category: '診療',
    definition: '入院した時点ですでにあった病態のうち、医療資源の投入に影響したもの。様式1に最大10件記録される。',
    sources: spec('79ページ'),
    fileId: 'yoshiki1',
  },
  {
    term: '入院後発症疾患',
    reading: 'にゅういんごはっしょうしっかん',
    category: '診療',
    definition: '入院した後に新たに起きた病態。様式1に最大10件記録される。',
    sources: spec('80ページ'),
    fileId: 'yoshiki1',
  },
  {
    term: '重症度、医療・看護必要度',
    reading: 'じゅうしょうど、いりょう・かんごひつようど',
    category: '診療',
    definition: '入院患者のモニタリングや処置（A項目）、患者の状況（B項目）などを日ごとに評価する指標。Hファイルに記録される。',
    sources: spec('9、149ページ'),
    fileId: 'h',
  },
  {
    term: '転棟',
    reading: 'てんとう',
    category: '診療',
    definition: '同じ病院の中で別の病棟に移ること。病棟グループが変わる転棟では、様式1が分かれる。',
    sources: spec('42ページ'),
    fileId: 'yoshiki1',
  },
]
