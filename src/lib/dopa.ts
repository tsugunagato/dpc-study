import { getChapter } from '@/content/chapters'
import { getDataFile } from '@/content/files'
import { useStoredState } from './storage'

/** ドパガキモードを効かせるページ。章の本文と、図鑑のファイルの記事だけ */
export function isDopaPage(path: string) {
  const [, top, sub] = path.split('/')
  if (!sub) return false
  if (top === 'learn') return getChapter(sub) != null
  if (top === 'files') return getDataFile(sub) != null
  return false
}

/** ドパガキモード。本文を読み進めるほど経験値がたまり、読むこと自体が楽しくなるようにする */
export function useDopa() {
  const [on, setOn] = useStoredState<boolean>('dopa', false)
  return { on, toggle: () => setOn((v) => !v) }
}

/** これまでに得た経験値。レベルはここから求める */
export function useDopaXp() {
  return useStoredState<number>('dopa-xp', 0)
}

/** 章ごとに集めた太字の用語。キーは章の id */
export function useDopaTerms() {
  return useStoredState<Record<string, string[]>>('dopa-terms', {})
}

/**
 * ボーナスなしで1章 260〜500XP（全8章で約3,300XP）。どの章も、順に読めばレベルが1〜2つ上がる。
 * ボーナスで2割ほど増えても1〜2つになるよう、全章の累計から決めた
 */
export const levels = [
  { min: 0, title: '見習い読者' },
  { min: 100, title: 'かけだし読者' },
  { min: 250, title: 'ページめくり' },
  { min: 550, title: '読書家' },
  { min: 800, title: '用語ハンター' },
  { min: 1200, title: '制度ウォッチャー' },
  { min: 1600, title: '資料読み' },
  { min: 2050, title: 'コード解読者' },
  { min: 2450, title: 'データ通' },
  { min: 2950, title: 'DPC通' },
  { min: 3250, title: 'DPC博士' },
  { min: 3800, title: '生き字引' },
  { min: 4500, title: 'カルテの主' },
  { min: 6000, title: '伝説の読者' },
] as const

export function levelOf(xp: number) {
  let i = 0
  while (i + 1 < levels.length && xp >= levels[i + 1].min) i++
  const next = levels[i + 1]?.min
  const progress = next == null ? 1 : (xp - levels[i].min) / (next - levels[i].min)
  return { index: i, title: levels[i].title, progress }
}

/** 読み終えた要素1つで得る経験値。10文字で1XP */
export const xpFor = (chars: number) => Math.max(1, Math.ceil(chars / 10))

/** 段落がボーナスになる確率と倍率 */
export const BONUS_RATE = 0.1
export const BONUS_TIMES = 3
