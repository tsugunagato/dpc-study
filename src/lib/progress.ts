import { useStoredState } from './storage'
import { questions } from '@/content/quiz'
import type { QuizChapterId } from '@/content/types'

type QuizRecord = { correct: boolean; at: number }
type QuizState = Record<string, QuizRecord>

function parseQuizState(raw: unknown): QuizState {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return {}
  const out: QuizState = {}
  for (const [k, v] of Object.entries(raw)) {
    if (typeof v === 'object' && v !== null && typeof (v as QuizRecord).correct === 'boolean' && typeof (v as QuizRecord).at === 'number') {
      out[k] = { correct: (v as QuizRecord).correct, at: (v as QuizRecord).at }
    }
  }
  return out
}

function parseStringArray(raw: unknown): string[] {
  return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string') : []
}

export function useQuizProgress() {
  const [state, setState] = useStoredState<QuizState>('quiz', {}, parseQuizState)
  const record = (id: string, correct: boolean) =>
    setState((prev) => ({ ...prev, [id]: { correct, at: Date.now() } }))
  const correctCount = (chapter: QuizChapterId) =>
    questions.filter((q) => q.chapter === chapter && state[q.id]?.correct).length
  const answeredCount = (chapter: QuizChapterId) =>
    questions.filter((q) => q.chapter === chapter && state[q.id]).length
  const reset = (chapter?: QuizChapterId) =>
    setState((prev) => {
      if (!chapter) return {}
      const next = { ...prev }
      for (const q of questions) if (q.chapter === chapter) delete next[q.id]
      return next
    })
  return { state, record, correctCount, answeredCount, reset }
}

export function useKnownTerms() {
  const [known, setKnown] = useStoredState<string[]>('cards-known', [], parseStringArray)
  const toggle = (term: string) =>
    setKnown((prev) => (prev.includes(term) ? prev.filter((t) => t !== term) : [...prev, term]))
  const clear = () => setKnown([])
  return { known, toggle, clear }
}
