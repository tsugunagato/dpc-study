// 2つのビルドを、全画面・全要素の「計算後のスタイル・位置・文字」で比べる（軽量化などで見た目が変わっていないことの確認用。公開しない作業用）
// 使い方: 比べる2つのビルドを別のポートで vite preview しておき、
//         node scripts/visual_parity.mjs http://localhost:4174/dpc-study/ http://localhost:4173/dpc-study/
//   PARITY_ONLY=/quiz のように渡すと、その文字を含む画面だけを比べる
//   違いがなければ「差分なし」と出て終了コード0。違いがあれば、画面・要素・プロパティごとに出して終了コード1
// 手元の Google Chrome をヘッドレスで起動し、DevTools プロトコルで操作する（scripts/shoot_figures.mjs と同じやり方）
import { spawn } from 'node:child_process'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const [A, B] = process.argv.slice(2)
if (!A || !B) throw new Error('比べる2つのURLを渡してください')

const chapters = ['basics', 'overview', 'coding', 'hospitals', 'flow', 'keisu', 'receipt', 'shisetsu', 'bed', 'ndb']
const files = ['yoshiki1', 'yoshiki3', 'yoshiki4', 'h', 'ef-nyuin', 'ef-gairai', 'd', 'k']
/** 比べる画面。storage は開く前に入れる localStorage（キーは dpc-study: を除いた部分）、click は開いたあとに順に押す要素 */
const states = [
  { path: '/learn' },
  ...chapters.map((c) => ({ path: `/learn/${c}` })),
  { path: '/files' },
  ...files.flatMap((f) => [
    { path: `/files/${f}` },
    { path: `/files/${f}`, name: '項目一覧タブ', click: ['[role=tab]:nth-of-type(3)'] },
  ]),
  { path: '/files/sql' },
  { path: '/search' },
  { path: '/search/sources' },
  { path: '/search/decode' },
  ...['mdc', 'los', 'facility', 'region', 'keisu'].map((t) => ({ path: '/data', name: t, storage: { 'data-tab': t } })),
  { path: '/quiz' },
  { path: '/quiz/overview' },
  { path: '/quiz/overview', name: '1問目に答えた', click: ['main button:not([disabled])'] },
  { path: '/cards' },
  { path: '/notes' },
  { path: '/nowhere' },
]

const port = Number(process.env.PARITY_PORT ?? 9334)
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'parity-'))}`, '--no-first-run', 'about:blank'], { stdio: 'ignore' })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function openTab() {
  let t
  for (let i = 0; i < 50 && !t; i++) {
    await sleep(200)
    try {
      t = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json()
    } catch {}
  }
  const ws = new WebSocket(t.webSocketDebuggerUrl)
  await new Promise((r) => ws.addEventListener('open', r))
  let id = 0
  const pending = new Map()
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data)
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)(m)
      pending.delete(m.id)
    }
  })
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const n = ++id
      pending.set(n, (m) => (m.error ? reject(new Error(m.error.message)) : resolve(m.result)))
      ws.send(JSON.stringify({ id: n, method, params }))
    })
  const evaluate = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text)
    return r.result.value
  }
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true })
  return { send, evaluate }
}

// 画面の中で動かす関数。要素ごとに「位置・全スタイル・直下の文字」を文字列にする
const CAPTURE = `(() => {
  const out = {}
  const full = (window.__styles = {})
  const walk = (el, key) => {
    const cs = getComputedStyle(el)
    let style = ''
    // --で始まる変数は、実際に効くスタイル（color など）の値として比べれば足りるので除く
    for (let i = 0; i < cs.length; i++) if (!cs[i].startsWith('--')) style += cs[i] + ':' + cs.getPropertyValue(cs[i]) + ';'
    const r = el.getBoundingClientRect()
    const text = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim()
    let h = 0
    for (let i = 0; i < style.length; i++) h = (Math.imul(h, 31) + style.charCodeAt(i)) | 0
    full[key] = style
    out[key] = { rect: [r.x, r.y + scrollY, r.width, r.height].map((v) => Math.round(v * 2) / 2).join(','), style: h, text }
    const seen = {}
    for (const c of el.children) {
      const t = c.tagName.toLowerCase()
      seen[t] = (seen[t] ?? 0) + 1
      walk(c, key + '>' + t + seen[t])
    }
  }
  walk(document.body, 'body')
  return out
})()`

// 文字が増えなくなり、読み込み中の表示と、色や位置の切り替えの途中の動きが消えるまで待つ
const SETTLED = `new Promise((resolve) => {
  let last = -1, same = 0
  const until = Date.now() + 5000
  const tick = () => {
    const n = document.body.innerText.length
    const moving = document.getAnimations().some((a) => a.playState === 'running' && a.effect?.getTiming().iterations !== Infinity)
    same = n === last && !moving && !document.querySelector('.animate-spin') ? same + 1 : 0
    last = n
    if (same >= 3) resolve(true)
    else if (Date.now() > until) resolve(document.getAnimations().filter((a) => a.playState === 'running').map((a) => a.animationName ?? a.transitionProperty ?? '?').join(','))
    else setTimeout(tick, 150)
  }
  tick()
})`

// 押す操作は、押す・離す・クリックの一連で送る（押した瞬間に切り替わる部品があるため）
const PRESS = (sel) => `(() => {
  const el = document.querySelector(${JSON.stringify(sel)})
  if (!el) return false
  const o = { bubbles: true, cancelable: true, button: 0, pointerType: 'mouse', isPrimary: true }
  for (const t of ['pointerdown', 'mousedown', 'pointerup', 'mouseup']) el.dispatchEvent(new (t.startsWith('pointer') ? PointerEvent : MouseEvent)(t, o))
  el.click()
  return true
})()`

async function capture(tab, base, state, scheme) {
  // 裏のタブでは描画や動きが止まるので、撮るタブを前に出す
  await tab.send('Page.bringToFront')
  await tab.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }, { name: 'prefers-reduced-motion', value: 'reduce' }] })
  await tab.send('Page.navigate', { url: base })
  await sleep(300)
  const storage = Object.entries(state.storage ?? {})
  await tab.evaluate(`(async () => {
    for (const r of (await navigator.serviceWorker?.getRegistrations()) ?? []) await r.unregister()
    for (const k of await caches.keys()) await caches.delete(k)
    localStorage.clear()
    ${storage.map(([k, v]) => `localStorage.setItem('dpc-study:${k}', ${JSON.stringify(JSON.stringify(v))})`).join(';')}
  })()`)
  await tab.send('Page.navigate', { url: `${base}#${state.path}` })
  await sleep(400)
  await tab.evaluate(`location.reload()`)
  await sleep(400)
  const settled = await tab.evaluate(SETTLED)
  if (settled !== true) console.log(`  （待ちきれず：${state.path} ${settled}）`)
  for (const sel of state.click ?? []) {
    if (!(await tab.evaluate(PRESS(sel)))) console.log(`  （押す要素が見つからない：${sel}）`)
    await sleep(600)
    await tab.evaluate(SETTLED)
  }
  await tab.evaluate(`(document.activeElement?.blur(), scrollTo(0, 0))`)
  // フォーカスを外すと縁取りが消える動きが始まるので、それも終わるまで待つ
  await tab.evaluate(SETTLED)
  return tab.evaluate(CAPTURE)
}

