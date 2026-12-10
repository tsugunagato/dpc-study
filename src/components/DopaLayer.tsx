import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { BookMarked, Check, Star } from 'lucide-react'
import { BONUS_RATE, BONUS_TIMES, levelOf, useDopaReborn, useDopaTerms, useDopaXp, xpFor } from '@/lib/dopa'
import { href } from '@/lib/router'
import { cn } from '@/lib/utils'
import { burst, confetti, edgeGlow, floater, orb, ring, stamp, type Pt } from './dopa-fx'

/**
 * 読んだと数える要素。中に別の対象を含む要素（li の中の p を二重に数えないため）と、
 * 図の中のラベル、出典欄（data-dopa-skip）は数えない
 */
const TARGETS = 'p, li, figcaption, [data-slot="alert-description"]'
const counts = (el: Element) =>
  !el.closest('nav, footer, [data-dopa-skip]') &&
  !(el.tagName !== 'FIGCAPTION' && el.closest('figure')) &&
  !el.querySelector(TARGETS) &&
  !!el.textContent?.trim()
const SECTION = 'section[id^="sec-"]'
/** 一度に読んだ要素のうち、演出を出すのは先頭からこの数まで */
const MAX_FX_PER_BATCH = 6
/** HUD の数字の弾みと光の筋の最短間隔。続けて読んでも毎秒2〜3回より速く脈打たないように */
const HUD_HIT_GAP = 400
/** コンボが続く時間。直前に読んだ文字数が多いほど長く待つ */
const comboWindow = (chars: number) => Math.min(60_000, 15_000 + chars * 80)
const COMBO_SHOW = 3

type Toast = { id: number; kind: 'bonus' | 'term' | 'section'; title: string; sub?: string; ms: number }
type Card =
  | { id: number; kind: 'level'; level: number; title: string; note?: string }
  | { id: number; kind: 'result'; sub?: string; stats: { label: string; value: number; total?: number }[] }
type SectionCount = { total: number; read: number; chars: number; readChars: number }

const icons = { bonus: Star, term: BookMarked, section: Check }
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()
const fmt = (n: number) => Math.round(n).toLocaleString('ja-JP')
const center = (el: Element): Pt => {
  const r = el.getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
}
let lastId = 0
const uid = () => ++lastId
/** StrictMode で効果が2回走っても、祝いの演出は1回だけ出す */
const fired = new Set<number>()

