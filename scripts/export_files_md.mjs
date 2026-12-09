// 「データファイル図鑑」（付録）を、読み手レビュー用の Markdown に書き出す（公開しない作業用ファイル）
// 使い方: node scripts/export_files_md.mjs [--shots=<画像の置き場所>] [--quiz=<答えの書き出し先>] [index|ファイルid|joins|sql ...]
//   引数なしなら全部。--shots を付けると、結合キーの図などを scripts/shoot_figures.mjs で撮った画像への参照にする
//   --quiz を付けると、最後に図鑑のクイズを付け、答えと解説は指定したファイルに別に書き出す
import { writeFileSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { pathToFileURL } from 'node:url'

// src/content/files.ts は JSON を属性なしで import している（Vite 向けの書き方）。Node でも読めるよう、JSON に型の属性を足す
registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith('.json')) return nextLoad(url, { ...context, importAttributes: { type: 'json' } })
    return nextLoad(url, context)
  },
})

const argv = process.argv.slice(2)
const shots = argv.find((a) => a.startsWith('--shots='))?.slice(8)
const quizOut = argv.find((a) => a.startsWith('--quiz='))?.slice(7)
const ids = argv.filter((a) => !a.startsWith('--'))
const { dataFiles, joins, loadColumns } = await import(pathToFileURL('src/content/files.ts').href)
const columns = await loadColumns()
const { sqlSamples } = await import(pathToFileURL('src/content/sqlSamples.ts').href)
const { questions } = await import(pathToFileURL('src/content/quiz.ts').href)
const want = (id) => !ids.length || ids.includes(id)
const shortOf = (id) => dataFiles.find((f) => f.id === id)?.short ?? id
const shot = (name) => (shots ? `［${shots}/${name}.png の画像を見る］\n` : '')
const joinText = (j) => `- **${shortOf(j.files[0])} ⇔ ${shortOf(j.files[1])}**（キー：${j.keys.join('、')}）：${j.summary}`

const out = []
if (want('index')) {
  out.push('# 付録 データファイル図鑑\n')
  out.push('DPC調査で病院が提出するファイルは8種類です。1ファイル1カードで、中身・1行の単位・キー項目・用途・落とし穴をまとめました。\n')
  out.push(shot('files-00'))
  out.push(dataFiles.map((f) => `- ${f.short}（${f.filename ?? '—'}）：${f.name}。${f.summary}`).join('\n') + '\n')
}
for (const f of dataFiles) {
  if (!want(f.id)) continue
  out.push(`## ${f.name}\n`)
  out.push(shot(`files-${f.id}-00`))
  out.push(`${f.summary}\n`)
  out.push(`- 作成する病院：${f.who}`)
  out.push(`- 単位：1行＝${f.unitRow}／1ファイル＝${f.unitFile}`)
  if (f.filename || f.format) out.push(`- ファイル名・形式：${[f.filename, f.format].filter(Boolean).join('　')}`)
  out.push(`- キー項目：${f.keys.join('、')}\n`)
  out.push('### 何に使うか（タブ「用途」）\n' + f.uses.map((x) => `- ${x}`).join('\n') + '\n')
  out.push('### 扱うときの落とし穴（タブ「落とし穴」）\n' + f.pitfalls.map((x) => `- ${x}`).join('\n') + '\n')
  out.push('### 項目一覧（タブ「項目一覧」。実施説明資料から転記）\n')
  if (f.columnsNote) out.push(f.columnsNote + '\n')
  const col = (c) => `- ${c.no != null ? c.no + ' ' : ''}**${c.name}**${c.format ? `｜${c.format.replace(/（累積\d+）/g, '')}` : ''}${c.meaning ? `｜${c.meaning}` : ''}`
  out.push(columns[f.id].columns.map(col).join('\n') + '\n')
  for (const t of columns[f.id].extra) out.push(`#### ${t.title}\n` + t.rows.map(col).join('\n') + '\n')
  const related = joins.filter((j) => j.files.includes(f.id))
  if (related.length) out.push('### ほかのファイルとのつながり\n' + related.map(joinText).join('\n') + '\n')
}
if (want('joins')) {
  out.push('## ファイル同士の結合キー（図鑑の一覧ページの下）\n')
  out.push('どの項目でファイルをつなげるかをまとめた図です。項目名は実施説明資料の表記です。\n')
  out.push(shot('files-01'))
  out.push(joins.map(joinText).join('\n') + '\n')
}
if (want('sql')) {
  const c = sqlSamples
  out.push(`## ${c.title}\n\n${c.lead}\n`)
  let n = 0
  for (const s of c.sections) {
    out.push(`### ${s.heading}\n`)
    for (const b of s.blocks) {
      if (b.type === 'p') out.push(b.text + '\n')
      else if (b.type === 'ul' || b.type === 'ol') out.push(b.items.map((x, k) => (b.type === 'ol' ? `${k + 1}. ` : '- ') + x).join('\n') + '\n')
      else if (b.type === 'note') out.push(`> **${b.title ?? '注'}**：${b.text}\n`)
      else if (b.type === 'formula') out.push(`【式】${b.text}\n`)
      else if (b.type === 'code') out.push('```\n' + b.text + '\n```\n' + (b.caption ? `（${b.caption}）\n` : ''))
      else if (b.type === 'link') out.push(`［リンク：${b.label}］\n`)
      else if (b.type === 'table') {
        if (shots) out.push(shot(`files-sql-${String(++n).padStart(2, '0')}`))
        const rows = [b.head, b.head.map(() => '---'), ...b.rows]
        out.push((b.caption ? `表：${b.caption}\n\n` : '') + rows.map((r) => `| ${r.join(' | ')} |`).join('\n') + '\n' + (b.note ? `\n（${b.note}）\n` : ''))
      }
    }
  }
}
if (quizOut) {
  const qs = questions.filter((q) => q.chapter === 'files')
  const ans = ['# クイズの答えと解説\n']
  out.push('## 図鑑のクイズ（答えは別ファイル）\n')
  for (const q of qs) {
    let h = 0
    for (const ch of q.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0
    const idx = q.choices.map((_, k) => k).sort((x, y) => ((x * 7 + h) % 11) - ((y * 7 + h) % 11))
    out.push(`**${q.id}** ${q.question}\n` + idx.map((k, n) => `  ${'ABCD'[n]}. ${q.choices[k]}`).join('\n') + '\n')
    ans.push(`**${q.id}** 正解：${'ABCD'[idx.indexOf(q.answer)]}. ${q.choices[q.answer]}\n解説：${q.explanation}\n`)
  }
  writeFileSync(quizOut, ans.join('\n'))
}
process.stdout.write(out.join('\n'))
