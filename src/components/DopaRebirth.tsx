import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { burst, ring, spawn, type Pt } from './dopa-fx'

/**
 * 転生の段取り（ms）。パチンコの大当たりの流れで、だんだん派手にする。
 * 暗転と WARNING の帯・鼓動 → カットイン「激熱」「転生確定」→ 4本のリールが1本ずつ止まる（最後だけ遅れる）
 * → 虹と役物の落下 → 白い閃光（ここで転生を保存）→ FEVER → タップするまで祝い続ける。
 * CSS のアニメーションの遅れもここから渡して、JS の衝撃・音・粒と時刻をそろえる。
 * 画面全体が光るのは cutA・cutB・win・land・save の5回だけで、どれも 0.6 秒以上あけ、虹が横切るのも含めて1秒に3回を超えて光らせない。
 * 赤い縁の鼓動も 0.5 秒以上あける
 */
const MOTION = {
  beats: [250, 850, 1350],
  cutA: 1800,
  cutB: 2700,
  spin: 3600,
  stops: [4300, 4900, 5500, 6900],
  win: 6900,
  drop: 7500,
  land: 7970,
  save: 8600,
  swap: 8800,
  fever: 8850,
  roll: 9200,
  rollMs: 1200,
  shatter: 9900,
  reveal: 10600,
  done: 11600,
}
/** 動きを減らす設定のとき。光も揺れも粒も音も出さず、同じ文字を順に浮かび上がらせて、すぐ保存する */
const STILL = { ...MOTION, save: 0, swap: 0, fever: 0, roll: 900, rollMs: 0, shatter: 600, reveal: 900, done: 1600 }

type Who = { level: number; title: string }

const RAINBOW = ['#ff3b3b', '#ff9f1a', '#fff23a', '#3dff7a', '#2ee6ff', '#4d7cff', '#d94dff']
const REELS = ['転', '生', '確', '定']
const STRIP = ['7', '転', '★', '生', '7', '確', '◆', '定']
const TAPE = 'WARNING ‼ 激アツ ‼ '.repeat(4)

const rand = (a: number, b: number) => a + Math.random() * (b - a)
const anim = (s: string): CSSProperties => ({ animation: s })
const center = (el: Element): Pt => {
  const r = el.getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
}

/** 画面の外から中心へ吸い込まれる光の筋。溜めのあいだに散らして出し、閃光の直前までに届く */
function converge(layer: HTMLElement, c: Pt, n: number, within: number) {
  const R = Math.hypot(window.innerWidth, window.innerHeight) / 2 + 20
  for (let i = 0; i < n; i++) {
    const a = rand(0, Math.PI * 2)
    const r = R * rand(0.5, 1)
    const x = c.x + Math.cos(a) * r
    const y = c.y + Math.sin(a) * r
    const rot = (a * 180) / Math.PI + 90
    const ms = rand(450, 700)
    const col = RAINBOW[i % RAINBOW.length]
    spawn(
      layer,
      `width:3px;height:${rand(18, 40)}px;margin:-12px 0 0 -1.5px;border-radius:2px;background:${col};box-shadow:0 0 8px ${col}`,
      [
        { transform: `translate(${x}px,${y}px) rotate(${rot}deg) scaleY(0.5)`, opacity: 0 },
        { opacity: 1, offset: 0.3 },
        { transform: `translate(${c.x}px,${c.y}px) rotate(${rot}deg) scaleY(1.4)`, opacity: 0.9 },
      ],
      { duration: ms, delay: rand(0, within - ms), easing: 'cubic-bezier(.55,0,1,.45)' },
    )
  }
}

/** 画面全体を揺らす。px は最初の振れ幅で、だんだん収まる */
function shake(el: HTMLElement, px: number, ms: number) {
  const n = Math.max(4, Math.round(ms / 45))
  const frames = Array.from({ length: n + 1 }, (_, i) => {
    const k = i === n ? 0 : px * (1 - i / n)
    return { transform: `translate(${rand(-k, k)}px,${rand(-k, k)}px)` }
  })
  el.animate(frames, { duration: ms })
}

/** 上から中央へ落ちる虹色の稲妻の形。ジグザグの折れ線を1本ずつ作る */
function bolt(W: number, H: number) {
  let x = rand(W * 0.1, W * 0.9)
  const x1 = W / 2 + rand(-W * 0.25, W * 0.25)
  const n = 9
  let d = `M${x.toFixed(0)} -10`
  for (let i = 1; i <= n; i++) {
    x += (x1 - x) / (n - i + 1) + (i < n ? rand(-30, 30) : 0)
    d += ` L${x.toFixed(0)} ${((H * 0.5 * i) / n).toFixed(0)}`
  }
  return d
}

/** 開くボタンを押したその場で音の出口を作る（iPhone はタップの中でないと音を出せない）。動きを減らす設定なら音も出さない */
export function rebirthAudio(): AudioContext | null {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || typeof AudioContext !== 'function') return null
  try {
    return new AudioContext()
  } catch {
    return null
  }
}

