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

/** 転生したかどうか。転生すると経験値は 0 に戻り、称号が転生後のものに変わる */
export function useDopaReborn() {
  return useStoredState<boolean>('dopa-reborn', false)
}

/**
 * 各レベルに必要な累計経験値。転生の前も後も同じ表を使う。
 * Lv.13 までは、ボーナスなしで1章 260〜500XP（全8章で約3,300XP）を前提に、どの章も順に読めばレベルが1〜2つ上がるように決めた。
 * Lv.14 からは間隔を少しずつ広げ、Lv.30 で約1万9千XP。章や図鑑の記事を何度も読み返して届く
 */
const thresholds = [
  0, 100, 250, 550, 800, 1200, 1600, 2050, 2450, 2950, 3250, 3800, 4500, 5200, 5900,
  6650, 7400, 8200, 9000, 9800, 10650, 11500, 12400, 13300, 14200, 15150, 16100, 17100, 18100, 19100,
]

/** 称号。添字がレベル - 1。転生前は学びの道のり、転生後は神話の雰囲気にする */
const titles = {
  first: [
    '見習い読者', 'かけだし読者', 'ページめくり', '読書家', '用語ハンター',
    '制度ウォッチャー', '資料読み', 'コード解読者', 'データ通', 'DPC通',
    'DPC博士', '生き字引', 'カルテの主', '告示読み', '点数表マスター',
    '係数ソムリエ', '様式1職人', 'レセプト探偵', 'コーディング名人', '分類の番人',
    'データの錬金術師', '病院経営の参謀', '制度の語り部', 'DPCの達人', '病院データの賢者',
    '生ける告示', 'カルテの守護者', '医療データの覇者', '叡智の頂', '伝説の読者',
  ],
  reborn: [
    '転生者', '目覚めし者', '二周目の旅人', '記憶の継承者', '輪廻の書生',
    '星読み', '古文書の解読者', '時を越える読者', '蒼き探究者', '白銀の栞',
    '黄金の書架', '星霜の語り部', '千頁を知る者', '深淵の読み手', '天啓の解読者',
    '紅蓮の求道者', '蒼穹の記録者', '無限書庫の司書', '時空の編纂者', '神託の読み手',
    '森羅万象を知る者', '全知の観測者', '星の記憶', '創世の書', '万象の賢者',
    '叡智の化身', '天上の読者', '永劫の語り部', '世界を読む者', '読書神',
  ],
}

export const MAX_LEVEL = thresholds.length

export function levelOf(xp: number, reborn: boolean) {
  let i = 0
  while (i + 1 < thresholds.length && xp >= thresholds[i + 1]) i++
  const next = thresholds[i + 1]
  const max = next == null
  return {
    level: i + 1,
    title: titles[reborn ? 'reborn' : 'first'][i],
    progress: max ? 1 : (xp - thresholds[i]) / (next - thresholds[i]),
    /** 次のレベルまでに要る経験値。最大なら 0 */
    toNext: max ? 0 : next - xp,
    max,
    /** 転生前に最大になったら転生できる。転生後に最大になったら、そこが到達点 */
    canRebirth: max && !reborn,
    goal: max && reborn,
  }
}

/** 称号の一覧（転生前・後）と、そのレベルに要る累計経験値。転生のページで使う */
export const titleTable = (reborn: boolean) =>
  titles[reborn ? 'reborn' : 'first'].map((title, i) => ({ level: i + 1, title, min: thresholds[i] }))

/** 読み終えた要素1つで得る経験値。10文字で1XP */
export const xpFor = (chars: number) => Math.max(1, Math.ceil(chars / 10))

/** 段落がボーナスになる確率と倍率 */
export const BONUS_RATE = 0.1
export const BONUS_TIMES = 3
