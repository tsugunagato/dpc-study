import type { DrillItem, PracticeTrackId, PracticeTrackMeta } from './practiceTypes'
import type { QuizChapterId } from './types'
import { revenueDrills } from './practice/revenue'
import { dataDrills } from './practice/data'
import { managementDrills } from './practice/management'

export const practiceTracks: readonly PracticeTrackMeta[] = [
  {
    id: 'revenue',
    title: '収益・制度のしくみ',
    subtitle: '第1〜4章',
    description: '包括と出来高の境目、入院期間Ⅰ〜Ⅲ、14桁コード、病院区分の見分け方を症例から身につけます。',
  },
  {
    id: 'data',
    title: 'DPCデータ設計・落とし穴',
    subtitle: '第5・7・10章・図鑑',
    description: '様式1・EF・D・Hの使い分けや結合キーを選び、転棟・月またぎなどの集計バグを見抜きます。',
  },
  {
    id: 'management',
    title: '係数・施設基準・病院経営',
    subtitle: '第6・8・9章',
    description: '医療機関別係数、「重症度、医療・看護必要度」、病床機能報告など経営に直結する指標を整理します。',
  },
]

export const practiceChapters: readonly { id: QuizChapterId; title: string; learnPath: string }[] = [
  { id: 'basics', title: '第1章 医療費と病院のきほん', learnPath: '/learn/basics' },
  { id: 'overview', title: '第2章 DPC/PDPSの計算のしくみ', learnPath: '/learn/overview' },
  { id: 'coding', title: '第3章 14桁のDPCコードと傷病名', learnPath: '/learn/coding' },
  { id: 'hospitals', title: '第4章 DPCデータと提出する病院', learnPath: '/learn/hospitals' },
  { id: 'flow', title: '第5章 院内のデータ作成・集計単位・提出の流れ', learnPath: '/learn/flow' },
  { id: 'keisu', title: '第6章 医療機関別係数の詳細', learnPath: '/learn/keisu' },
  { id: 'receipt', title: '第7章 電子レセプトの構造', learnPath: '/learn/receipt' },
  { id: 'shisetsu', title: '第8章 施設基準と重症度、医療・看護必要度', learnPath: '/learn/shisetsu' },
  { id: 'bed', title: '第9章 病床機能報告と外来機能報告', learnPath: '/learn/bed' },
  { id: 'ndb', title: '第10章 NDBと公的データベース', learnPath: '/learn/ndb' },
  { id: 'files', title: '付録：データファイル図鑑', learnPath: '/files' },
]

export const drills: readonly DrillItem[] = [...revenueDrills, ...dataDrills, ...managementDrills]

export function drillsByTrack(track: PracticeTrackId): DrillItem[] {
  return drills.filter((d) => d.track === track)
}

export function drillsByChapter(chapter: QuizChapterId): DrillItem[] {
  return drills.filter((d) => d.chapter === chapter)
}

export function findDrill(id: string): DrillItem | undefined {
  return drills.find((d) => d.id === id)
}
