/**
 * ドパガキモードの演出。React を通さず、使い捨ての要素を層に足して Web Animations で一度だけ動かし、終わったら消す。
 * どれも1回きりで、点滅・揺れ・全画面の光はない。動かすのは transform と opacity だけ
 */

export type Pt = { x: number; y: number }

/** 同時に画面にある演出の要素の上限。速くスクロールしても重くならないように */
const MAX_LIVE = 150

const rand = (a: number, b: number) => a + Math.random() * (b - a)

export function spawn(layer: HTMLElement, css: string, frames: Keyframe[], opts: KeyframeAnimationOptions, cls = '', text = '') {
  if (layer.childElementCount >= MAX_LIVE) return null
  const el = document.createElement('div')
  el.className = cls
  el.style.cssText = `position:absolute;left:0;top:0;will-change:transform,opacity;${css}`
  el.textContent = text
  layer.append(el)
  const a = el.animate(frames, { fill: 'both', ...opts })
  a.onfinish = a.oncancel = () => el.remove()
  return a
}

const STAR = 'polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)'

/** 点から放射状に飛び散る粒 */
export function burst(
  layer: HTMLElement,
  p: Pt,
  o: { n: number; colors: string[]; dist: [number, number]; size?: number; ms?: number; delay?: number; stars?: boolean },
) {
  const { n, colors, dist, size = 6, ms = 650, delay = 0, stars = false } = o
  for (let i = 0; i < n; i++) {
    const angle = (i / n) * Math.PI * 2 + rand(-0.3, 0.3)
    const d = rand(...dist)
    const s = size * rand(0.7, 1.3)
    const c = colors[i % colors.length]
    const star = stars && i % 2 === 0
    const x = p.x - s / 2
    const y = p.y - s / 2
    spawn(
      layer,
      `width:${star ? s * 1.8 : s}px;height:${star ? s * 1.8 : s}px;background:${c};` +
        (star ? `clip-path:${STAR}` : `border-radius:50%;box-shadow:0 0 6px ${c}`),
      [
        { transform: `translate(${x}px,${y}px) scale(0.4)`, opacity: 1 },
        { transform: `translate(${x + Math.cos(angle) * d * 0.75}px,${y + Math.sin(angle) * d * 0.75}px) scale(1.1)`, opacity: 1, offset: 0.45 },
        { transform: `translate(${x + Math.cos(angle) * d}px,${y + Math.sin(angle) * d + 10}px) scale(0.2) rotate(${rand(-90, 90)}deg)`, opacity: 0 },
      ],
      { duration: ms * rand(0.85, 1.15), delay, easing: 'cubic-bezier(.15,.7,.3,1)' },
    )
  }
}

/** 点から広がって消える輪 */
export function ring(layer: HTMLElement, p: Pt, color: string, size = 90, delay = 0) {
  const at = `translate(${p.x - size / 2}px,${p.y - size / 2}px)`
  spawn(
    layer,
    `width:${size}px;height:${size}px;border-radius:50%;border:3px solid ${color};box-shadow:0 0 12px ${color}`,
    [
      { transform: `${at} scale(0.15)`, opacity: 0.95 },
      { transform: `${at} scale(1.5)`, opacity: 0 },
    ],
    { duration: 700, delay, easing: 'cubic-bezier(.2,.7,.3,1)' },
  )
}

/** 右端を x にそろえて出る「+N XP」。ぽんと膨らんでから上に浮かんで消える */
export function floater(layer: HTMLElement, p: Pt, text: string, bonus: boolean, delay: number) {
  const at = (dy: number) => `translate(calc(${p.x}px - 100%), ${p.y + dy}px)`
  spawn(
    layer,
    'transform-origin:100% 50%;white-space:nowrap',
    [
      { transform: `${at(6)} scale(0.4)`, opacity: 0 },
      { transform: `${at(0)} scale(1.25)`, opacity: 1, offset: 0.14 },
      { transform: `${at(-4)} scale(1)`, opacity: 1, offset: 0.26 },
      { transform: `${at(-24)} scale(1)`, opacity: 1, offset: 0.7 },
      { transform: `${at(-44)} scale(0.95)`, opacity: 0 },
    ],
    { duration: bonus ? 1700 : 1300, delay, easing: 'ease-out' },
    bonus
      ? 'rounded-full border-2 border-[var(--dopa-gold)] bg-card px-2.5 py-0.5 text-[19px] font-black tabular-nums text-[var(--dopa-gold)] shadow-[0_0_14px_var(--dopa-glow)]'
      : 'rounded-full border border-primary/30 bg-card/95 px-2 py-0.5 text-[16px] font-black tabular-nums text-primary shadow-sm',
    text,
  )
}

