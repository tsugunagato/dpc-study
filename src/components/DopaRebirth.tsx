import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { burst, confetti, ring, spawn, type Pt } from './dopa-fx'

/**
 * 転生の段取り（ms）。CSS のアニメーションの遅れもここから渡して、JS で出す粒と時刻をそろえる。
 * 溜め → 白い閃光（ここで転生を保存する）→ 「転生」の文字 → Lv.30 から Lv.1 へ巻き戻し → 古い称号が砕けて新しい称号 → 閉じられる
 */
const MOTION = { flash: 1700, title: 1750, sub: 2050, roll: 2300, rollMs: 1000, shatter: 2600, reveal: 3400, done: 4600 }
/** 動きを減らす設定のとき。光も粒も出さず、同じ文字を順に浮かび上がらせるだけ */
const STILL = { flash: 0, title: 0, sub: 200, roll: 900, rollMs: 0, shatter: 600, reveal: 900, done: 1600 }

type Who = { level: number; title: string }

const rand = (a: number, b: number) => a + Math.random() * (b - a)
const anim = (s: string): CSSProperties => ({ animation: s })

/** 画面の外から中心へ吸い込まれる光の筋。溜めのあいだに散らして出し、閃光の直前までに届く */
function converge(layer: HTMLElement, c: Pt, n: number, within: number) {
  const R = Math.hypot(window.innerWidth, window.innerHeight) / 2 + 20
  const colors = ['var(--rb-gold)', 'var(--rb-violet)', '#fff']
  for (let i = 0; i < n; i++) {
    const a = rand(0, Math.PI * 2)
    const r = R * rand(0.5, 1)
    const x = c.x + Math.cos(a) * r
    const y = c.y + Math.sin(a) * r
    const rot = (a * 180) / Math.PI + 90
    const ms = rand(600, 900)
    const col = colors[i % colors.length]
    spawn(
      layer,
      `width:3px;height:${rand(14, 32)}px;margin:-12px 0 0 -1.5px;border-radius:2px;background:${col};box-shadow:0 0 8px ${col}`,
      [
        { transform: `translate(${x}px,${y}px) rotate(${rot}deg) scaleY(0.5)`, opacity: 0 },
        { opacity: 1, offset: 0.3 },
        { transform: `translate(${c.x}px,${c.y}px) rotate(${rot}deg) scaleY(1.4)`, opacity: 0.9 },
      ],
      { duration: ms, delay: rand(0, within - ms), easing: 'cubic-bezier(.55,0,1,.45)' },
    )
  }
}

