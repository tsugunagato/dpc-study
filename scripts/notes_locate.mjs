// 「わからないメモ」を今の本文の位置に合わせて、直す作業用の一覧を出す（docs/brushup.md の手順で使う）
// 使い方: node scripts/notes_locate.mjs <アプリでコピーした文面を保存したファイル>
//         pbpaste | node scripts/notes_locate.mjs
// メモの本文には仕事の文脈が入りうるので、出力はリポジトリに入れない（review/ は .gitignore 済み）
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { blockHash } from '../src/lib/blockHash.ts'

const order = ['basics', 'overview', 'coding', 'hospitals', 'flow', 'keisu', 'receipt', 'shisetsu', 'bed', 'ndb']
const KIND = {
  term: '用語がわからない',
  premise: '前提が抜けている',
  example: '具体例がほしい',
  figure: '図・表が読めない',
  why: '理由がわからない',
  wrong: '間違っていそう',
}
// 種類ごとの直し方（docs/brushup.md と同じ）
const PLAYBOOK = {
  term: '用語の説明を足す。英語の略語なら english ブロックで内訳を足す。用語集にも足す',
  premise: '前提になる章・節へのリンクか、一文の前置きを足す',
  example: '厚労省資料の数値・様式で具体例を作る（架空の例ならそう明記する）',
  figure: '図・表の説明文を直すか、図そのものを直す',
  why: '理由を、出典ページを示して足す',
  wrong: '公式資料と照らし合わせる。食い違っていれば最優先で直す',
}

const raw = readFileSync(process.argv[2] ?? 0, 'utf8')
const m = [...raw.matchAll(/```json\s*([\s\S]*?)```/g)].pop()
const data = JSON.parse(m ? m[1] : raw)

const chapters = {}
for (const id of order) {
  const mod = await import(pathToFileURL(`src/content/chapters/${id}.ts`).href)
  chapters[id] = Object.values(mod)[0]
}
const { questions } = await import(pathToFileURL('src/content/quiz.ts').href)
const { terms } = await import(pathToFileURL('src/content/glossary.ts').href)

/** ブロックの中の文字列を、画面に出る形（**太字** の記号なし）でつなぐ。探すときは sep なし（画面の textContent と同じ） */
function textOf(v, sep = '') {
  if (typeof v === 'string') return v.replaceAll('**', '')
  if (Array.isArray(v)) return v.map((x) => textOf(x, sep)).join(sep)
  if (v && typeof v === 'object')
    return Object.entries(v)
      .filter(([k]) => k !== 'type' && k !== 'id' && k !== 'to')
      .map(([, x]) => textOf(x, sep))
      .join(sep)
  return ''
}
const cut = (s, n = 400) => (s.length > n ? s.slice(0, n) + '…' : s)
const chapterNo = (id) => order.indexOf(id) + 1

/** 優先度：間違っていそう → 同じ段落へのメモが多い → 前の章 */
function priority(n, counts) {
  const a = n.anchor
  const key = a.type === 'chapter' ? `${a.chapterId}:${a.sectionIndex}:${a.blockIndex ?? '-'}` : `quiz:${a.questionId}`
  return [n.kind === 'wrong' ? 0 : 1, -(counts.get(key) ?? 1), chapterNo(a.chapterId) || 99, key]
}
const counts = new Map()
for (const n of data.notes) {
  const a = n.anchor
  const key = a.type === 'chapter' ? `${a.chapterId}:${a.sectionIndex}:${a.blockIndex ?? '-'}` : `quiz:${a.questionId}`
  counts.set(key, (counts.get(key) ?? 0) + 1)
}
const notes = [...data.notes].sort((x, y) => {
  const px = priority(x, counts)
  const py = priority(y, counts)
  for (let i = 0; i < px.length; i++) if (px[i] !== py[i]) return px[i] < py[i] ? -1 : 1
  return 0
})

