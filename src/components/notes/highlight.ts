import { useEffect } from 'react'
import type { ChapterAnchor, Note } from '@/lib/notes'
import { ANCHOR_ATTR } from './NoteCapture'
import { findQuote } from './textRange'

const NAME = 'dpc-note'

/**
 * まだわからないメモの文字列に、蛍光ペンのような薄い色を付ける。
 * CSS Custom Highlight API（iOS 17.2 以降など）が使えない環境では何もしない。
 */
export function useNoteHighlights(notes: (Note & { anchor: ChapterAnchor })[]) {
  useEffect(() => {
    if (typeof CSS === 'undefined' || !('highlights' in CSS)) return
    const blocks = [...document.querySelectorAll(`[${ANCHOR_ATTR}]`)].map((el) => ({
      el,
      a: JSON.parse(el.getAttribute(ANCHOR_ATTR)!) as ChapterAnchor,
    }))
    const ranges: Range[] = []
    for (const n of notes) {
      const q = n.anchor.quote
      if (!q) continue
      // 同じ段落 → 同じ節 → 章全体の順に探す（本文を書き換えて段落の位置がずれても追える）
      const order = [
        ...blocks.filter((b) => b.a.sectionIndex === n.anchor.sectionIndex && b.a.blockIndex === n.anchor.blockIndex),
        ...blocks.filter((b) => b.a.sectionIndex === n.anchor.sectionIndex),
        ...blocks,
      ]
      for (const b of order) {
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
