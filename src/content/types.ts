/** 出典の参照。page は PDF のページ番号（資料の通しページ） */
export type SourceRef = { id: SourceId; page?: string }

export type SourceId =
  | 'spec'
  | 'r8Revision'
  | 'dataKasan'
  | 'r6Results'
  | 'r6Summary'
  | 'pastResults'
  | 'codingText'
  | 'santeiTsuchi'
  | 'keisuKokuji'
  | 'sankaTsuchi'
  | 'costSuikeiH18'
  | 'tensuR8'
  | 'dpcdb'
  | 'ndb'
  | 'pdl'
  | 'rezeKiroku'
  | 'rezeKirokuDpc'
  | 'kisaiYoryo'
  | 'shinryohoshu'
  | 'chuikyoR8Genkyo'
  | 'chuikyoR8Hyoka'
  | 'kobetsuR8'
  | 'chuikyoR6Dpc'
  | 'bedTop'
  | 'bedManual'
  | 'bedYoshiki1'
  | 'bedYoshiki2'
  | 'bedOpen'
  | 'gairaiTop'
  | 'gairaiGuide'
  | 'kousouGuide'
  | 'kihonKokuji'
  | 'kihonTsuchi'
  | 'tokukeiTsuchi'
  | 'kantoJuri'
  | 'chuikyoR5Dpc'
  | 'icdAbc'
  | 'ndbGuide'
  | 'gmis'
  | 'iryouhoken01b'
  | 'ccpMatrix'
  | 'byoinjohoR8'

export type Source = {
  id: SourceId
  title: string
  /** 資料の版・日付・告示番号など */
  edition?: string
  url: string
  /** この資料をアプリのどこで使っているか */
  usedFor: string
  /** 発行元。省略時は厚生労働省 */
  publisher?: string
}

/** 本文ブロック。テキスト中の **太字** だけ解釈する */
export type Block =
  | { type: 'p'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] }
  | { type: 'table'; caption?: string; head: string[]; rows: string[][]; note?: string; align?: ('left' | 'center' | 'right')[] }
  | { type: 'note'; title?: string; text: string }
  | { type: 'formula'; text: string }
  | { type: 'code'; text: string; caption?: string }
  /** アプリ内の別ページへのリンク（to はハッシュのパス。例：/files/d） */
  | { type: 'link'; label: string; to: string }
  /** 図解。中身は components/figures にある。caption は図の下に出す説明 */
  | { type: 'figure'; id: FigureId; caption: string }
  /** 英語の略語の内訳。＋／−ボタンで開け閉めする（初期は閉じる） */
  | { type: 'english'; term: string; full: string; words: EnglishWord[]; note?: string }

/** 英単語1つ分。meaning は辞書的な意味、nuance はこの文脈での意味合い */
export type EnglishWord = { w: string; meaning: string; nuance?: string }

export type FigureId =
  | 'billingFlow'
  | 'dpcCode'
  | 'dpcTree'
  | 'fileMap'
  | 'hokatsu'
  | 'tensuParts'
  | 'stair'
  | 'hospitalTypes'
  | 'hospitalSystems'
  | 'keisuStack'
  | 'submitFlow'
  | 'receiptFile'
  | 'monthTimeline'
  | 'hitsuyodo'
  | 'bedFunctions'
  | 'ndbVenn'

export type PartId = 'foundation' | 'core' | 'ecosystem'

export type ChapterPart = {
  id: PartId
  label: string
  title: string
  lead: string
}

export type ChapterId =
  | 'basics'
  | 'overview'
  | 'coding'
  | 'hospitals'
  | 'flow'
  | 'keisu'
  | 'receipt'
  | 'shisetsu'
  | 'bed'
  | 'ndb'

export type Section = {
  heading: string
  blocks: Block[]
}

export type Article = {
  id: string
  title: string
  lead: string
  sections: Section[]
  sources: SourceRef[]
}

export type Chapter = Article & {
  id: ChapterId
  part: PartId
}

export type Column = {
  no?: number | string
  name: string
  format?: string
  meaning?: string
}

/** 項目一覧（仕様書から転記）と、コード一覧や統合前のファイルなど追加の表 */
export type ColumnSet = { columns: Column[]; extra: { title: string; rows: Column[] }[] }

export type DataFile = {
  id: string
  name: string
  /** タブやバッジで使う短い名前 */
  short: string
  /** 1行要約 */
  summary: string
  /** 作成する病院 */
  who: string
  filename?: string
  format?: string
  unitRow: string
  unitFile: string
  keys: string[]
  uses: string[]
  pitfalls: string[]
  columnsNote?: string
  sources: SourceRef[]
}

export type Term = {
  term: string
  reading: string
  category: '制度' | '病院' | 'コード' | 'データ' | '提出' | '診療'
  definition: string
  sources: SourceRef[]
  /** 関連する図鑑のファイル id */
  fileId?: string
}

export type Question = {
  id: string
  chapter: QuizChapterId
  question: string
  choices: string[]
  answer: number
  explanation: string
  sources: SourceRef[]
}

export type QuizChapterId = ChapterId | 'files'
