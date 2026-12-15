import { useEffect } from 'react'
import type { ChapterAnchor, Note } from '@/lib/notes'
import { ANCHOR_ATTR, parseAnchorAttr } from './NoteCapture'
import { findQuote } from './textRange'

const NAME = 'dpc-note'

export function useNoteHighlights(notes: (Note & { anchor: ChapterAnchor })[]) {
  useEffect(() => {
    if (typeof CSS === 'undefined' || !('highlights' in CSS)) return
    const blocks = [...document.querySelectorAll(`[${ANCHOR_ATTR}]`)]
      .map((el) => {
        const a = parseAnchorAttr(el)
        return a ? { el, a } : null
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)

    const ranges: Range[] = []
    for (const n of notes) {
      const q = n.anchor.quote
      if (!q) continue
      const exact: typeof blocks = []
      const sameSection: typeof blocks = []
      const rest: typeof blocks = []
      for (const b of blocks) {
        if (b.a.sectionIndex === n.anchor.sectionIndex && b.a.blockIndex === n.anchor.blockIndex) exact.push(b)
        else if (b.a.sectionIndex === n.anchor.sectionIndex) sameSection.push(b)
        else rest.push(b)
      }
      for (const b of [...exact, ...sameSection, ...rest]) {
        const r = findQuote(b.el, q.exact, q.prefix)
        if (r) {
          ranges.push(r)
          break
        }
      }
    }
    CSS.highlights.set(NAME, new Highlight(...ranges))
    return () => {
      CSS.highlights.delete(NAME)
    }
  }, [notes])
}