/** 段落から HUD へ弧を描いて飛ぶ光の玉。着いたら onArrive */
export function orb(layer: HTMLElement, from: Pt, to: Pt, color: string, delay: number, onArrive: () => void) {
  if (!CSS.supports('offset-path', "path('M0 0')")) return onArrive()
  const cx = from.x - 60
  const cy = Math.min(from.y, to.y) + (from.y - to.y) * 0.25
  const a = spawn(
    layer,
    `width:9px;height:9px;border-radius:50%;background:${color};box-shadow:0 0 10px 3px ${color};` +
      `offset-path:path('M ${from.x} ${from.y} Q ${cx} ${cy} ${to.x} ${to.y}');offset-rotate:0deg`,
    [
      { offsetDistance: '0%', transform: 'scale(0.4)', opacity: 0 },
      { offsetDistance: '8%', transform: 'scale(1.2)', opacity: 1, offset: 0.12 },
      { offsetDistance: '100%', transform: 'scale(0.6)', opacity: 0.9 },
    ],
    { duration: 620, delay, easing: 'cubic-bezier(.55,0,.85,.45)' },
  )
  if (a) a.finished.then(onArrive, () => {})
  else onArrive()
}

/** 画面の四辺がふわっと金色になって戻る。1回だけ */
export function edgeGlow(layer: HTMLElement) {
  spawn(
    layer,
    'width:100%;height:100%;box-shadow:inset 0 0 70px 14px var(--dopa-glow)',
    [{ opacity: 0 }, { opacity: 1, offset: 0.35 }, { opacity: 0 }],
    { duration: 700, easing: 'ease-in-out' },
  )
}

/** 「CLEAR」のはんこ。上から押しつけるように1回だけ */
export function stamp(layer: HTMLElement, p: Pt) {
  const at = `translate(calc(${p.x}px - 50%), calc(${p.y}px - 50%))`
  spawn(
    layer,
    '',
    [
      { transform: `${at} rotate(-24deg) scale(2.6)`, opacity: 0 },
      { transform: `${at} rotate(-11deg) scale(0.9)`, opacity: 1, offset: 0.13 },
      { transform: `${at} rotate(-12deg) scale(1)`, opacity: 1, offset: 0.2 },
      { transform: `${at} rotate(-12deg) scale(1)`, opacity: 1, offset: 0.8 },
      { transform: `${at} rotate(-12deg) scale(1.08)`, opacity: 0 },
    ],
    { duration: 2000, easing: 'ease-out' },
    'rounded-lg border-[3px] border-primary bg-card/90 px-3 py-0.5 text-[24px] font-black tracking-[0.12em] text-primary italic shadow-[0_0_16px_var(--dopa-tint)]',
    'CLEAR',
  )
  burst(layer, p, { n: 14, colors: ['var(--primary)', 'var(--dopa-gold)'], dist: [40, 90], size: 6, ms: 700, delay: 230 })
}

/** 章を読み終えたときの紙吹雪。左右の下から打ち上がって、ゆっくり落ちる */
export function confetti(layer: HTMLElement, n = 64) {
  const W = window.innerWidth
  const H = window.innerHeight
  const colors = ['var(--primary)', 'var(--dopa-gold)', 'var(--fig-l2)', 'var(--fig-c2)']
  for (let i = 0; i < n; i++) {
    const left = i % 2 === 0
    const x0 = left ? -8 : W + 8
    const y0 = H * rand(0.62, 0.8)
    const vx = (left ? 1 : -1) * rand(W * 0.15, W * 0.75)
    const peak = H * rand(0.3, 0.6)
    const w = rand(5, 8)
    const r = rand(-1, 1) * 540
    spawn(
      layer,
      `width:${w}px;height:${w * 1.6}px;border-radius:1px;background:${colors[i % colors.length]}`,
      [
        { transform: `translate(${x0}px,${y0}px) rotate(0deg)`, opacity: 1, easing: 'cubic-bezier(.15,.75,.35,1)' },
        { transform: `translate(${x0 + vx * 0.7}px,${y0 - peak}px) rotate(${r * 0.3}deg)`, opacity: 1, offset: 0.25, easing: 'cubic-bezier(.4,0,.7,.6)' },
        { transform: `translate(${x0 + vx}px,${H * 0.85}px) rotate(${r * 0.85}deg)`, opacity: 0.9, offset: 0.88 },
        { transform: `translate(${x0 + vx * 1.03}px,${H + 20}px) rotate(${r}deg)`, opacity: 0 },
      ],
      { duration: rand(3200, 4800), delay: rand(0, 350) },
    )
  }
}
