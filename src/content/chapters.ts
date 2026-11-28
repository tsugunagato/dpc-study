import type { Chapter } from './types'
import { overviewChapter } from './chapters/overview'
import { hospitalsChapter } from './chapters/hospitals'
import { keisuChapter } from './chapters/keisu'
import { flowChapter } from './chapters/flow'
import { receiptChapter } from './chapters/receipt'
import { shisetsuChapter } from './chapters/shisetsu'
import { bedChapter } from './chapters/bed'
import { ndbChapter } from './chapters/ndb'

/**
 * 「学ぶ」タブの章。章ごとの原稿は chapters/ 以下にある。
 * 医療・制度の用語は厚生労働省の資料の表記をそのまま使い、説明文は作成者の言葉で書く。
 */
export const chapters: Chapter[] = [overviewChapter, hospitalsChapter, keisuChapter, flowChapter, receiptChapter, shisetsuChapter, bedChapter, ndbChapter]

export function getChapter(id: string) {
  return chapters.find((c) => c.id === id)
}