/** 全画面の転生の演出。閃光の瞬間に onFlash で転生を保存し、終わったらタップかキーで閉じる */
export function DopaRebirth({ from, to, onFlash, onClose }: { from: Who; to: Who; onFlash: () => void; onClose: () => void }) {
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const T = still ? STILL : MOTION
  const [done, setDone] = useState(false)
  // 古い称号の1文字ずつの飛び散り方。描画のたびに変わらないよう最初に決める
  const [shards] = useState(() =>
    [...from.title].map((ch) => ({ ch, dx: rand(-140, 140), dy: rand(40, 160), r: rand(-120, 120) })),
  )
  const rootRef = useRef<HTMLDivElement>(null)
  const layerRef = useRef<HTMLDivElement>(null)
  const lvRef = useRef<HTMLParagraphElement>(null)
  const numRef = useRef<HTMLSpanElement>(null)

  // 段取りは最初の1回だけ組む。親が描き直しても時刻をやり直さないよう、コールバックは ref から呼ぶ
  const cb = useRef({ onFlash, onClose })
  useLayoutEffect(() => {
    cb.current = { onFlash, onClose }
  }, [onFlash, onClose])

  useEffect(() => {
    rootRef.current?.focus()
    const timers: number[] = []
    const at = (ms: number, f: () => void) => timers.push(window.setTimeout(f, ms))
    let raf = 0
    at(T.flash, () => {
      cb.current.onFlash()
      if (!still) navigator.vibrate?.([60, 40, 160])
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
    at(T.done, () => setDone(true))
    const layer = layerRef.current
    const lv = lvRef.current
    if (!still && layer && lv) {
      const r = lv.getBoundingClientRect()
      const c = { x: r.left + r.width / 2, y: r.top + r.height / 2 }
      const colors = ['var(--rb-gold)', 'var(--rb-violet)', '#fff']
      // 溜めのあいだ、だんだん間隔が詰まる鼓動
      navigator.vibrate?.([12, 200, 12, 150, 12, 110, 12, 80, 12, 50, 12])
      at(60, () => converge(layer, c, 96, T.flash - 120))
      at(T.title, () => {
        burst(layer, c, { n: 36, colors, dist: [140, 340], size: 9, ms: 1400, stars: true })
        ring(layer, c, 'var(--rb-gold)', 260)
        ring(layer, c, 'var(--rb-violet)', 400, 160)
        ring(layer, c, '#fff', 560, 320)
      })
      at(T.reveal, () => {
        const t = layer.parentElement!.querySelector('[data-rb-new]')!.getBoundingClientRect()
        const p = { x: t.left + t.width / 2, y: t.top + t.height / 2 }
        burst(layer, p, { n: 28, colors, dist: [80, 200], size: 8, ms: 1100, stars: true })
        ring(layer, p, 'var(--rb-gold)', 220)
        confetti(layer, 100)
        lv.animate([{ transform: 'scale(1.45)' }, { transform: 'scale(1)' }], { duration: 500, easing: 'cubic-bezier(.3,1.6,.5,1)' })
        navigator.vibrate?.(30)
      })
    }
    return () => {
      timers.forEach((t) => window.clearTimeout(t))
      cancelAnimationFrame(raf)
    }
    // 段取りは開いたときに1回だけ組む（from・to・T は開いているあいだ変わらない）
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const close = () => done && cb.current.onClose()

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="転生"
      tabIndex={-1}
      onClick={close}
      onKeyDown={(e) => {
        if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') close()
      }}
      className={`dopa-rebirth fixed inset-0 z-[60] touch-none overflow-hidden outline-none select-none ${done ? 'cursor-pointer' : ''}`}
    >
      <div className="rb-sky absolute inset-0" style={anim(`dopa-fade-in ${still ? 400 : 500}ms ease-out both`)} />
      <div className="rb-stars absolute inset-0" style={anim(`dopa-fade-in 1200ms ${T.flash}ms ease-out both`)} />
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 pb-[6dvh] text-center">
        <div className="rb-glow">
          <p
            className="rb-title text-[72px] leading-none font-black tracking-[0.12em]"
            style={anim(still ? 'dopa-fade-in 600ms both' : `rb-title 850ms ${T.title}ms cubic-bezier(.2,.7,.2,1) both`)}
          >
            転生
          </p>
        </div>
        <p
          className="mt-3 text-[13px] font-bold tracking-[0.5em] text-[var(--rb-violet)]"
          style={anim(still ? `dopa-fade-in 600ms ${T.sub}ms both` : `rb-rise 700ms ${T.sub}ms ease-out both`)}
        >
          REINCARNATION
        </p>
        <div className="relative isolate mt-8">
          {!still && (
            <>
              <div
                className="absolute top-1/2 left-1/2 -z-10 size-[200vmax] -translate-x-1/2 -translate-y-1/2"
                style={anim(`rb-settle 1200ms ${T.flash}ms ease-out forwards`)}
              >
                <div className="size-full" style={anim(`rb-charge ${T.flash}ms cubic-bezier(.55,0,1,.45) both`)}>
                  <div className="rb-rays size-full" style={anim('dopa-spin 40s linear infinite')} />
                </div>
              </div>
              <div
                className="absolute top-1/2 left-1/2 -z-10 size-[220px] -translate-x-1/2 -translate-y-1/2"
                style={anim(`rb-core-out 380ms ${T.flash}ms ease-out forwards`)}
              >
                <div className="rb-core size-full" style={anim(`rb-core-in ${T.flash}ms cubic-bezier(.6,0,1,.5) both`)} />
              </div>
            </>
          )}
          <p
            ref={lvRef}
            className="text-[60px] leading-none font-black tabular-nums [text-shadow:0_0_24px_rgb(165_180_252/0.7)]"
            style={anim(`dopa-fade-in 500ms ${still ? 0 : 250}ms both`)}
          >
            Lv.<span ref={numRef}>{still ? to.level : from.level}</span>
          </p>
        </div>
        <div className="mt-5 grid place-items-center">
          <p
            className="text-[20px] font-bold text-white/75 [grid-area:1/1]"
            style={still ? anim(`dopa-fade-out 600ms ${T.shatter}ms both`) : anim(`dopa-fade-in 500ms 250ms both`)}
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
          <div className="flex flex-col items-center [grid-area:1/1]">
            <p
              data-rb-new
              className="text-[30px] leading-tight font-black text-[var(--rb-gold)] [text-shadow:0_0_18px_rgb(242_204_96/0.6)]"
              style={anim(
                still ? `dopa-fade-in 700ms ${T.reveal}ms both` : `rb-reveal 900ms ${T.reveal}ms cubic-bezier(.2,.8,.3,1.2) both`,
              )}
            >
              {to.title}
            </p>
            <span
              className="mt-2 h-px w-40 bg-gradient-to-r from-transparent via-[var(--rb-gold)] to-transparent"
              style={anim(still ? `dopa-fade-in 700ms ${T.reveal}ms both` : `rb-line 900ms ${T.reveal + 150}ms ease-out both`)}
            />
          </div>
        </div>
        <p className="mt-10 text-[12px] text-white/60" style={anim(`dopa-fade-in 600ms ${T.done}ms both`)}>
          タップで閉じる
        </p>
        <p className="sr-only" role="status">
          {done ? `転生しました。Lv.${to.level}「${to.title}」から始まります` : ''}
        </p>
      </div>
      <div ref={layerRef} className="pointer-events-none absolute inset-0" aria-hidden />
      {!still && <div className="pointer-events-none absolute inset-0 bg-white" style={anim(`rb-flash 1100ms ${T.flash - 160}ms ease-out both`)} />}
    </div>
  )
}