/** パチンコ台のような効果音を、音のファイルを持たずにその場で合成する。音量は全体で 0.22 に絞る */
function sfx(ac: AudioContext) {
  ac.resume().catch(() => {})
  const bus = ac.createGain()
  bus.gain.value = 0.22
  bus.connect(ac.createDynamicsCompressor()).connect(ac.destination)
  const noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate)
  const ch = noise.getChannelData(0)
  for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1
  const env = (at: number, dur: number, vol: number) => {
    const g = ac.createGain()
    g.gain.setValueAtTime(0.0001, at)
    g.gain.exponentialRampToValueAtTime(vol, at + 0.006)
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur)
    g.connect(bus)
    return g
  }
  const tone = (type: OscillatorType, f0: number, f1: number, at: number, dur: number, vol: number) => {
    const o = ac.createOscillator()
    o.type = type
    o.frequency.setValueAtTime(f0, at)
    o.frequency.exponentialRampToValueAtTime(f1, at + dur)
    o.connect(env(at, dur, vol))
    o.start(at)
    o.stop(at + dur + 0.05)
  }
  const hiss = (at: number, dur: number, vol: number, type: BiquadFilterType, f0: number, f1: number) => {
    const s = ac.createBufferSource()
    s.buffer = noise
    s.loop = true
    const f = ac.createBiquadFilter()
    f.type = type
    f.frequency.setValueAtTime(f0, at)
    f.frequency.exponentialRampToValueAtTime(f1, at + dur)
    s.connect(f).connect(env(at, dur, vol))
    s.start(at)
    s.stop(at + dur + 0.05)
  }
  const now = () => ac.currentTime + 0.01
  const kyuin = () => {
    const t = now()
    for (const k of [1, 1.007]) {
      tone('square', 300 * k, 2800 * k, t, 0.3, 0.2)
      tone('sawtooth', 2800 * k, 2500 * k, t + 0.28, 0.55, 0.1)
    }
    tone('sine', 600, 5600, t, 0.3, 0.12)
  }
  return {
    heart() {
      const t = now()
      tone('sine', 120, 40, t, 0.2, 0.9)
      hiss(t, 0.06, 0.5, 'lowpass', 900, 300)
      tone('sine', 100, 35, t + 0.18, 0.24, 0.7)
    },
    siren(sec: number) {
      const t = now()
      for (let i = 0; i * 0.3 < sec; i++) tone('square', i % 2 ? 620 : 830, i % 2 ? 610 : 820, t + i * 0.3, 0.26, 0.06)
    },
    kyuin,
    slam() {
      const t = now()
      hiss(t, 0.4, 0.8, 'lowpass', 3000, 150)
      tone('sine', 140, 40, t, 0.35, 0.9)
    },
    ticks(sec: number, rate: number) {
      const t = now()
      for (let i = 0; i < sec * rate; i++) tone('square', 1900, 1300, t + i / rate, 0.022, 0.08)
    },
    gakon(big: boolean) {
      const t = now()
      tone('square', big ? 130 : 180, 45, t, big ? 0.35 : 0.18, 0.5)
      hiss(t, big ? 0.3 : 0.12, 0.8, 'lowpass', 2400, 200)
      tone('triangle', 1400, 1000, t + 0.012, 0.1, 0.35)
    },
    reach() {
      const t = now()
      tone('sawtooth', 160, 900, t, 1.35, 0.14)
      tone('square', 320, 1800, t, 1.35, 0.05)
    },
    win() {
      kyuin()
      const t = now()
      ;[523, 659, 784, 1047, 1319].forEach((f, i) => tone('square', f, f, t + 0.35 + i * 0.06, 0.4, 0.08))
    },
    thunder() {
      const t = now()
      hiss(t, 0.2, 0.7, 'highpass', 2500, 2500)
      hiss(t + 0.03, 2.2, 0.7, 'lowpass', 5000, 90)
      tone('sine', 85, 25, t, 1.6, 0.8)
    },
    fanfare() {
      const t = now()
      const notes = [523, 659, 784, 1047]
      notes.forEach((f, i) => tone('square', f, f, t + i * 0.12, 0.13, 0.12))
      for (const f of notes) {
        tone('square', f, f, t + 0.5, 1.3, 0.06)
        tone('triangle', f / 2, f / 2, t + 0.5, 1.3, 0.12)
      }
    },
    coins(sec: number) {
      const t = now()
      for (let s = 0; s < sec; s += rand(0.07, 0.19)) {
        const f = [2093, 2349, 2637, 3136][Math.floor(Math.random() * 4)]
        tone('sine', f, f, t + s, 0.16, 0.1)
        tone('sine', f * 1.5, f * 1.5, t + s + 0.045, 0.12, 0.07)
      }
    },
    fade() {
      bus.gain.setTargetAtTime(0, ac.currentTime, 0.06)
    },
  }
}

/** FEVER の粒の出し方。毎秒の玉・メダルの数、花火の間隔（秒）、きらめきの数 */
type Rates = { balls: number; coins: number; fire: number; twinkle: number }
const FEVER: Rates = { balls: 90, coins: 26, fire: 0.45, twinkle: 0 }
const LOOP: Rates = { balls: 16, coins: 6, fire: 1.4, twinkle: 5 }
/** 同時に描く粒の上限。スマホでも 60fps を保てる数に抑える */
const MAX_P = 600

