import { useStoredState } from './storage'
import { questions } from '@/content/quiz'
import type { QuizChapterId } from '@/content/types'

type QuizRecord = { correct: boolean; at: number }
type QuizState = Record<string, QuizRecord>

/** クイズの最新の回答結果（問題 id ごと）を localStorage に保存する */
export function useQuizProgress() {
  const [state, setState] = useStoredState<QuizState>('quiz', {})
  const record = (id: string, correct: boolean) =>
    setState((prev) => ({ ...prev, [id]: { correct, at: Date.now() } }))
  const correctCount = (chapter: string) =>
    questions.filter((q) => q.chapter === chapter && state[q.id]?.correct).length
  const answeredCount = (chapter: string) =>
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

/** 単語カードで「覚えた」にした用語 */
export function useKnownTerms() {
  const [known, setKnown] = useStoredState<string[]>('cards-known', [])
  const toggle = (term: string) =>
    setKnown((prev) => (prev.includes(term) ? prev.filter((t) => t !== term) : [...prev, term]))
  const clear = () => setKnown([])
  return { known, toggle, clear }
}