const [ta, tb] = [await openTab(), await openTab()]
let diffs = 0
for (const scheme of ['light', 'dark']) {
  for (const state of states) {
    if (process.env.PARITY_ONLY && !`${state.path}${state.name ?? ''}`.includes(process.env.PARITY_ONLY)) continue
    const label = `${scheme} ${state.path}${state.name ? `（${state.name}）` : ''}`
    const ca = await capture(ta, A, state, scheme)
    const cb = await capture(tb, B, state, scheme)
    const lines = []
    for (const key of new Set([...Object.keys(ca), ...Object.keys(cb)])) {
      const a = ca[key], b = cb[key]
      if (!a || !b) {
        lines.push(`  ${key}: ${a ? 'Bにない' : 'Aにない'}`)
        continue
      }
      if (a.rect !== b.rect) lines.push(`  ${key}: 位置 ${a.rect} → ${b.rect}`)
      if (a.text !== b.text) lines.push(`  ${key}: 文字 ${JSON.stringify(a.text.slice(0, 60))} → ${JSON.stringify(b.text.slice(0, 60))}`)
      if (a.style !== b.style) {
        const sa = await ta.evaluate(`window.__styles[${JSON.stringify(key)}]`)
        const sb = await tb.evaluate(`window.__styles[${JSON.stringify(key)}]`)
        const pa = Object.fromEntries(sa.split(';').filter(Boolean).map((x) => [x.slice(0, x.indexOf(':')), x.slice(x.indexOf(':') + 1)]))
        const pb = Object.fromEntries(sb.split(';').filter(Boolean).map((x) => [x.slice(0, x.indexOf(':')), x.slice(x.indexOf(':') + 1)]))
        for (const p of new Set([...Object.keys(pa), ...Object.keys(pb)])) if (pa[p] !== pb[p]) lines.push(`  ${key}: ${p} ${pa[p]} → ${pb[p]}`)
      }
    }
    console.log(`${lines.length ? '✗' : '✓'} ${label}（要素 ${Object.keys(ca).length}）`)
    for (const l of lines.slice(0, 40)) console.log(l)
    if (lines.length > 40) console.log(`  …ほか ${lines.length - 40} 件`)
    diffs += lines.length
  }
}
console.log(diffs ? `差分 ${diffs} 件` : '差分なし')
chrome.kill()
process.exit(diffs ? 1 : 0)
