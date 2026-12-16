import { useCallback } from 'react'
import { useStoredState } from './storage'
import type { DrillItem } from '@/content/practiceTypes'

export type Confidence = 'again' | 'hard' | 'good'

export type SrsRecord = {
  box: number
  dueAt: number
  lastAt: number
  lastGrade: Confidence
  lapses: number
}

export type SrsState = Record<string, SrsRecord>

const DAY_MS = 24 * 60 * 60 * 1000
const INTERVAL_DAYS = [0, 1, 3, 7, 14, 30] as const

function isConfidence(v: unknown): v is Confidence {
  return v === 'again' || v === 'hard' || v === 'good'
}

function parseSrsState(raw: unknown): SrsState {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return {}
  const out: SrsState = {}
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v !== 'object' || v === null || Array.isArray(v)) continue
    const r = v as Partial<SrsRecord>
    if (
      typeof r.box === 'number' &&
      typeof r.dueAt === 'number' &&
      typeof r.lastAt === 'number' &&
      isConfidence(r.lastGrade) &&
      typeof r.lapses === 'number'
    ) {
      out[k] = {
        box: Math.max(0, Math.min(INTERVAL_DAYS.length - 1, Math.floor(r.box))),
        dueAt: r.dueAt,
        lastAt: r.lastAt,
        lastGrade: r.lastGrade,
        lapses: Math.max(0, Math.floor(r.lapses)),
      }
    }
  }
  return out
}

export function nextSrsRecord(prev: SrsRecord | undefined, grade: Confidence, now = Date.now()): SrsRecord {
  const prevBox = prev?.box ?? 0
  const lapses = prev?.lapses ?? 0
  if (grade === 'again') {
    return { box: 0, dueAt: now, lastAt: now, lastGrade: 'again', lapses: lapses + 1 }
  }
  if (grade === 'hard') {
    const box = Math.max(1, prevBox)
    return { box, dueAt: now + DAY_MS, lastAt: now, lastGrade: 'hard', lapses }
  }
  const box = Math.min(INTERVAL_DAYS.length - 1, prevBox + 1)
  return { box, dueAt: now + INTERVAL_DAYS[box] * DAY_MS, lastAt: now, lastGrade: 'good', lapses }
}

export function nextIntervalLabel(prev: SrsRecord | undefined, grade: Confidence): string {
  if (grade === 'again') return 'すぐ復習'
  if (grade === 'hard') return '1日後'
  const nextBox = Math.min(INTERVAL_DAYS.length - 1, (prev?.box ?? 0) + 1)
  return `${INTERVAL_DAYS[nextBox]}日後`
}

function interleaveByChapter(items: readonly DrillItem[]): DrillItem[] {
  const out: DrillItem[] = []
  const pool = [...items]
  while (pool.length > 0) {
    const lastChapter = out[out.length - 1]?.chapter
    const pickIdx = pool.findIndex((d) => d.chapter !== lastChapter)
    out.push(pool.splice(pickIdx === -1 ? 0 : pickIdx, 1)[0])
  }
  return out
}

export function selectDueDrillIds(items: readonly DrillItem[], state: SrsState, now = Date.now()): string[] {
  const due = items.filter((d) => {
    const rec = state[d.id]
    return rec != null && rec.dueAt <= now
  })
  due.sort((a, b) => {
    const ra = state[a.id]
    const rb = state[b.id]
    const aLapsed = ra.lastGrade === 'again' ? 0 : 1
    const bLapsed = rb.lastGrade === 'again' ? 0 : 1
    if (aLapsed !== bLapsed) return aLapsed - bLapsed
    return ra.dueAt - rb.dueAt
  })
  return interleaveByChapter(due).map((d) => d.id)
}

export function selectTrackBatch(
  items: readonly DrillItem[],
  state: SrsState,
  limit = 6,
  now = Date.now(),
): { batch: DrillItem[]; totalInPool: number; unmasteredCount: number } {
  const fresh: DrillItem[] = []
  const due: DrillItem[] = []
  const later: DrillItem[] = []
  for (const d of items) {
    const rec = state[d.id]
    if (!rec) fresh.push(d)
    else if (rec.lastGrade === 'again' || rec.dueAt <= now) due.push(d)
    else later.push(d)
  }
  due.sort((a, b) => (state[a.id]?.dueAt ?? 0) - (state[b.id]?.dueAt ?? 0))
  later.sort((a, b) => (state[a.id]?.lastAt ?? 0) - (state[b.id]?.lastAt ?? 0))
  const ordered = [...interleaveByChapter(fresh), ...interleaveByChapter(due), ...interleaveByChapter(later)]
  return {
    batch: ordered.slice(0, limit),
    totalInPool: items.length,
    unmasteredCount: fresh.length + due.length,
  }
}

export function usePracticeProgress() {
  const [state, setState] = useStoredState<SrsState>('practice-srs', {}, parseSrsState)

  const recordGrade = useCallback(
    (id: string, grade: Confidence) => {
      setState((prev) => ({ ...prev, [id]: nextSrsRecord(prev[id], grade) }))
    },
    [setState],
  )

  const reset = useCallback(
    (ids?: readonly string[]) => {
      setState((prev) => {
        if (!ids) return {}
        const next = { ...prev }
        for (const id of ids) delete next[id]
        return next
      })
    },
    [setState],
  )

  const masteredCount = useCallback(
    (ids: readonly string[]) => ids.filter((id) => (state[id]?.box ?? 0) >= 1 && state[id]?.lastGrade !== 'again').length,
    [state],
  )

  const attemptedCount = useCallback((ids: readonly string[]) => ids.filter((id) => state[id] != null).length, [state])

  const strugglingIds = useCallback(
    (ids: readonly string[]) => ids.filter((id) => state[id]?.lastGrade === 'again'),
    [state],
  )

  return { state, recordGrade, reset, masteredCount, attemptedCount, strugglingIds }
}
