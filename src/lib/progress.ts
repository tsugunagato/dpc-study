import { useStoredState } from './storage'

function parseStringArray(raw: unknown): string[] {
  return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string') : []
}

export function useKnownTerms() {
  const [known, setKnown] = useStoredState<string[]>('cards-known', [], parseStringArray)
  const toggle = (term: string) =>
    setKnown((prev) => (prev.includes(term) ? prev.filter((t) => t !== term) : [...prev, term]))
  const clear = () => setKnown([])
  return { known, toggle, clear }
}
