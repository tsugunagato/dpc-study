/** 要素の中の文字位置（textContent 基準）と DOM の Range を行き来する */

/** el の先頭から、range の開始位置までの文字数 */
export function offsetIn(el: Element, node: Node, offset: number): number {
  const pre = document.createRange()
  pre.selectNodeContents(el)
  pre.setEnd(node, offset)
  return pre.toString().length
}

/** el の中で start〜end 文字目にあたる Range を作る */
export function rangeAt(el: Element, start: number, end: number): Range | null {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  let pos = 0
  let started = false
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const len = n.textContent?.length ?? 0
    if (!started && start <= pos + len) {
      range.setStart(n, start - pos)
      started = true
    }
    if (started && end <= pos + len) {
      range.setEnd(n, end - pos)
      return range
    }
    pos += len
  }
  return null
}

/** 前の文字列つきで探し、見つからなければ本体だけで探す */
export function findQuote(el: Element, exact: string, prefix: string): Range | null {
  const text = el.textContent ?? ''
  let i = prefix ? text.indexOf(prefix + exact) : -1
  if (i >= 0) i += prefix.length
  else i = text.indexOf(exact)
  return i < 0 ? null : rangeAt(el, i, i + exact.length)
}