/** 玉（0）・メダル（1）・花火の火花（2）・きらめき（3） */
type P = { k: 0 | 1 | 2 | 3; x: number; y: number; vx: number; vy: number; s: number; a: number; va: number; t: number; life: number; c: number; hit: number }

/** FEVER の玉の雨・メダル・花火。数百の粒を DOM でなく canvas 1枚に描き、絵は最初に1回だけ作って貼る */
function feverFx(cv: HTMLCanvasElement) {
  const W = cv.clientWidth
  const H = cv.clientHeight
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  cv.width = Math.round(W * dpr)
  cv.height = Math.round(H * dpr)
  const g = cv.getContext('2d')!
  g.setTransform(dpr, 0, 0, dpr, 0, 0)
  const sprite = (size: number, paint: (c: CanvasRenderingContext2D, r: number) => void) => {
    const c = document.createElement('canvas')
    c.width = c.height = size
    paint(c.getContext('2d')!, size / 2)
    return c
  }
  const BALL = sprite(32, (c, r) => {
    const gr = c.createRadialGradient(r * 0.7, r * 0.6, 1, r, r, r)
    gr.addColorStop(0, '#fff')
    gr.addColorStop(0.3, '#e4e8ee')
    gr.addColorStop(0.75, '#7d858f')
    gr.addColorStop(1, '#33383f')
    c.fillStyle = gr
    c.arc(r, r, r - 0.5, 0, Math.PI * 2)
    c.fill()
  })
  const COIN = sprite(40, (c, r) => {
    const gr = c.createRadialGradient(r * 0.7, r * 0.6, 1, r, r, r)
    gr.addColorStop(0, '#fff7c2')
    gr.addColorStop(0.45, '#f2cc60')
    gr.addColorStop(1, '#9a6400')
    c.fillStyle = gr
    c.arc(r, r, r - 0.5, 0, Math.PI * 2)
    c.fill()
    c.strokeStyle = '#fff1a8'
    c.lineWidth = 2
    c.beginPath()
    c.arc(r, r, r * 0.68, 0, Math.PI * 2)
    c.stroke()
  })
  const GLOW = RAINBOW.map((col) =>
    sprite(24, (c, r) => {
      const gr = c.createRadialGradient(r, r, 0, r, r, r)
      gr.addColorStop(0, '#fff')
      gr.addColorStop(0.25, col)
      gr.addColorStop(1, 'transparent')
      c.fillStyle = gr
      c.fillRect(0, 0, r * 2, r * 2)
    }),
  )
  const ps: P[] = []
  const add = (p: Omit<P, 't' | 'hit'>) => ps.length < MAX_P && ps.push({ ...p, t: 0, hit: 0 })
  let rates: Rates = { balls: 0, coins: 0, fire: 0, twinkle: 0 }
  let acc = { balls: 0, coins: 0, fire: 0, twinkle: 0 }
  const firework = (x = rand(W * 0.15, W * 0.85), y = rand(H * 0.1, H * 0.45)) => {
    const c = Math.floor(rand(0, GLOW.length))
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2
      const v = rand(140, 330)
      add({ k: 2, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, s: rand(8, 13), a: 0, va: 0, life: rand(0.9, 1.4), c: (c + (i % 2)) % GLOW.length })
    }
  }
  const emit = (dt: number) => {
    acc = { balls: acc.balls + rates.balls * dt, coins: acc.coins + rates.coins * dt, fire: acc.fire + dt, twinkle: acc.twinkle + rates.twinkle * dt }
    for (; acc.balls >= 1; acc.balls--) add({ k: 0, x: rand(0, W), y: -12, vx: rand(-40, 40), vy: rand(120, 320), s: rand(11, 16), a: 0, va: 0, life: 6, c: 0 })
    for (; acc.coins >= 1; acc.coins--) add({ k: 1, x: rand(0, W), y: -16, vx: rand(-60, 60), vy: rand(60, 200), s: rand(18, 26), a: rand(0, 6), va: rand(6, 14), life: 6, c: 0 })
    for (; acc.twinkle >= 1; acc.twinkle--) add({ k: 3, x: rand(0, W), y: rand(0, H), vx: 0, vy: 0, s: rand(14, 26), a: 0, va: 0, life: 0.8, c: Math.floor(rand(0, GLOW.length)) })
    if (rates.fire && acc.fire >= rates.fire) {
      acc.fire = 0
      firework()
    }
  }
  let last = performance.now()
  let raf = 0
  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    emit(dt)
    g.clearRect(0, 0, W, H)
    const drag = Math.pow(0.97, dt * 60)
    for (let i = ps.length - 1; i >= 0; i--) {
      const p = ps[i]
      p.t += dt
      if (p.k === 0) p.vy += 1500 * dt
      else if (p.k === 1) p.vy = Math.min(520, p.vy + 700 * dt)
      else if (p.k === 2) {
        p.vx *= drag
        p.vy = p.vy * drag + 160 * dt
      }
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.a += p.va * dt
      // 玉は床で2回まで跳ねてから落ちていく
      if (p.k === 0 && p.hit < 2 && p.vy > 0 && p.y > H - p.s / 2) {
        p.y = H - p.s / 2
        p.vy *= -0.45
        p.vx += rand(-90, 90)
        p.hit++
      }
      if (p.t > p.life || p.y > H + 40 || p.x < -40 || p.x > W + 40) {
        ps[i] = ps[ps.length - 1]
        ps.pop()
        continue
      }
      if (p.k === 0) g.drawImage(BALL, p.x - p.s / 2, p.y - p.s / 2, p.s, p.s)
      else if (p.k === 1) {
        const w = Math.max(2, p.s * Math.abs(Math.cos(p.a)))
        g.drawImage(COIN, p.x - w / 2, p.y - p.s / 2, w, p.s)
      }
    }
    g.globalCompositeOperation = 'lighter'
    for (const p of ps) {
      if (p.k < 2) continue
      const k = p.t / p.life
      const s = p.k === 2 ? p.s * (1 - k * 0.6) : p.s * Math.sin(Math.PI * k)
      g.globalAlpha = p.k === 2 ? 1 - k : 1
      g.drawImage(GLOW[p.c], p.x - s / 2, p.y - s / 2, s, s)
    }
    g.globalAlpha = 1
    g.globalCompositeOperation = 'source-over'
    raf = requestAnimationFrame(frame)
  }
  raf = requestAnimationFrame(frame)
  return {
    set(r: Rates) {
      rates = r
    },
    /** 下の真ん中から玉を噴き上げ、上の点からメダルをばらまく */
    payout(from: Pt) {
      for (let i = 0; i < 160; i++) add({ k: 0, x: W / 2 + rand(-30, 30), y: H + 8, vx: rand(-280, 280), vy: rand(-1550, -950), s: rand(11, 16), a: 0, va: 0, life: 6, c: 0 })
      for (let i = 0; i < 50; i++) {
        const a = rand(0, Math.PI * 2)
        const v = rand(200, 520)
        add({ k: 1, x: from.x, y: from.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 200, s: rand(20, 28), a: rand(0, 6), va: rand(6, 14), life: 6, c: 0 })
      }
      firework(W * 0.25, H * 0.25)
      firework(W * 0.75, H * 0.3)
    },
    firework,
    stop() {
      cancelAnimationFrame(raf)
    },
  }
}

