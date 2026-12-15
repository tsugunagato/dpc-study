/**
 * 段落（ブロック）の中身から作る短い指紋。中身が1文字でも変われば値が変わる。
 * アプリと scripts/notes_locate.mjs の両方から使うので、型以外の TypeScript 構文を使わない。
 */
export function blockHash(block: unknown): string {
  const s = JSON.stringify(block) ?? ''
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return (h >>> 0).toString(16).padStart(8, '0')
}
