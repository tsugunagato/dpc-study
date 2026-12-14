// 「学ぶ」の図と表を、スマホの幅で1つずつ画像にする（読み手レビューで、見た目のまま渡すため。公開しない作業用）
// 使い方: npm run build && npx vite preview --port 4173 &
//         node scripts/shoot_figures.mjs <出力先> [章id ...]
//         node scripts/shoot_figures.mjs <出力先> /files /files/yoshiki1 …（「/」で始まる引数は画面のパス。最初の1画面と、図・表・[data-shot] を撮る）
// 手元の Google Chrome をヘッドレスで起動し、DevTools プロトコルで操作する（追加の依存なし）
import { spawn } from 'node:child_process'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const BASE = process.env.BASE_URL ?? 'http://localhost:4173/dpc-study/'
const order = ['basics', 'overview', 'coding', 'hospitals', 'flow', 'keisu', 'receipt', 'shisetsu', 'bed', 'ndb']
const [outDir = 'review/shots', ...args] = process.argv.slice(2)
const pick = args.length ? args : order
mkdirSync(outDir, { recursive: true })

const port = 9333
const profile = mkdtempSync(join(tmpdir(), 'shoot-'))
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', 'about:blank'], {
  stdio: 'ignore',
})
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

let target
for (let i = 0; i < 50 && !target; i++) {
  await sleep(200)
  try {
    target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === 'page')
  } catch {}
}
const ws = new WebSocket(target.webSocketDebuggerUrl)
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
const evaluate = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result.value

await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true })
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] })

const index = []
for (const route of pick.filter((x) => x.startsWith('/'))) {
  const name = route.replace(/^\//, '').replaceAll('/', '-') || 'top'
  await send('Page.navigate', { url: `${BASE}#${route}` })
  await sleep(1200)
  await evaluate('scrollTo(0, 0)')
  const top = await send('Page.captureScreenshot', { format: 'png' })
  writeFileSync(join(outDir, `${name}-00.png`), Buffer.from(top.data, 'base64'))
  index.push(`- ${name}-00.png：${route} の最初の画面`)
  const boxes = await evaluate(`[...document.querySelectorAll('main figure, main [data-shot]')].filter((f) => !f.querySelector('pre')).map((f) => {
    const r = f.getBoundingClientRect()
    return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height, label: f.dataset.shot ?? (f.querySelector('table') ? '表' : '図') }
  })`)
  for (const [i, b] of boxes.entries()) {
    const file = `${name}-${String(i + 1).padStart(2, '0')}.png`
    const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: Math.max(0, b.x - 8), y: Math.max(0, b.y - 8), width: b.w + 16, height: b.h + 16, scale: 1 } })
    writeFileSync(join(outDir, file), Buffer.from(shot.data, 'base64'))
    index.push(`- ${file}：${route} の${b.label}`)
  }
}
for (const ch of pick.filter((x) => !x.startsWith('/'))) {
  const no = order.indexOf(ch) + 1
  await send('Page.navigate', { url: `${BASE}#/learn/${ch}` })
  await sleep(1200)
  // 図（figure）と表（table を含む figure）の位置を集める
  const boxes = await evaluate(`[...document.querySelectorAll('main figure')].filter((f) => !f.querySelector('pre')).map((f) => {
    f.scrollIntoView({ block: 'start' })
    const r = f.getBoundingClientRect()
    const sec = f.closest('section')?.querySelector('h2')?.textContent ?? ''
    const kind = f.querySelector('table') ? '表' : '図'
    const cap = (f.querySelector('figcaption')?.textContent ?? '').slice(0, 40)
    return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height, sec, kind, cap }
  })`)
  for (const [i, b] of boxes.entries()) {
    const file = `${String(no).padStart(2, '0')}-${ch}-${String(i + 1).padStart(2, '0')}.png`
    const shot = await send('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: true,
      clip: { x: Math.max(0, b.x - 8), y: Math.max(0, b.y - 8), width: b.w + 16, height: b.h + 16, scale: 1 },
    })
    writeFileSync(join(outDir, file), Buffer.from(shot.data, 'base64'))
    index.push(`- ${file}：第${no}章 › ${b.sec} の${b.kind}${b.cap ? `（${b.cap}）` : ''}`)
  }
}
writeFileSync(join(outDir, 'index.md'), index.join('\n') + '\n')
console.log(index.join('\n'))
ws.close()
chrome.kill()