const out = [`# わからないメモの照合結果（アプリの版 ${data.version} → 今の本文）`, '']
for (const [i, n] of notes.entries()) {
  const a = n.anchor
  out.push(`## ${i + 1}. ${KIND[n.kind] ?? '（種類なし）'}${n.status === 'understood' ? '（読み進めたらわかった）' : ''}`)
  out.push(`- メモID: ${n.id} ／ 記録時の版: ${n.version}`)
  if (n.memo) out.push(`- 自分の理解: ${n.memo}`)
  if (n.understoodNote) out.push(`- わかったきっかけ: ${n.understoodNote}`)
  if (n.kind) out.push(`- 直し方: ${PLAYBOOK[n.kind]}`)

  if (a.type === 'quiz') {
    const q = questions.find((x) => x.id === a.questionId)
    out.push(`- 場所: クイズ ${a.questionId}（src/content/quiz.ts）`)
    if (!q) out.push('- 状態: **この問題は今はありません**')
    else {
      out.push(`- 問題: ${q.question}`)
      out.push(`- 正解: ${q.choices[q.answer]}`)
      out.push(`- 今の解説: ${q.explanation}`)
    }
    out.push('')
    continue
  }

  const ch = chapters[a.chapterId]
  const file = `src/content/chapters/${a.chapterId}.ts`
  out.push(`- 場所: 第${chapterNo(a.chapterId)}章 ${ch?.title ?? a.chapterId} › ${a.sectionHeading}（${file}）`)
  if (a.quote) out.push(`- 選んだ文字列: 「…${a.quote.prefix}【${a.quote.exact}】${a.quote.suffix}…」`)
  else out.push(`- 選んだ文字列: なし（${a.blockType ? `${a.blockType} ブロック全体` : '節全体'}）`)

  // 節は番号でなく見出しで探す（節の追加・並べ替えに強くする）
  const si = ch?.sections.findIndex((s) => s.heading === a.sectionHeading)
  const sec = si >= 0 ? ch.sections[si] : ch?.sections[a.sectionIndex]
  if (!sec) {
    out.push('- 状態: **節が見つかりません**（見出しが変わったか、削除された）', '')
    continue
  }
  const same = a.blockIndex != null && sec.blocks[a.blockIndex] && blockHash(sec.blocks[a.blockIndex]) === a.blockHash
  let found = same ? a.blockIndex : -1
  if (found < 0 && a.quote) found = sec.blocks.findIndex((b) => textOf(b).includes(a.quote.exact))
  if (found < 0 && a.quote) found = sec.blocks.findIndex((b) => textOf(b).includes(a.quote.exact.slice(0, 20)))

  if (same) out.push('- 状態: 記録したときから変わっていない')
  else if (found >= 0) out.push(`- 状態: 段落は書き換わったが、選んだ文字列はまだある（節内 ${found + 1} 番目）`)
  else if (a.blockIndex != null) out.push('- 状態: **選んだ文字列が見つからない**（もう直したかもしれない。記録時の文面は下の git コマンドで見る）')
  else out.push('- 状態: 節全体へのメモ')

  const b = found >= 0 ? sec.blocks[found] : undefined
  if (b) out.push(`- 今の段落（${b.type}）: ${cut(textOf(b, ' ／ '))}`)
  if (!same && n.version && n.version !== 'dev') out.push(`- 記録時の文面: \`git show ${n.version}:${file}\``)
  out.push('')
}

if (data.misses?.length) {
  const norm = (s) => s.normalize('NFKC').toLowerCase().replace(/\s+/g, '')
  out.push('## 「調べる」で見つからなかった言葉', '')
  for (const q of data.misses) {
    const hit = terms.some((t) => norm(t.term).includes(norm(q)) || norm(t.definition).includes(norm(q)))
    out.push(`- ${q}${hit ? '（今の用語集では見つかる）' : ''}`)
  }
  out.push('')
}
if (data.wrongQuiz?.length) {
  out.push('## クイズで間違えたままの問題', '')
  for (const id of data.wrongQuiz) {
    const q = questions.find((x) => x.id === id)
    out.push(`- ${id}${q ? `：${cut(q.question, 60)}` : '（今はない問題）'}`)
  }
  out.push('')
}
process.stdout.write(out.join('\n'))
