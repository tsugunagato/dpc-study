// 章の文章を、ブロックごとに印（⟦…⟧）を付けた Markdown に書き出す（Gemini などでリライトしてもらう作業用）
// 使い方: node scripts/rewrite_export.mjs <章id> > review/rewrite/<章id>.md
// 書き戻しは scripts/rewrite_apply.mjs。印の中身は「節-ブロック[-項目]」と種類
import { pathToFileURL } from 'node:url'
const id = process.argv[2]
const mod = await import(pathToFileURL(`src/content/chapters/${id}.ts`).href)
const ch = Object.values(mod)[0]
const out = [`⟦lead⟧\n${ch.lead}\n`]
ch.sections.forEach((s, si) => {
  out.push(`## ${s.heading}\n`)
  s.blocks.forEach((b, bi) => {
    const k = `${si}-${bi}`
    if (b.type === 'p') out.push(`⟦${k} 段落⟧\n${b.text}\n`)
    else if (b.type === 'note') out.push(`⟦${k} 囲み：${b.title ?? '注'}⟧\n${b.text}\n`)
    else if (b.type === 'ul' || b.type === 'ol') b.items.forEach((x, i) => out.push(`⟦${k}-${i} 箇条書き⟧\n${x}\n`))
    else if (b.type === 'figure') out.push(`⟦${k} 図の説明⟧\n${b.caption}\n`)
    else if (b.type === 'table') {
      if (b.caption) out.push(`⟦${k}-cap 表の題⟧\n${b.caption}\n`)
      out.push('（表：' + [b.head, ...b.rows].map((r) => r.join(' ｜ ')).join(' ／ ') + '）\n')
      if (b.note) out.push(`⟦${k}-note 表の注⟧\n${b.note}\n`)
    } else if (b.type === 'formula') out.push(`（式：${b.text}）\n`)
    else if (b.type === 'code') out.push(`（コード例：${b.caption ?? ''}）\n`)
    else if (b.type === 'link') out.push(`（リンク：${b.label}）\n`)
    else if (b.type === 'english') out.push(`（英語の意味：${b.term}）\n`)
  })
})
process.stdout.write(out.join('\n'))