/** 役物（金の紋章）。開いた本の上に「転」、下に REBIRTH の帯 */
function Crest() {
  const star = Array.from({ length: 32 }, (_, i) => {
    const r = i % 2 ? 80 : 99
    const a = (i / 32) * Math.PI * 2 - Math.PI / 2
    return `${(100 + Math.cos(a) * r).toFixed(1)},${(100 + Math.sin(a) * r).toFixed(1)}`
  }).join(' ')
  return (
    <svg viewBox="0 0 200 200" className="size-full overflow-visible" aria-hidden>
      <defs>
        <linearGradient id="rb-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff6c8" />
          <stop offset="0.45" stopColor="#f2cc60" />
          <stop offset="0.75" stopColor="#b8780b" />
          <stop offset="1" stopColor="#ffe27a" />
        </linearGradient>
        <radialGradient id="rb-v">
          <stop offset="0" stopColor="#7a1fb0" />
          <stop offset="1" stopColor="#1c0436" />
        </radialGradient>
      </defs>
      <polygon points={star} fill="url(#rb-g)" stroke="#6b3d00" strokeWidth="2" />
      <circle cx="100" cy="100" r="74" fill="url(#rb-g)" stroke="#6b3d00" strokeWidth="3" />
      <circle cx="100" cy="100" r="62" fill="url(#rb-v)" stroke="#fff3c0" strokeWidth="2" />
      <text x="100" y="88" textAnchor="middle" fontSize="44" fontWeight="900" fill="url(#rb-g)" stroke="#3a2000" strokeWidth="1.5">
        転
      </text>
      <path d="M100 134 C86 126 68 125 54 129 L54 97 C68 93 86 94 100 102 Z" fill="#fff8e0" stroke="#b8860b" strokeWidth="2" />
      <path d="M100 134 C114 126 132 125 146 129 L146 97 C132 93 114 94 100 102 Z" fill="#fff8e0" stroke="#b8860b" strokeWidth="2" />
      <path d="M62 106 C74 103 86 104 94 108 M62 115 C74 112 86 113 94 117 M106 108 C114 104 126 103 138 106 M106 117 C114 113 126 112 138 115" stroke="#c9a24a" strokeWidth="1.5" fill="none" />
      <path d="M22 150 L178 150 L168 164 L178 178 L22 178 L32 164 Z" fill="#c8001e" stroke="#f2cc60" strokeWidth="2.5" />
      <text x="100" y="170" textAnchor="middle" fontSize="16" fontWeight="900" fill="#fff" letterSpacing="3">
        REBIRTH
      </text>
    </svg>
  )
}

