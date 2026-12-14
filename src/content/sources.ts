import type { Source, SourceId } from './types'

/** 確認日。資料を見直したら更新する */
export const CHECKED_AT = '2026年12月13日'

export const sources: Source[] = [
  {
    id: 'spec',
    title: '2026年度 DPCの評価・検証等に係る調査（退院患者調査）実施説明資料',
    edition: '2026年7月17日版',
    url: 'https://www.mhlw.go.jp/content/12400000/001738680.pdf',
    usedFor: 'データファイル図鑑、データ提出の流れ、用語集',
  },
  {
    id: 'r8Revision',
    title: '令和８年度診療報酬改定について',
    url: 'https://www.mhlw.go.jp/stf/newpage_67729.html',
    usedFor: '実施説明資料・告示・通知・電子点数表の掲載ページ',
  },
  {
    id: 'dataKasan',
    title: '令和８年度データ提出加算（A245）に係る説明会の開催について',
    url: 'https://www.mhlw.go.jp/stf/newpage_72638.html',
    usedFor: 'データ提出加算の説明会資料',
  },
  {
    id: 'r6Results',
    title: '令和６年度DPCの評価・検証等に係る調査「退院患者調査」の結果報告について',
    url: 'https://www.mhlw.go.jp/stf/shingi2/newpage_00203.html',
    usedFor: '公開集計（データを見る）',
  },
  {
    id: 'r6Summary',
    title: '令和６年度退院患者調査報告サマライズペーパー',
    url: 'https://www.mhlw.go.jp/content/12404000/001682709.pdf',
    usedFor: '病院の種類（施設数、病床規模別の内訳）',
  },
  {
    id: 'pastResults',
    title: '中央社会保険医療協議会 診療報酬調査専門組織（ＤＰＣ評価分科会）',
    url: 'https://www.mhlw.go.jp/stf/shingi/shingi-chuo_128164.html',
    usedFor: '過去年度の退院患者調査の結果報告',
  },
  {
    id: 'codingText',
    title: 'DPC／PDPS 傷病名コーディングテキスト 改定版（第７版）',
    edition: '令和８年６月 厚生労働省保険局医療課',
    url: 'https://www.mhlw.go.jp/content/12400000/001684575.pdf',
    usedFor: 'DPCの基本構造（14桁・3層構造・MDC）',
  },
  {
    id: 'santeiTsuchi',
    title:
      '厚生労働大臣が指定する病院の病棟における療養に要する費用の額の算定方法の一部改正等に伴う実施上の留意事項について（通知）',
    edition: '令和８年３月18日 保医発0318第４号',
    url: 'https://www.mhlw.go.jp/content/12400000/001676573.pdf',
    usedFor: '入院期間Ⅰ・Ⅱ・Ⅲ、医療機関別係数、再入院の扱い',
  },
  {
    id: 'keisuKokuji',
    title:
      '厚生労働大臣が指定する病院の病棟並びに厚生労働大臣が定める病院、基礎係数、機能評価係数Ⅰ、機能評価係数Ⅱ、救急補正係数及び激変緩和係数の一部を改正する件',
    edition: '令和８年厚生労働省告示第99号',
    url: 'https://www.mhlw.go.jp/content/12400000/001675969.pdf',
    usedFor: '医療機関別係数の内訳と病院ごとの係数',
  },
  {
    id: 'sankaTsuchi',
    title: 'DPC制度への参加等の手続きについて（通知）',
    edition: '令和８年３月27日 保医発0327第１号',
    url: 'https://www.mhlw.go.jp/content/12400000/001681163.pdf',
    usedFor: 'DPC対象病院の基準',
  },
  {
    id: 'costSuikeiH18',
    title: '診断群分類を活用した医療サービスのコスト推計に関する研究',
    edition: '平成18年度 厚生労働科学研究費補助金 総括・分担研究報告書（研究代表者 松田晋哉）',
    url: 'https://mhlw-grants.niph.go.jp/project/12183',
    usedFor: '昔の様式2（病院の種類）',
    publisher: '厚生労働科学研究成果データベース',
  },
  {
    id: 'tensuR8',
    title: '診断群分類（DPC）電子点数表',
    edition: '令和８年度版（令和８年11月13日更新の正式版）',
    url: 'https://www.mhlw.go.jp/stf/newpage_67729.html',
    usedFor: 'DPCコード解読ツール',
  },
  {
    id: 'dpcdb',
    title: '匿名診療等関連情報の提供に関するホームページ',
    url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/iryouhoken/dpc/index.html',
    usedFor: 'DPCデータの第三者提供',
  },
  {
    id: 'ndb',
    title: '【NDB】匿名医療保険等関連情報データベースの利用に関するホームページ',
    url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/iryouhoken/reseputo/index.html',
    usedFor: 'NDBとの関係',
  },
  {
    id: 'pdl',
    title: '利用規約・リンク・著作権等',
    url: 'https://www.mhlw.go.jp/chosakuken/index.html',
    usedFor: '公共データ利用規約（第1.0版）に基づく出典表記',
  },
  {
    id: 'rezeKiroku',
    title: 'オンライン又は光ディスク等による請求に係る記録条件仕様（医科用）',
    edition: '令和８年８月版（令和８年10月１日更新）　診療報酬情報提供サービス',
    url: 'https://shinryohoshu.mhlw.go.jp/shinryohoshu/file/spec/R08bt1_1_kiroku.pdf',
    usedFor: 'レセプトと集計単位（電子レセプトのレコード構成・コード桁数・診療識別）',
  },
  {
    id: 'rezeKirokuDpc',
    title: 'オンライン又は光ディスク等による請求に係る記録条件仕様（ＤＰＣ用）',
    edition: '令和８年８月版　診療報酬情報提供サービス',
    url: 'https://shinryohoshu.mhlw.go.jp/shinryohoshu/file/spec/R08bt1_2_kiroku_dpc.pdf',
    usedFor: 'レセプトと集計単位（DPCレセプトのレコード）',
  },
  {
    id: 'kisaiYoryo',
    title: '診療報酬請求書等の記載要領等について（別紙１ 診療報酬請求書等の記載要領）',
    url: 'https://www.mhlw.go.jp/content/12404000/001293320.pdf',
    usedFor: 'レセプトと集計単位（明細書の単位、入院と入院外の区別）',
  },
  {
    id: 'shinryohoshu',
    title: '診療報酬情報提供サービス（レセ電システムに関する情報・基本マスター）',
    url: 'https://shinryohoshu.mhlw.go.jp/shinryohoshu/receMenu/doReceInfo',
    usedFor: '記録条件仕様と基本マスターの掲載ページ',
  },
  {
    id: 'chuikyoR8Genkyo',
    title: '令和８年度改定を踏まえたDPC/PDPSの現況（中央社会保険医療協議会 総会 総－７参考１）',
    edition: '令和８年４月８日',
    url: 'https://www.mhlw.go.jp/content/10808000/001687587.pdf',
    usedFor: '医療機関別係数のしくみ（病院群ごとの基礎係数・施設数、激変緩和係数）',
  },
  {
    id: 'chuikyoR8Hyoka',
    title: '機能評価係数Ⅱ等の評価内容（中央社会保険医療協議会 総会 総－７参考３）',
    edition: '令和８年４月８日',
    url: 'https://www.mhlw.go.jp/content/10808000/001687589.pdf',
    usedFor: '医療機関別係数のしくみ（機能評価係数Ⅱの各指数、救急補正係数、病院情報の公表）',
  },
  {
    id: 'kobetsuR8',
    title: '個別改定項目について（中央社会保険医療協議会 総会 総－１）',
    edition: '令和８年２月13日',
    url: 'https://www.mhlw.go.jp/content/10808000/001655176.pdf',
    usedFor: '医療機関別係数のしくみ（DPC標準病院群１の要件、評価方法）',
  },
  {
    id: 'chuikyoR6Dpc',
    title: '中央社会保険医療協議会 総会 総－７－２（令和６年度改定のDPC/PDPS）',
    edition: '令和６年４月10日',
    url: 'https://www.mhlw.go.jp/content/12404000/001242939.pdf',
    usedFor: '医療機関別係数のしくみ（機能評価係数Ⅱの4係数への整理、救急補正係数の独立）',
  },
  {
    id: 'bedTop',
    title: '病床機能報告',
    url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000055891.html',
    usedFor: '病床機能報告と外来機能報告（制度の入口と年度別の公表ページ）',
  },
  {
    id: 'bedManual',
    title: '令和８年度 医療機関機能・病床機能報告 報告マニュアル',
    edition: '第1.1版（令和８年10月）',
    url: 'https://www.mhlw.go.jp/content/001759100.pdf',
    usedFor: '病床機能報告と外来機能報告（根拠法、対象、報告単位、報告様式、病棟コード）',
  },
  {
    id: 'bedYoshiki1',
    title: '令和８年度 医療機関機能・病床機能報告 報告様式１ 確認・記入要領（病院用）',
    edition: '第1.1版',
    url: 'https://www.mhlw.go.jp/content/001759103.pdf',
    usedFor: '病床機能報告と外来機能報告（4つの病床機能の定義、施設票の項目）',
  },
  {
    id: 'bedYoshiki2',
    title: '令和８年度 医療機関機能・病床機能報告 報告様式２ 確認・記入要領（病院・有床診療所共通）',
    url: 'https://www.mhlw.go.jp/content/001759250.pdf',
    usedFor: '病床機能報告と外来機能報告（NDBからのプレプリント、集計に使うレセプト）',
  },
  {
    id: 'bedOpen',
    title: '令和７年度病床機能報告 公表データ',
    url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/open_data_00020.html',
    usedFor: '病床機能報告と外来機能報告（公表データ）',
  },
  {
    id: 'gairaiTop',
    title: '外来機能報告',
    url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000095525_00013.html',
    usedFor: '病床機能報告と外来機能報告（外来機能報告の入口・公表データ）',
  },
  {
    id: 'gairaiGuide',
    title: '外来機能報告等に関するガイドライン',
    edition: '最終改正 令和８年９月30日',
    url: 'https://www.mhlw.go.jp/content/001754382.pdf',
    usedFor: '病床機能報告と外来機能報告（紹介受診重点外来・紹介受診重点医療機関）',
  },
  {
    id: 'kousouGuide',
    title: '地域医療構想策定ガイドライン',
    url: 'https://www.mhlw.go.jp/content/10800000/001718620.pdf',
    usedFor: '病床機能報告と外来機能報告（2040年に向けた地域医療構想、医療機関機能）',
  },
  {
    id: 'kihonKokuji',
    title: '基本診療料の施設基準等の一部を改正する件',
    edition: '令和８年厚生労働省告示第70号',
    url: 'https://www.mhlw.go.jp/content/12400000/001675854.pdf',
    usedFor: '施設基準と重症度、医療・看護必要度（届出の通則、入院基本料の施設基準）',
  },
  {
    id: 'kihonTsuchi',
    title: '基本診療料の施設基準等及びその届出に関する手続きの取扱いについて',
    edition: '令和８年３月５日 保医発0305第７号',
    url: 'https://www.mhlw.go.jp/content/12400000/001757361.pdf',
    usedFor: '施設基準と重症度、医療・看護必要度（届出の流れ、算定開始月、評価票、基準値）',
  },
  {
    id: 'tokukeiTsuchi',
    title: '特掲診療料の施設基準等及びその届出に関する手続きの取扱いについて',
    edition: '令和８年３月５日 保医発0305第８号',
    url: 'https://www.mhlw.go.jp/content/12400000/001757367.pdf',
    usedFor: '施設基準と重症度、医療・看護必要度（特掲診療料の届出）',
  },
  {
    id: 'kantoJuri',
    title: '保険医療機関・保険薬局の施設基準の届出受理状況及び保険外併用療養費医療機関一覧',
    edition: '関東信越厚生局',
    url: 'https://kouseikyoku.mhlw.go.jp/kantoshinetsu/chousa/kijyun.html',
    usedFor: '施設基準と重症度、医療・看護必要度（届出受理状況の公開データ）',
  },
  {
    id: 'chuikyoR5Dpc',
    title: '入院（その５）DPC/PDPSについて（中央社会保険医療協議会 総会 総－２）',
    edition: '令和５年11月24日',
    url: 'https://www.mhlw.go.jp/content/12404000/001171199.pdf',
    usedFor: '英語の意味（DPCとDPC/PDPSの違い）',
  },
  {
    id: 'icdAbc',
    title: 'ICDのABC（令和７年度版）',
    edition: '厚生労働省政策統括官（統計・情報システム管理、労使関係担当）',
    url: 'https://www.mhlw.go.jp/toukei/sippei/dl/icdabc_r07.pdf',
    usedFor: '英語の意味（ICDの正式名称と目的、ICD-10の章立て）',
  },
  {
    id: 'ndbGuide',
    title: '匿名医療保険等関連情報データベース（NDB）の利用に関するガイドライン',
    edition: '第３.１版',
    url: 'https://www.mhlw.go.jp/content/12400000/001480184.pdf',
    usedFor: '英語の意味（NDBとHICの英語名）',
  },
  {
    id: 'gmis',
    title: '医療機関等情報支援システム（G-MIS）：Gathering Medical Information System',
    url: 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000121431_00130.html',
    usedFor: '英語の意味（G-MISの英語名）',
  },
  {
    id: 'iryouhoken01b',
    title: '医療保険制度の概要（診療報酬制度について・保険診療の概念図）',
    url: 'https://www.mhlw.go.jp/bunya/iryouhoken/iryouhoken01/dl/01b.pdf',
    usedFor: '医療費と病院のきほん（1点＝10円、窓口負担・審査支払機関・医療保険者の流れ、出来高払い制）',
  },
  {
    id: 'ccpMatrix',
    title: 'CCP Matrixについて（中央社会保険医療協議会 診療報酬調査専門組織・DPC評価分科会 提出資料）',
    url: 'https://www.mhlw.go.jp/stf/shingi/2r98520000030h55-att/2r98520000030ha6.pdf',
    usedFor: '14桁のDPCコードと傷病名（樹形図の分岐構造とCCPマトリックスの考え方）',
  },
  {
    id: 'byoinjohoR8',
    title: '令和８年度 病院情報の公表の集計条件等について',
    edition: '令和８年８月版',
    url: 'https://www01.prrism.com/dpc/2026/byoinjoho/08shukeijoken.pdf',
    usedFor: '医療機関別係数の詳細（病院指標7項目と医療の質指標9項目、集計条件）',
    publisher: '厚生労働省 DPC調査事務局',
  },
]

const byId = new Map(sources.map((s) => [s.id, s]))

export function getSource(id: SourceId): Source {
  const s = byId.get(id)
  if (!s) throw new Error(`unknown source: ${id}`)
  return s
}
