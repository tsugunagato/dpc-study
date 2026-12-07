// リライト前後の Markdown（rewrite_export.mjs の形式）を印ごとに比べ、機械的に確かめられる食い違いを挙げる
// 使い方: node scripts/rewrite_check.mjs <元.md> <リライト後.md> [--pairs=<対照表の書き出し先.md>]
// 確かめること：印の数と順番、「」の語・**太字**の語・英数字（コード・数値）が消えていないか、見出し行が変わっていないか
import { readFileSync, writeFileSync } from 'node:fs'
const [a, b, ...rest] = process.argv.slice(2)
const pairsOut = rest.find((x) => x.startsWith('--pairs='))?.slice(8)
const parse = (t) => {
  const m = new Map()
  for (const x of t.matchAll(/^⟦([^⟧]+)⟧\n([\s\S]*?)(?=\n⟦|\n## |\n（|$)/gm)) m.set(x[1].split(' ')[0], { label: x[1], text: x[2].trim() })
  return m
}
const A = readFileSync(a, 'utf8'), B = readFileSync(b, 'utf8')
const pa = parse(A), pb = parse(B)
const issues = []
const ka = [...pa.keys()], kb = [...pb.keys()]
if (ka.join() !== kb.join()) issues.push(`印の並びが違う：元 ${ka.length}、後 ${kb.length}。欠け：${ka.filter((k) => !pb.has(k)).join(' ')}／余分：${kb.filter((k) => !pa.has(k)).join(' ')}`)
const heads = (t) => t.split('\n').filter((l) => /^## |^（/.test(l)).join('\n')
if (heads(A) !== heads(B)) issues.push('見出し行や（表：…）などの行が変わっている')
const bag = (t, re) => (t.match(re) ?? []).sort()
const missing = (x, y) => { const c = [...y]; return x.filter((w) => { const i = c.indexOf(w); if (i < 0) return true; c.splice(i, 1); return false }) }
const pairs = []
for (const [k, { label, text }] of pa) {
  const nb = pb.get(k)?.text
  if (nb === undefined) continue
  for (const [name, re] of [['「」の語', /「[^」]+」/g], ['太字', /\*\*[^*]+\*\*/g], ['英数字', /[A-Za-z0-9][A-Za-z0-9.,:/_-]*/g]]) {
    const miss = missing(bag(text, re), bag(nb, re))
    if (miss.length) issues.push(`${k}（${label}）：${name}が消えた／変わった → ${miss.join('、')}`)
  }
  if (nb !== text) pairs.push(`### ⟦${label}⟧\n**元**：${text}\n\n**後**：${nb}\n`)
}
if (pairsOut) writeFileSync(pairsOut, pairs.join('\n'))
console.log(`変わった印 ${pairs.length}/${pa.size}、機械チェックの指摘 ${issues.length}`)
for (const i of issues) console.log('  ! ' + i)
