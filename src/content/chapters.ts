import type { Chapter, ChapterPart, PartId } from './types'
import { basicsChapter } from './chapters/basics'
import { overviewChapter } from './chapters/overview'
import { codingChapter } from './chapters/coding'
import { hospitalsChapter } from './chapters/hospitals'
import { flowChapter } from './chapters/flow'
import { keisuChapter } from './chapters/keisu'
import { receiptChapter } from './chapters/receipt'
import { shisetsuChapter } from './chapters/shisetsu'
import { bedChapter } from './chapters/bed'
import { ndbChapter } from './chapters/ndb'

export const chapterParts: readonly ChapterPart[] = [
  {
    id: 'foundation',
    label: '第Ⅰ部',
    title: '医療費と病院のきほん',
    lead: 'DPCに入る前に、1点＝10円の計算やレセプト請求の流れ、病床・病棟・入院料の土台を押さえます。',
  },
  {
    id: 'core',
    label: '第Ⅱ部',
    title: 'DPC制度とDPCデータ',
    lead: '1日定額の計算ルール（DPC/PDPS）、14桁コードと傷病名、8種類の提出ファイル、集計単位の違いを順に学びます。',
  },
  {
    id: 'ecosystem',
    label: '第Ⅲ部',
    title: '制度の深掘りと周辺の病院データ',
    lead: '医療機関別係数の内訳や病院情報の公表、電子レセプト、施設基準と看護必要度、病床機能報告、NDBまで広げます。',
  },
]

export const chapters: Chapter[] = [
  basicsChapter,
  overviewChapter,
  codingChapter,
  hospitalsChapter,
  flowChapter,
  keisuChapter,
  receiptChapter,
  shisetsuChapter,
  bedChapter,
  ndbChapter,
]

export function getChapter(id: string) {
  return chapters.find((c) => c.id === id)
}

export function getChapterPart(id: PartId) {
  return chapterParts.find((p) => p.id === id)
}