type Stage = 'pre' | 'fever' | 'end'

/**
 * 全画面の転生の演出。白い閃光の瞬間に onFlash で転生を保存する。
 * 保存より前のタップは何もしない。保存のあとのタップは最後の場面まで飛ばし、最後の場面でのタップで閉じる。
 * audio は開くボタンの中で rebirthAudio() で作ったもの。閉じるときにここで止める
 */
export function DopaRebirth({
  from,
  to,
  audio,
  onFlash,
  onClose,
}: {
  from: Who
  to: Who
  audio: AudioContext | null
  onFlash: () => void
  onClose: () => void
}) {
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const T = still ? STILL : MOTION
  const [stage, setStage] = useState<Stage>('pre')
  // 古い称号の1文字ずつの飛び散り方と稲妻の形。描画のたびに変わらないよう最初に決める
  const [shards] = useState(() =>
    [...from.title].map((ch) => ({ ch, dx: rand(-140, 140), dy: rand(40, 160), r: rand(-120, 120) })),
  )
  const [bolts] = useState(() => [0, 1, 2, 3].map(() => bolt(window.innerWidth, window.innerHeight)))
  const rootRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const layerRef = useRef<HTMLDivElement>(null)
  const flashRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const crestRef = useRef<HTMLDivElement>(null)
  const numRef = useRef<HTMLSpanElement>(null)
  const skipRef = useRef(() => {})

  // 段取りは最初の1回だけ組む。親が描き直しても時刻をやり直さないよう、コールバックは ref から呼ぶ
  const cb = useRef({ onFlash, onClose })
  useLayoutEffect(() => {
    cb.current = { onFlash, onClose }
  }, [onFlash, onClose])

  useEffect(() => {
    const root = rootRef.current!
    root.focus()
    const timers: number[] = []
    const at = (ms: number, f: () => void) => timers.push(window.setTimeout(f, ms))
    let raf = 0
    let fx: ReturnType<typeof feverFx> | null = null
    const sound = still || !audio ? null : sfx(audio)
    const rollTo = () => {
      cancelAnimationFrame(raf)
      if (numRef.current) numRef.current.textContent = String(to.level)
    }
    /** 最後の場面にそろえる。時間どおりに来たときも、タップで飛ばしたときも通る */
    const end = () => {
      timers.forEach((t) => window.clearTimeout(t))
      rollTo()
      fx?.set(LOOP)
      setStage('end')
    }
    skipRef.current = () => {
      end()
      sound?.fade()
      for (const a of root.getAnimations({ subtree: true })) if (a.effect?.getTiming().iterations !== Infinity) a.finish()
    }
    at(T.save, () => {
      cb.current.onFlash()
      setStage('fever')
    })
    at(T.roll, () => {
      const t0 = performance.now()
      const step = (t: number) => {
        const k = T.rollMs ? Math.min(1, (t - t0) / T.rollMs) : 1
        const e = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2
        if (numRef.current) numRef.current.textContent = String(Math.round(from.level + (to.level - from.level) * e))
        if (k < 1) raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    })
    at(T.done, end)

    const stageEl = stageRef.current
    const layer = layerRef.current
    const flashLayer = flashRef.current
    if (!still && stageEl && layer && flashLayer) {
      const vibrate = (p: number | number[]) => navigator.vibrate?.(p)
      const flash = (frames: Keyframe[], ms: number) =>
        spawn(flashLayer, 'width:100%;height:100%;background:#fff', frames, { duration: ms, easing: 'ease-out' })
      const reel = (i: number) => center(root.querySelectorAll('[data-reel]')[i])

      // 1. 暗転と予兆。鼓動ごとに赤い縁が脈打ち、画面が揺れる
      at(100, () => sound?.siren(1.6))
      T.beats.forEach((b) =>
        at(b, () => {
          spawn(layer, 'width:100%;height:100%;box-shadow:inset 0 0 90px 26px rgb(255 0 40 / 0.85)', [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0 }], { duration: 500 })
          shake(stageEl, 7, 280)
          sound?.heart()
          vibrate([40, 140, 60])
        }),
      )
      // 2. カットイン
      for (const c of [T.cutA, T.cutB])
        at(c, () => {
          flash([{ opacity: 0.85 }, { opacity: 0 }], 320)
          shake(stageEl, 16, 450)
          sound?.kyuin()
          sound?.slam()
          vibrate([30, 30, 90])
        })
      // 3. リール。最後の1本はテンパイのあとゆっくり回り、遅れて止まる
      at(T.spin, () => sound?.ticks((T.stops[2] - T.spin) / 1000, 22))
      at(T.stops[2], () => {
        sound?.reach()
        sound?.ticks((T.stops[3] - T.stops[2]) / 1000, 6)
      })
      T.stops.forEach((s, i) =>
        at(s, () => {
          const p = reel(i)
          const last = i === T.stops.length - 1
          ring(layer, p, last ? '#fff' : 'var(--rb-gold)', last ? 260 : 150)
          burst(layer, p, { n: last ? 30 : 14, colors: last ? RAINBOW : ['var(--rb-gold)', '#fff'], dist: [50, last ? 220 : 110], size: 7, ms: 700, stars: true })
          shake(stageEl, last ? 18 : 9, last ? 500 : 280)
          sound?.gakon(last)
          vibrate(last ? 120 : 50)
        }),
      )
      // 4. 虹。当たりの瞬間に虹が画面を横切り、稲妻のあとで役物が落ちてくる
      at(T.win, () => {
        flash([{ opacity: 0.6 }, { opacity: 0 }], 380)
        sound?.win()
      })
      at(T.land, () => {
        const p = center(crestRef.current!)
        flash([{ opacity: 0.7 }, { opacity: 0 }], 320)
        shake(stageEl, 30, 750)
        ring(layer, p, '#fff', 240)
        ring(layer, p, 'var(--rb-gold)', 380, 120)
        ring(layer, p, '#d94dff', 520, 240)
        burst(layer, p, { n: 40, colors: RAINBOW, dist: [120, 320], size: 9, ms: 1100, stars: true })
        sound?.gakon(true)
        sound?.slam()
        vibrate([200, 60, 120])
        converge(layer, p, 60, T.save - T.land - 100)
      })
      // 5. 白い閃光。ここで転生を保存し、裏で場面を FEVER に差し替える
      at(T.save, () => {
        flash([{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], 1300)
        shake(stageEl, 22, 900)
        sound?.thunder()
        vibrate([100, 50, 300])
      })
      // 6. FEVER
      at(T.fever, () => {
        fx = feverFx(canvasRef.current!)
        fx.set(FEVER)
        fx.payout(center(crestRef.current!))
        sound?.fanfare()
        sound?.coins((T.done - T.fever) / 1000)
      })
      at(T.reveal, () => {
        const t = root.querySelector('[data-rb-new]')!
        const p = center(t)
        burst(layer, p, { n: 30, colors: RAINBOW, dist: [80, 220], size: 8, ms: 1100, stars: true })
        ring(layer, p, '#fff', 220)
        ring(layer, p, 'var(--rb-gold)', 340, 140)
        sound?.kyuin()
        vibrate(40)
      })
    }
    return () => {
      timers.forEach((t) => window.clearTimeout(t))
      cancelAnimationFrame(raf)
      fx?.stop()
      audio?.close().catch(() => {})
    }
    // 段取りは開いたときに1回だけ組む（from・to・T・audio は開いているあいだ変わらない）
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const tap = () => {
    if (stage === 'fever') skipRef.current()
    else if (stage === 'end') cb.current.onClose()
  }
  const fade = (ms: number, delay: number) => anim(`dopa-fade-in ${ms}ms ${delay}ms both`)
  const out = (at: number) => `dopa-fade-out 200ms ${at}ms forwards`

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="転生"
      tabIndex={-1}
      onClick={tap}
      onKeyDown={(e) => {
        if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') tap()
      }}
      className={`dopa-rebirth fixed inset-0 z-[60] touch-none overflow-hidden outline-none select-none ${stage === 'pre' ? '' : 'cursor-pointer'}`}
    >
      <div ref={stageRef} className="absolute inset-0">
        {!still && <div className="rb-void absolute inset-0" style={fade(250, 0)} />}
        {!still && (
          <div className="absolute top-1/2 left-1/2 size-[200vmax] -translate-x-1/2 -translate-y-1/2" style={anim(`dopa-fade-in 300ms ${T.stops[2]}ms both, ${out(T.win)}`)}>
            <div className="rb-reach size-full" style={anim(`dopa-spin 2.5s linear ${T.stops[2]}ms 1`)} />
          </div>
        )}
        <div className="rb-sky absolute inset-0" style={fade(still ? 400 : 1, T.swap)} />
        {!still && <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 size-full" />}

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center px-4 pt-[6dvh] text-center">
          <div className="rb-brush-glow" style={anim(still ? 'dopa-fade-in 600ms both' : `rb-stamp 600ms ${T.fever}ms cubic-bezier(.2,.9,.3,1) both`)}>
            <p
              className="rb-rainbow text-[46px] leading-tight font-black tracking-tight italic [-webkit-text-stroke:1.5px_#1a0030]"
              style={still ? undefined : anim(`rb-bob 700ms ease-in-out ${T.fever + 600}ms infinite alternate`)}
            >
              転生FEVER!!
            </p>
          </div>

          <div ref={crestRef} className="relative isolate mt-4 size-[180px] shrink-0">
            {!still && (
              <>
                <div
                  className="absolute top-1/2 left-1/2 -z-10 size-[200vmax] -translate-x-1/2 -translate-y-1/2"
                  style={fade(600, T.swap)}
                >
                  <div className="rb-rays size-full" style={anim('dopa-spin 9s linear infinite')} />
                </div>
                <div
                  className="absolute top-1/2 left-1/2 -z-10 size-[240px] -translate-x-1/2 -translate-y-1/2"
                  style={anim(`rb-core-out 380ms ${T.save}ms ease-out forwards`)}
                >
                  <div className="rb-core size-full" style={anim(`rb-core-in ${T.save - T.land}ms ${T.land}ms cubic-bezier(.6,0,1,.5) both`)} />
                </div>
              </>
            )}
            <div className="size-full" style={still ? fade(600, 0) : anim(`rb-bob 900ms ease-in-out ${T.swap}ms infinite alternate`)}>
              <div
                className="size-full drop-shadow-[0_0_18px_rgb(242_204_96/0.7)]"
                style={still ? undefined : anim(`rb-drop ${(T.land - T.drop) / 0.78}ms ${T.drop}ms both`)}
              >
                <Crest />
              </div>
            </div>
          </div>

          <div className="mt-8 grid w-full place-items-center">
            {!still && (
              <div aria-hidden className="flex flex-col items-center [grid-area:1/1]" style={anim(`rb-stamp 300ms ${T.spin}ms both, ${out(T.save + 150)}`)}>
                <div className="flex gap-2">
                  {REELS.map((ch, i) => {
                    const stop = T.stops[i]
                    const fast = (end: number) => `rb-spin 400ms linear ${T.spin}ms ${(end - T.spin) / 400}`
                    const spin = i < 3 ? fast(stop) : `${fast(T.stops[2])}, rb-spin 1700ms linear ${T.stops[2]}ms ${(stop - T.stops[2]) / 1700}`
                    return (
                      <div key={ch} className="relative">
                        {i === 3 && (
                          <div className="rb-frame absolute -inset-2" style={anim(`dopa-fade-in 150ms ${T.stops[2]}ms both, ${out(T.win)}`)} />
                        )}
                        <div data-reel className="rb-reel relative h-[104px] w-[74px] overflow-hidden rounded-xl">
                          <div className="absolute inset-x-0 top-0" style={anim(`${spin}, dopa-fade-out 1ms ${stop}ms forwards`)}>
                            <div className="blur-[2px]">
                              {[...STRIP.slice(i * 2), ...STRIP, ...STRIP.slice(0, i * 2)].map((s, j) => (
                                <div key={j} className={`rb-sym grid h-[104px] place-items-center text-[58px] ${s === '7' ? 'rb-sym-7' : ''}`}>
                                  {s}
                                </div>
                              ))}
                            </div>
                          </div>
                          <div
                            className="absolute inset-0 grid place-items-center"
                            style={anim(`dopa-fade-in 1ms ${stop}ms both, rb-land 320ms ${stop}ms cubic-bezier(.3,.9,.4,1) both`)}
                          >
                            <span className="rb-sym text-[64px] [grid-area:1/1]">{ch}</span>
                            <span className="rb-rainbow text-[64px] leading-none font-black [grid-area:1/1]" style={fade(300, T.win)}>
                              {ch}
                            </span>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
                <div className="rb-brush-glow mt-5" style={anim(`dopa-fade-in 100ms ${T.stops[2]}ms both, ${out(T.win)}`)}>
                  <p
                    className="rb-brush text-[42px] [-webkit-text-stroke:1.5px_#fff3c0]"
                    style={anim(`rb-pulse 350ms ease-in-out ${T.stops[2]}ms ${Math.floor((T.win - T.stops[2]) / 350)} alternate`)}
                  >
                    激アツリーチ!!
                  </p>
                </div>
              </div>
            )}

            <div className="flex flex-col items-center [grid-area:1/1]">
              {still && <p className="mb-2 text-[22px] font-black tracking-[0.3em] text-[var(--rb-gold)]">転生確定</p>}
              <p
                className="text-[64px] leading-none font-black tabular-nums [paint-order:stroke_fill] [-webkit-text-stroke:5px_#1a0030] [text-shadow:0_0_24px_rgb(242_204_96/0.8)]"
                style={still ? fade(500, 0) : anim(`rb-stamp 500ms ${T.swap}ms cubic-bezier(.2,.9,.3,1) both`)}
              >
                Lv.<span ref={numRef}>{still ? to.level : from.level}</span>
              </p>
              <div className="mt-14 grid place-items-center">
                <p
                  className="text-[20px] font-bold text-white/80 [grid-area:1/1]"
                  style={still ? anim(`dopa-fade-out 600ms ${T.shatter}ms both`) : fade(400, T.swap + 200)}
                >
                  {shards.map((s, i) => (
                    <span
                      key={i}
                      className="inline-block"
                      style={
                        still
                          ? undefined
                          : ({
                              '--dx': `${s.dx}px`,
                              '--dy': `${s.dy}px`,
                              '--r': `${s.r}deg`,
                              animation: `rb-shatter 900ms ${T.shatter + i * 45}ms cubic-bezier(.4,0,.9,.6) both`,
                            } as CSSProperties)
                      }
                    >
                      {s.ch}
                    </span>
                  ))}
                </p>
                <div className="relative isolate grid place-items-center [grid-area:1/1]">
                  {!still && (
                    <div className="absolute top-1/2 left-1/2 -z-10 size-[200px] -translate-x-1/2 -translate-y-1/2" style={fade(600, T.reveal)}>
                      <div className="rb-halo size-full" style={anim('dopa-spin 2.4s linear infinite')} />
                    </div>
                  )}
                  <div className="[filter:drop-shadow(0_0_2px_#000)_drop-shadow(0_0_10px_#000)]">
                    <p
                      data-rb-new
                      className="rb-rainbow text-[40px] leading-tight font-black [-webkit-text-stroke:1.5px_#1a0030]"
                      style={anim(still ? `dopa-fade-in 700ms ${T.reveal}ms both` : `rb-reveal 900ms ${T.reveal}ms cubic-bezier(.2,.8,.3,1.2) both`)}
                    >
                      {to.title}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {!still && (
          <div aria-hidden>
            <div className="rb-frame pointer-events-none absolute inset-0" style={fade(300, T.win)} />
            <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-65">
              <div className="rb-sweep absolute inset-0" style={anim(`rb-sweep 900ms ${T.win}ms ease-in-out both`)} />
            </div>
            <svg className="pointer-events-none absolute inset-0 size-full" aria-hidden>
              <defs>
                <linearGradient id="rb-bolt" x1="0" y1="0" x2="0" y2="1">
                  {RAINBOW.map((c, i) => (
                    <stop key={c} offset={i / (RAINBOW.length - 1)} stopColor={c} />
                  ))}
                </linearGradient>
              </defs>
              {bolts.map((d, i) => (
                <g key={i} style={anim(`rb-bolt 450ms ${T.win + 120 + i * 160}ms ease-out both`)}>
                  <path d={d} stroke="url(#rb-bolt)" strokeWidth="14" strokeOpacity="0.35" fill="none" strokeLinejoin="round" />
                  <path d={d} stroke="url(#rb-bolt)" strokeWidth="6" fill="none" strokeLinejoin="round" />
                  <path d={d} stroke="#fff" strokeWidth="2" fill="none" strokeLinejoin="round" />
                </g>
              ))}
            </svg>

            {[
              { top: '22%', rot: -14, from: '-100%', at: 120, dir: 'normal' },
              { top: '70%', rot: 12, from: '100%', at: 320, dir: 'reverse' },
            ].map((t) => (
              <div key={t.top} className="pointer-events-none absolute -inset-x-[20%]" style={{ top: t.top, rotate: `${t.rot}deg` }}>
                <div
                  className="rb-tape"
                  style={{ '--from': t.from, animation: `rb-slide 260ms ${t.at}ms cubic-bezier(.2,.9,.3,1.1) both, ${out(T.cutA - 60)}` } as CSSProperties}
                >
                  <div className="overflow-hidden py-1">
                    <p
                      className="flex w-max text-[26px] font-black tracking-wider whitespace-pre text-white italic [text-shadow:0_0_10px_#ff0]"
                      style={anim(`rb-run 1600ms linear 0ms 2 ${t.dir}`)}
                    >
                      <span>{TAPE}</span>
                      <span>{TAPE}</span>
                    </p>
                  </div>
                </div>
              </div>
            ))}

            {[
              { at: T.cutA, out: T.cutB - 80, text: '激熱', size: 'text-[132px]', rot: -9, from: '-120%' },
              { at: T.cutB, out: T.spin - 80, text: '転生確定', size: 'text-[84px]', rot: 8, from: '120%' },
            ].map((c) => (
              <div key={c.text} className="pointer-events-none absolute -inset-x-[15%] top-1/2 h-[230px] -translate-y-1/2" style={{ rotate: `${c.rot}deg` }}>
                <div
                  className="rb-cut relative size-full overflow-hidden"
                  style={
                    {
                      '--from': c.from,
                      animation: `rb-slam 240ms ${c.at}ms cubic-bezier(.2,.9,.3,1) both, rb-slash-out 220ms ${c.out}ms cubic-bezier(.6,0,1,.4) forwards`,
                    } as CSSProperties
                  }
                >
                  <div
                    className="rb-speed absolute inset-y-0 left-0 w-[calc(100%+230px)]"
                    style={anim(`rb-speed 260ms linear ${c.at}ms ${Math.ceil((c.out - c.at) / 260)}`)}
                  />
                  <div className="rb-brush-glow relative grid h-full place-items-center">
                    <p className={`rb-brush ${c.size}`} style={anim(`rb-stamp 380ms ${c.at + 100}ms cubic-bezier(.2,.9,.3,1) both`)}>
                      {c.text}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        <div ref={layerRef} className="pointer-events-none absolute inset-0" aria-hidden />
      </div>

      <p
        className="pointer-events-none absolute inset-x-0 bottom-[7dvh] text-center text-[13px] font-bold text-white/80 [text-shadow:0_1px_3px_#000]"
        style={fade(500, still ? T.done : T.swap + 400)}
      >
        {stage === 'end' ? 'タップで閉じる' : 'タップでスキップ'}
      </p>
      <p className="sr-only" role="status">
        {stage === 'end' ? `転生しました。Lv.${to.level}「${to.title}」から始まります` : ''}
      </p>
      <div ref={flashRef} className="pointer-events-none absolute inset-0" aria-hidden />
    </div>
  )
}