/** ドパガキモードの表示一式。オンのときだけ描画する */
export function DopaLayer({ path }: { path: string }) {
  const [xp, setXp] = useDopaXp()
  const [terms, setTerms] = useDopaTerms()
  const [reborn] = useDopaReborn()
  const [toasts, setToasts] = useState<Toast[]>([])
  const [cards, setCards] = useState<Card[]>([])
  const [bar, setBar] = useState<{ progress: number; ticks: number[] } | null>(null)
  const [brimFrom, setBrimFrom] = useState<number | null>(null)
  const lv = levelOf(xp, reborn)
  const [, top, sub] = path.split('/')
  const chapter = top === 'learn' ? sub : undefined

  const fxRef = useRef<HTMLDivElement>(null)
  const hudRef = useRef<HTMLAnchorElement>(null)
  const shineRef = useRef<HTMLSpanElement>(null)
  const numRef = useRef<HTMLSpanElement>(null)
  const comboRef = useRef<HTMLDivElement>(null)
  const comboNumRef = useRef<HTMLSpanElement>(null)

  // 観測のコールバックから、描画をまたいで最新の用語一覧を読む
  const termsRef = useRef(terms)
  useLayoutEffect(() => {
    termsRef.current = terms
  }, [terms])

  const pushToast = useCallback((t: Omit<Toast, 'id'>) => {
    const id = uid()
    setToasts((all) => [...all, { ...t, id }].slice(-3))
    window.setTimeout(() => setToasts((all) => all.filter((x) => x.id !== id)), t.ms)
  }, [])
  const pushCard = useCallback((c: Card) => setCards((all) => [...all, c]), [])
  const doneCard = useCallback((id: number) => setCards((all) => all.filter((c) => c.id !== id)), [])

  // HUD の数字をはずませ、経験値のバーに光の筋を走らせる
  const lastHit = useRef(0)
  const hudHit = useCallback(() => {
    const now = performance.now()
    if (reduced() || now - lastHit.current < HUD_HIT_GAP) return
    lastHit.current = now
    numRef.current?.parentElement?.animate(
      [{ transform: 'scale(1)' }, { transform: 'scale(1.35)', offset: 0.35 }, { transform: 'scale(1)' }],
      { duration: 340, easing: 'ease-out' },
    )
    shineRef.current?.animate(
      [
        { transform: 'translateX(-100%)', opacity: 0 },
        { opacity: 1, offset: 0.2 },
        { transform: 'translateX(400%)', opacity: 0 },
      ],
      { duration: 650, easing: 'ease-out' },
    )
  }, [])

  // 画面を開くたびに数え直す。同じ画面の中では1要素1回だけ
  useEffect(() => {
    setBar(null)
    const main = document.querySelector('main')
    const layer = fxRef.current
    if (!main || !layer) return
    const chars = new Map<Element, number>()
    const seen = new WeakSet<Element>()
    const sections = new Map<Element, SectionCount>()
    const allTerms = new Set<string>()
    let readChars = 0
    let gotXp = 0
    let finished = false
    let combo = 0
    let comboTimer = 0
    let lastGlow = 0
    let lastPop = 0

    // 読む間隔が空かずに続いた要素の数。経験値は増やさず、表示だけ
    const bumpCombo = (n: number, chars: number) => {
      combo += n
      window.clearTimeout(comboTimer)
      comboTimer = window.setTimeout(() => {
        combo = 0
        if (comboRef.current) comboRef.current.style.opacity = '0'
      }, comboWindow(chars))
      const el = comboRef.current
      if (!el || combo < COMBO_SHOW) return
      comboNumRef.current!.textContent = String(combo)
      el.style.opacity = '1'
      el.style.scale = String(1 + Math.min(combo, 30) * 0.015)
      if (!reduced() && performance.now() - lastPop >= HUD_HIT_GAP) {
        lastPop = performance.now()
        el.animate([{ transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 300, easing: 'cubic-bezier(.3,1.6,.5,1)' })
      }
    }

    const refreshBar = () => {
      if (!chapter || sections.size === 0) return
      const list = [...sections.values()]
      const total = list.reduce((a, s) => a + s.chars, 0)
      let acc = 0
      setBar({
        progress: list.reduce((a, s) => a + s.readChars, 0) / total,
        ticks: list.slice(0, -1).map((s) => (acc += s.chars) / total),
      })
    }

    const onRead = (read: IntersectionObserverEntry[]) => {
      const gains = read.map((e) => {
        const bonus = Math.random() < BONUS_RATE
        const n = chars.get(e.target) ?? 0
        return { e, n, bonus, xp: xpFor(n) * (bonus ? BONUS_TIMES : 1) }
      })
      const sum = gains.reduce((a, g) => a + g.xp, 0)
      setXp((v) => v + sum)
      gotXp += sum
      const cleared: { sec: Element; last: Element }[] = []
      for (const g of gains) {
        readChars += g.n
        if (g.bonus) {
          pushToast({ kind: 'bonus', title: `ボーナス！ ×${BONUS_TIMES} +${g.xp} XP`, ms: 2800 })
          navigator.vibrate?.(8)
        }
        const sec = g.e.target.closest(SECTION)
        const s = sec && sections.get(sec)
        if (!s) continue
        s.read++
        s.readChars += g.n
        if (s.read === s.total) {
          cleared.push({ sec, last: g.e.target })
          pushToast({ kind: 'section', title: '節クリア', sub: sec.querySelector('h2')?.textContent ?? undefined, ms: 2800 })
        }
      }
      bumpCombo(gains.length, gains.reduce((a, g) => a + g.n, 0))
      refreshBar()
      if (chapter && !finished && sections.size > 0 && [...sections.values()].every((s) => s.read === s.total)) {
        finished = true
        const got = (termsRef.current[chapter] ?? []).filter((w) => allTerms.has(w)).length
        pushCard({
          id: uid(),
          kind: 'result',
          sub: main.querySelector('h1')?.textContent ?? undefined,
          stats: [
            { label: '読んだ文字数', value: readChars },
            { label: '獲得XP', value: gotXp },
            { label: '集めた用語', value: got, total: allTerms.size },
          ],
        })
      }
      if (reduced()) {
        hudHit()
        return
      }
      const primary = token('--primary')
      const gold = token('--dopa-gold')
      const hud = numRef.current?.getBoundingClientRect()
      const shown = gains.slice(0, MAX_FX_PER_BATCH)
      // 「+N XP」は段落の下端に出す。重なるものは上に1つずつずらし、上にはみ出したら全体を下げる
      const ys = shown.map(({ e }) => Math.min(Math.max(e.target.getBoundingClientRect().bottom - 30, 130), window.innerHeight - 190))
      for (let i = ys.length - 2; i >= 0; i--) ys[i] = Math.min(ys[i], ys[i + 1] - 36)
      const under = Math.max(0, 130 - ys[0])
      for (let i = 0; i < ys.length; i++) ys[i] += under
      shown.forEach(({ e, bonus, xp }, i) => {
        const delay = i * 120
        const tint = token(bonus ? '--dopa-gold-soft' : '--dopa-tint')
        e.target.animate(
          [
            { backgroundColor: tint, boxShadow: `0 0 0 5px ${tint}`, borderRadius: '4px' },
            { backgroundColor: 'transparent', boxShadow: '0 0 0 5px transparent', borderRadius: '4px' },
          ],
          { duration: 1400, delay, easing: 'ease-out' },
        )
        const right = Math.min(e.target.getBoundingClientRect().right, window.innerWidth - 12)
        const y = ys[i]
        const p = { x: right - 36, y: y + 14 }
        floater(layer, { x: right, y }, bonus ? `×${BONUS_TIMES} BONUS +${xp} XP` : `+${xp} XP`, bonus, delay)
        if (bonus) {
          burst(layer, p, { n: 16, colors: [gold, 'var(--dopa-gold)'], dist: [50, 110], size: 7, ms: 850, delay, stars: true })
          ring(layer, p, gold, 100, delay)
          if (performance.now() - lastGlow > 1500) {
            lastGlow = performance.now()
            edgeGlow(layer)
          }
        } else {
          burst(layer, p, { n: 8, colors: [primary], dist: [26, 54], size: 5, ms: 560, delay })
        }
        if (hud) {
          orb(layer, p, { x: hud.left + hud.width / 2, y: hud.top + hud.height / 2 }, bonus ? gold : primary, delay + 150, hudHit)
        } else hudHit()
      })
      for (const { sec, last } of cleared) {
        const h = sec.querySelector('h2')?.getBoundingClientRect()
        const p =
          h && h.top > 110 && h.bottom < window.innerHeight - 80
            ? { x: Math.min(h.right, window.innerWidth - 70) - 40, y: h.top + h.height / 2 }
            : { x: window.innerWidth / 2, y: Math.min(Math.max(center(last).y, 170), window.innerHeight - 200) }
        stamp(layer, p)
      }
    }

    const onTerms = (words: string[]) => {
      if (!chapter) return
      const have = termsRef.current[chapter] ?? []
      const fresh = [...new Set(words)].filter((w) => !have.includes(w))
      if (fresh.length === 0) return
      const next = [...have, ...fresh]
      termsRef.current = { ...termsRef.current, [chapter]: next }
      setTerms((all) => ({ ...all, [chapter]: [...new Set([...(all[chapter] ?? []), ...fresh])] }))
      pushToast({
        kind: 'term',
        title: `用語ゲット：${fresh[0]}${fresh.length > 1 ? ` ほか${fresh.length - 1}語` : ''}`,
        sub: `この章 ${next.filter((w) => allTerms.has(w)).length}/${allTerms.size}`,
        ms: 2600,
      })
    }

    const io = new IntersectionObserver(
      (entries) => {
        const read: IntersectionObserverEntry[] = []
        const words: string[] = []
        for (const e of entries) {
          if (!e.isIntersecting || seen.has(e.target)) continue
          // 6割以上見えたか、長い段落なら末尾まで画面に入ったら読んだとみなす
          const end = e.rootBounds != null && e.boundingClientRect.bottom <= e.rootBounds.bottom
          if (e.intersectionRatio < 0.6 && !end) continue
          seen.add(e.target)
          io.unobserve(e.target)
          if (e.target.tagName === 'STRONG') words.push(e.target.textContent!.trim())
          else read.push(e)
        }
        // 用語を先に数えて、章の結果に含める
        if (words.length > 0) onTerms(words)
        if (read.length > 0) onRead(read)
      },
      // 下のメニューに隠れる部分は見えていないものとして扱う
      { rootMargin: '0px 0px -12% 0px', threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] },
    )
    const scan = () => {
      let added = false
      main.querySelectorAll(TARGETS).forEach((el) => {
        if (chars.has(el) || !counts(el)) return
        const n = el.textContent!.trim().length
        chars.set(el, n)
        io.observe(el)
        added = true
        const sec = el.closest(SECTION)
        if (!sec) return
        const s = sections.get(sec) ?? { total: 0, read: 0, chars: 0, readChars: 0 }
        s.total++
        s.chars += n
        sections.set(sec, s)
      })
      if (chapter) {
        main.querySelectorAll(`${SECTION} strong`).forEach((el) => {
          const w = el.textContent?.trim()
          if (chars.has(el) || !w) return
          chars.set(el, 0)
          allTerms.add(w)
          io.observe(el)
        })
      }
      if (added) refreshBar()
    }
    scan()
    const mo = new MutationObserver(scan)
    mo.observe(main, { childList: true, subtree: true })
    return () => {
      io.disconnect()
      mo.disconnect()
      window.clearTimeout(comboTimer)
      if (comboRef.current) comboRef.current.style.opacity = '0'
    }
  }, [path, chapter, setXp, setTerms, pushToast, pushCard, hudHit])

  // レベルが上がったら祝う。少しのあいだ経験値のバーを満タンで見せてから次のレベルに移る
  // 転生やリセットで下がったときは祝わない
  const prevLevel = useRef(lv.level)
  useEffect(() => {
    const from = prevLevel.current
    prevLevel.current = lv.level
    if (lv.level <= from) return
    const note = lv.canRebirth ? '転生できるようになりました' : lv.goal ? '到達点にたどり着きました' : undefined
    pushCard({ id: uid(), kind: 'level', level: lv.level, title: lv.title, note })
    navigator.vibrate?.(8)
    setBrimFrom(from)
    const t = window.setTimeout(() => setBrimFrom(null), 1200)
    return () => window.clearTimeout(t)
  }, [lv.level, lv.title, lv.canRebirth, lv.goal, pushCard])

  // XP の数字は React を通さずに書き換えて、毎フレームの再描画を避ける
  const shown = useRef(xp)
  useLayoutEffect(() => {
    const el = numRef.current
    if (!el) return
    const from = shown.current
    if (from === xp || reduced()) {
      shown.current = xp
      el.textContent = fmt(xp)
      return
    }
    const t0 = performance.now()
    let raf = 0
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / 450)
      shown.current = from + (xp - from) * (1 - (1 - k) ** 3)
      el.textContent = fmt(shown.current)
      if (k < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [xp])

  const fill = brimFrom != null ? 1 : Math.max(0.03, lv.progress)

  return (
    <>
      {bar && (
        <div className="pointer-events-none fixed inset-x-0 top-12 z-[15] h-[3px] bg-muted" aria-hidden>
          <div
            className="h-full origin-left bg-primary transition-transform duration-700 ease-out motion-reduce:transition-none"
            style={{ transform: `scaleX(${bar.progress})` }}
          />
          {bar.ticks.map((x) => (
            <span key={x} className="absolute top-0 h-full w-0.5 bg-background" style={{ left: `${x * 100}%` }} />
          ))}
        </div>
      )}
      <div ref={fxRef} className="pointer-events-none fixed inset-0 z-[26] overflow-hidden" aria-hidden />
      {/* ヘッダ（高さ48px）と章の進み具合のバー（3px）の下、右上に置く */}
      <div className="pointer-events-none fixed top-[calc(3rem+3px+0.5rem)] right-3 z-[25] flex flex-col items-end gap-2">
        <div className="relative">
          <div
            ref={comboRef}
            className="absolute top-1/2 right-full mr-2 -translate-y-1/2 origin-right whitespace-nowrap rounded-full border border-primary/40 bg-card/95 px-2.5 py-0.5 text-primary italic opacity-0 shadow-sm transition-opacity duration-500"
            aria-hidden
          >
            <span ref={comboNumRef} className="text-[17px] font-black tabular-nums" />
            <span className="ml-1 text-[10px] font-black tracking-wider">COMBO</span>
          </div>
          {/* HUD だけは押せる。レベルと称号、転生のページへ */}
          <a
            ref={hudRef}
            href={href('/dopa')}
            aria-label={`ドパガキモード：${reborn ? '転生後 ' : ''}Lv.${lv.level} ${lv.title}${lv.canRebirth ? '、転生できます' : ''}（レベルと称号を見る）`}
            className="pointer-events-auto block w-[156px] rounded-2xl border bg-card/95 px-3 py-2 shadow-md transition-colors hover:border-primary/50"
          >
            <p className="flex items-baseline gap-1.5 leading-none">
              <span className="text-[13px] font-black text-primary tabular-nums">Lv.{lv.level}</span>
              {reborn && (
                <span className="shrink-0 self-center rounded-sm bg-[var(--dopa-reborn)] px-1 py-0.5 text-[9px] leading-none font-bold text-card">
                  転生
                </span>
              )}
              <span className="truncate text-[11px] text-muted-foreground">{lv.title}</span>
            </p>
            <div className="mt-1.5 flex items-center gap-2">
              {lv.max ? (
                <span className="dopa-title flex-1 text-[12px] leading-none font-black tracking-[0.2em] italic">MAX</span>
              ) : (
                <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                  <div
                    key={brimFrom ?? lv.level}
                    className={cn(
                      'h-full origin-left rounded-full bg-gradient-to-r to-[var(--dopa-gold)] transition-transform duration-700 ease-out motion-reduce:transition-none',
                      reborn ? 'from-[var(--dopa-reborn)]' : 'from-primary',
                    )}
                    style={{ transform: `scaleX(${fill})` }}
                  />
                  <span
                    ref={shineRef}
                    className="absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-transparent via-white/80 to-transparent opacity-0"
                  />
                </div>
              )}
              <span className="inline-block text-[11px] leading-none font-bold tabular-nums">
                <span ref={numRef} /> XP
              </span>
            </div>
            {lv.max && (
              <p className="mt-1.5 text-[10px] leading-none font-bold text-[var(--dopa-gold)]">
                {lv.canRebirth ? '転生できます ›' : '到達点'}
              </p>
            )}
          </a>
        </div>
        {toasts.map((t) => (
          <ToastCard key={t.id} toast={t} />
        ))}
      </div>
      {cards[0] && <Celebration key={cards[0].id} card={cards[0]} fx={fxRef} hud={hudRef} onDone={doneCard} />}
    </>
  )
}

function ToastCard({ toast: t }: { toast: Toast }) {
  const Icon = icons[t.kind]
  const gold = t.kind === 'bonus'
  return (
    <div
      role="status"
      className={cn(
        'dopa-toast relative max-w-[240px] overflow-hidden rounded-xl bg-card px-3 py-2',
        gold ? 'dopa-sweep border-2 border-[var(--dopa-gold)] shadow-[0_0_16px_var(--dopa-glow)]' : 'border shadow-md',
      )}
      style={{ animationDuration: `${t.ms}ms` }}
    >
      <p className={cn('flex items-center gap-1.5 text-[13px] font-black', gold ? 'text-[var(--dopa-gold)]' : 'text-primary')}>
        <Icon className={cn('size-4 shrink-0', gold && 'fill-current')} aria-hidden />
        <span className="truncate">{t.title}</span>
      </p>
      {t.sub && <p className="mt-0.5 truncate text-[12px] text-muted-foreground">{t.sub}</p>}
    </div>
  )
}

/** レベルアップと章の結果。画面の中央に大きく出す */
function Celebration({
  card,
  fx,
  hud,
  onDone,
}: {
  card: Card
  fx: React.RefObject<HTMLDivElement | null>
  hud: React.RefObject<HTMLElement | null>
  onDone: (id: number) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const nums = useRef<(HTMLElement | null)[]>([])
  const level = card.kind === 'level'

  useEffect(() => {
    const el = ref.current
    const layer = fx.current
    if (!el || !layer) return
    const still = reduced()
    if (!still && !fired.has(card.id)) {
      fired.add(card.id)
      const p = center(el)
      const colors = ['var(--primary)', 'var(--dopa-gold)']
      burst(layer, p, { n: level ? 28 : 20, colors, dist: [100, 190], size: 8, ms: 1000, delay: 120, stars: true })
      ring(layer, p, token('--primary'), 160, 80)
      if (!level) confetti(layer)
    }
    // 章の結果の数字は0から数え上げる
    let raf = 0
    if (card.kind === 'result') {
      const t0 = performance.now()
      const step = (t: number) => {
        const k = still ? 1 : Math.min(1, Math.max(0, (t - t0 - 300) / 1300))
        const e = 1 - (1 - k) ** 3
        card.stats.forEach((s, i) => {
          const n = nums.current[i]
          if (n) n.textContent = fmt(s.value * e)
        })
        if (k < 1) raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    }
    let out: Animation | undefined
    const t = window.setTimeout(
      () => {
        if (still) return onDone(card.id)
        const h = hud.current
        if (level && h) {
          // HUD へ吸い込まれるように縮んで飛び、着いたら HUD が一度だけ光る
          const a = el.getBoundingClientRect()
          const b = h.getBoundingClientRect()
          const dx = b.left + b.width / 2 - (a.left + a.width / 2)
          const dy = b.top + b.height / 2 - (a.top + a.height / 2)
          out = el.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(0.12)`, opacity: 0.2 }], {
            duration: 520,
            easing: 'cubic-bezier(.55,0,.8,.45)',
            fill: 'forwards',
          })
          out.finished.then(
            () => {
              const c = token('--primary')
              h.animate(
                [
                  { boxShadow: `0 0 0 0 ${c}, 0 0 18px 2px ${c}` },
                  { boxShadow: '0 0 0 14px transparent, 0 0 18px 2px transparent' },
                ],
                { duration: 900, easing: 'ease-out' },
              )
              onDone(card.id)
            },
            () => {},
          )
        } else {
          out = el.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(0.96)' }], { duration: 400, fill: 'forwards' })
          out.finished.then(() => onDone(card.id), () => {})
        }
      },
      // Lv.30 の知らせは読み切れるよう長めに出す
      level ? (card.note ? 3200 : 1900) : 6500,
    )
    return () => {
      window.clearTimeout(t)
      cancelAnimationFrame(raf)
      out?.cancel()
    }
  }, [card, fx, hud, level, onDone])

  return (
    <div className="pointer-events-none fixed inset-0 z-[27] flex items-center justify-center pb-[8dvh]">
      <div ref={ref} className="relative">
        <div className="dopa-rays absolute top-1/2 left-1/2 -z-10 size-[440px] -translate-x-1/2 -translate-y-1/2" aria-hidden />
        <div
          role="status"
          onClick={level ? undefined : () => onDone(card.id)}
          className={cn(
            'dopa-pop flex flex-col items-center rounded-3xl border-2 border-primary/50 bg-card px-7 py-5 text-center shadow-[0_8px_40px_var(--dopa-tint)]',
            !level && 'pointer-events-auto cursor-pointer',
          )}
        >
          {card.kind === 'level' ? (
            <>
              <p className="dopa-title text-[28px] leading-none font-black tracking-wide italic">LEVEL UP!</p>
              <p className="mt-2 text-[44px] leading-none font-black text-primary tabular-nums">Lv.{card.level}</p>
              <p className="mt-2 text-[15px] font-bold">{card.title}</p>
              {card.note && <p className="mt-2 text-[13px] font-black text-[var(--dopa-gold)]">{card.note}</p>}
            </>
          ) : (
            <>
              <p className="dopa-title text-[26px] leading-none font-black tracking-wide italic">CHAPTER CLEAR!</p>
              {card.sub && <p className="mt-2 max-w-[260px] text-[13px] text-muted-foreground">{card.sub}</p>}
              <dl className="mt-4 grid grid-cols-3 gap-4">
                {card.stats.map((s, i) => (
                  <div key={s.label} className="flex flex-col-reverse">
                    <dt className="mt-0.5 text-[10px] text-muted-foreground">{s.label}</dt>
                    <dd className="text-[20px] leading-tight font-black tabular-nums">
                      <span
                        ref={(n) => {
                          nums.current[i] = n
                        }}
                      >
                        0
                      </span>
                      {s.total != null && <span className="text-[13px] text-muted-foreground">/{s.total}</span>}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-[10px] text-muted-foreground">タップで閉じる</p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
