// rewrite_export.mjs で書き出し、リライトしてもらった Markdown を、章の原稿（.ts）に書き戻す
// 使い方: node scripts/rewrite_apply.mjs <章id> <リライト後の.md> [--dry]
// 印（⟦…⟧）ごとに、元の文字列を .ts の中で1か所だけ探して置き換える。見つからない・複数ある印は報告して飛ばす
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
const [id, mdPath, flag] = process.argv.slice(2)
const file = `src/content/chapters/${id}.ts`
const mod = await import(pathToFileURL(file).href)
const ch = Object.values(mod)[0]
const md = readFileSync(mdPath, 'utf8')
// 印ごとの本文（次の印・見出し・括弧書きの行まで）
const parts = new Map()
const re = /^⟦([^ ⟧]+)[^⟧]*⟧\n([\s\S]*?)(?=\n⟦|\n## |\n（|$)/gm
for (const m of md.matchAll(re)) parts.set(m[1], m[2].trim())
const orig = (key) => {
  if (key === 'lead') return ch.lead
  const [si, bi, sub] = key.split('-')
  const b = ch.sections[+si]?.blocks[+bi]
  if (!b) return undefined
  if (sub === 'cap') return b.caption
  if (sub === 'note') return b.note
  if (sub !== undefined) return b.items?.[+sub]
  return b.type === 'figure' ? b.caption : b.text
}
const lit = (s) => "'" + s.replaceAll('\\', '\\\\').replaceAll("'", "\\'").replaceAll('\n', '\\n') + "'"
let src = readFileSync(file, 'utf8')
let changed = 0
const problems = []
const expected = [...readFileSync(mdPath, 'utf8').matchAll(/^⟦([^ ⟧]+)/gm)].length
for (const [key, text] of parts) {
  const o = orig(key)
  if (o === undefined) { problems.push(`${key}: 元のブロックがない`); continue }
  if (o === text) continue
  const n = src.split(lit(o)).length - 1
  if (n !== 1) { problems.push(`${key}: 元の文字列が ${n} か所`); continue }
  src = src.replace(lit(o), lit(text))
  changed++
}
if (flag !== '--dry') writeFileSync(file, src)
console.log(`${id}: 印 ${parts.size}/${expected}、置き換え ${changed}`)
for (const p of problems) console.log('  ! ' + p)
