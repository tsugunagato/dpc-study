import type { QuizChapterId, SourceRef } from './types'

export type PracticeTrackId = 'revenue' | 'data' | 'management'

export type PracticeTrackMeta = {
  id: PracticeTrackId
  title: string
  subtitle: string
  description: string
}

type DrillBase = {
  id: string
  chapter: QuizChapterId
  track: PracticeTrackId
  reviewPath?: string
  reviewLabel?: string
  sources: SourceRef[]
}

export type ClassifyBucket = {
  id: string
  label: string
  hint?: string
}

export type ClassifyDrill = DrillBase & {
  kind: 'classify'
  scenario: string
  prompt: string
  buckets: readonly ClassifyBucket[]
  answerId: string
  feedbackByBucket: Record<string, string>
}

export type BugSegment = {
  id: string
  label: string
  code?: string
  isBug: boolean
  feedback: string
}

export type BugDrill = DrillBase & {
  kind: 'bug'
  requirement: string
  prompt: string
  segments: readonly BugSegment[]
  fix: string
}

export type DesignOption = {
  id: string
  label: string
  detail?: string
}

export type DesignDrill = DrillBase & {
  kind: 'design'
  requirement: string
  prompt: string
  options: readonly DesignOption[]
  requiredIds: readonly string[]
  explanation: string
}

export type RecallDrill = DrillBase & {
  kind: 'recall'
  tag: '対比' | '因果' | '境界条件' | '実務'
  question: string
  keyPoints: readonly string[]
  answer: string
  pitfall?: string
}

export type DrillItem = ClassifyDrill | BugDrill | DesignDrill | RecallDrill

export function drillKindLabel(kind: DrillItem['kind']): string {
  switch (kind) {
    case 'classify':
      return '仕分け・判定'
    case 'bug':
      return 'バグ探し'
    case 'design':
      return 'データ設計'
    case 'recall':
      return '想起トレーニング'
  }
}

export function drillHeadline(d: DrillItem): string {
  switch (d.kind) {
    case 'classify':
      return d.scenario
    case 'bug':
    case 'design':
      return d.requirement
    case 'recall':
      return d.question
  }
}
