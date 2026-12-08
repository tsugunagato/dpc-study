import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { BookMarked, Check, Sparkles, Star, Trophy } from 'lucide-react'
import { BONUS_RATE, BONUS_TIMES, levelOf, useDopaTerms, useDopaXp, xpFor } from '@/lib/dopa'
import { cn } from '@/lib/utils'

/**
 * 読んだと数える要素。中に別の対象を含む要素（li の中の p を二重に数えないため）と、
 * 図の中のラベルは数えない
 */
const TARGETS = 'p, li, figcaption, [data-slot="alert-description"]'
const counts = (el: Element) =>
  !el.closest('nav, footer') &&
  !(el.tagName !== 'FIGCAPTION' && el.closest('figure')) &&
  !el.querySelector(TARGETS) &&
  !!el.textContent?.trim()
const SECTION = 'section[id^="sec-"]'
const MAX_FLOATERS = 5

type Floater = { id: number; xp: number; bonus: boolean; right: number; top: number; delay: number }
type Toast = {
  id: number
  kind: 'level' | 'bonus' | 'term' | 'section' | 'result'
  title: string
  sub?: string
  stats?: [string, string][]
  ms: number
}
type SectionCount = { total: number; read: number; chars: number; readChars: number }

const icons = { level: Sparkles, bonus: Star, term: BookMarked, section: Check, result: Trophy }
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const fmt = (n: number) => Math.round(n).toLocaleString('ja-JP')
let lastId = 0
const uid = () => ++lastId

/** ドパガキモードの表示一式。オンのときだけ描画する */
export function DopaLayer({ path }: { path: string }) {
  const [xp, setXp] = useDopaXp()
  const [terms, setTerms] = useDopaTerms()
  const [floaters, setFloaters] = useState<Floater[]>([])
  const [toasts, setToasts] = useState<Toast[]>([])
  const [bar, setBar] = useState<{ progress: number; ticks: number[] } | null>(null)
  const [confetti, setConfetti] = useState(0)
  const [brimFrom, setBrimFrom] = useState<number | null>(null)
  const lv = levelOf(xp)
  const [, top, sub] = path.split('/')
  const chapter = top === 'learn' ? sub : undefined

  // 観測のコールバックから、描画をまたいで最新の用語一覧を読む
  const termsRef = useRef(terms)
  useLayoutEffect(() => {
    termsRef.current = terms
  }, [terms])

  const pushToast = useCallback((t: Omit<Toast, 'id'>) => {
    const id = uid()
    // 3枚まで。あふれたら古いものから消すが、章の結果は残す
    setToasts((all) => {
      const next = [...all, { ...t, id }]
      while (next.length > 3) next.splice(Math.max(0, next.findIndex((x) => x.kind !== 'result')), 1)
      return next
    })
    window.setTimeout(() => setToasts((all) => all.filter((x) => x.id !== id)), t.ms)
  }, [])

  // 画面を開くたびに数え直す。同じ画面の中では1要素1回だけ
  useEffect(() => {
    setBar(null)
    const main = document.querySelector('main')
    if (!main) return
    const chars = new Map<Element, number>()
    const seen = new WeakSet<Element>()
    const sections = new Map<Element, SectionCount>()
    const allTerms = new Set<string>()
    let readChars = 0
    let gotXp = 0
    let finished = false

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
      for (const g of gains) {
        readChars += g.n
        if (g.bonus) {
          pushToast({ kind: 'bonus', title: `ボーナス！ +${g.xp} XP`, ms: 2600 })
          navigator.vibrate?.(8)
        }
        const sec = g.e.target.closest(SECTION)
        const s = sec && sections.get(sec)
        if (!s) continue
        s.read++
        s.readChars += g.n
        if (s.read === s.total) {
          pushToast({ kind: 'section', title: '節クリア', sub: sec.querySelector('h2')?.textContent ?? undefined, ms: 2600 })
        }
      }
      refreshBar()
      if (chapter && !finished && sections.size > 0 && [...sections.values()].every((s) => s.read === s.total)) {
        finished = true
        const got = (termsRef.current[chapter] ?? []).filter((w) => allTerms.has(w)).length
        pushToast({
          kind: 'result',
          title: '章を読み終えた',
          sub: main.querySelector('h1')?.textContent ?? undefined,
          stats: [
            ['読んだ文字数', fmt(readChars)],
            ['獲得XP', fmt(gotXp)],
            ['集めた用語', `${got}/${allTerms.size}`],
          ],
          ms: 6000,
        })
        if (!reduced()) {
          setConfetti(uid())
          window.setTimeout(() => setConfetti(0), 7600)
        }
      }
      if (reduced()) return
      const tint = getComputedStyle(document.documentElement)
      const added = gains.map(({ e, bonus, xp }, i) => {
        const c = tint.getPropertyValue(bonus ? '--dopa-gold-soft' : '--dopa-tint')
        e.target.animate(
          [
            { backgroundColor: c, boxShadow: `0 0 0 4px ${c}`, borderRadius: '4px' },
            { backgroundColor: 'transparent', boxShadow: '0 0 0 4px transparent', borderRadius: '4px' },
          ],
          { duration: 1400, delay: i * 120, easing: 'ease-out' },
        )
        const r = e.boundingClientRect
        return {
          id: uid(),
          xp,
          bonus,
          right: Math.max(12, window.innerWidth - r.right),
          top: Math.min(Math.max(r.bottom - 28, 96), window.innerHeight - 180),
          delay: i * 120,
        }
      })
      setFloaters((f) => [...f, ...added].slice(-MAX_FLOATERS))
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
    }
  }, [path, chapter, setXp, setTerms, pushToast])

  // レベルが上がったら知らせる。少しのあいだ経験値のバーを満タンで見せてから次のレベルに移る
  const prevIndex = useRef(lv.index)
  useEffect(() => {
    const from = prevIndex.current
    prevIndex.current = lv.index
    if (lv.index <= from) return
    pushToast({ kind: 'level', title: `Lv.${lv.index + 1} ${lv.title}`, sub: 'レベルアップ', ms: 2600 })
    navigator.vibrate?.(8)
    setBrimFrom(from)
    const t = window.setTimeout(() => setBrimFrom(null), 1200)
    return () => window.clearTimeout(t)
  }, [lv.index, lv.title, pushToast])

  // XP の数字は React を通さずに書き換えて、毎フレームの再描画を避ける
  const numRef = useRef<HTMLSpanElement>(null)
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
      {floaters.map((f) => (
        <div
          key={f.id}
          className="dopa-float pointer-events-none fixed z-[25]"
          style={{ right: f.right, top: f.top, animationDelay: `${f.delay}ms` }}
          onAnimationEnd={() => setFloaters((all) => all.filter((x) => x.id !== f.id))}
          aria-hidden
        >
          <span
            className={cn(
              'rounded-full bg-background/85 px-1.5 text-[12px] font-semibold tabular-nums',
              f.bonus ? 'text-[var(--dopa-gold)]' : 'text-primary',
            )}
          >
            {f.bonus && 'ボーナス '}+{f.xp} XP
          </span>
        </div>
      ))}
      {confetti > 0 && <Confetti key={confetti} />}
      <div className="pointer-events-none fixed right-3 bottom-[calc(3.5rem+env(safe-area-inset-bottom)+0.75rem)] z-[25] flex flex-col items-end gap-2">
        {toasts.map((t) => (
          <ToastCard key={t.id} toast={t} />
        ))}
        <div className="w-[152px] rounded-2xl border bg-card/95 px-3 py-2 shadow-md">
          <p className="flex items-baseline gap-1.5 leading-none">
            <span className="text-[12px] font-bold text-primary tabular-nums">Lv.{lv.index + 1}</span>
            <span className="truncate text-[11px] text-muted-foreground">{lv.title}</span>
          </p>
          <div className="mt-1.5 flex items-center gap-2">
            <div className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
              <div
                key={brimFrom ?? lv.index}
                className="h-full origin-left rounded-full bg-primary transition-transform duration-700 ease-out motion-reduce:transition-none"
                style={{ transform: `scaleX(${fill})` }}
              />
            </div>
            <span className="text-[11px] leading-none font-semibold tabular-nums">
              <span ref={numRef} /> XP
            </span>
          </div>
        </div>
      </div>
    </>
  )
}

function ToastCard({ toast: t }: { toast: Toast }) {
  const Icon = icons[t.kind]
  const gold = t.kind === 'bonus' || t.kind === 'result'
  return (
    <div
      role="status"
      className={cn(
        'dopa-toast max-w-[260px] rounded-xl border bg-card px-3 py-2 shadow-md',
        gold && 'border-[var(--dopa-gold)]/40',
      )}
      style={{ animationDuration: `${t.ms}ms` }}
    >
      <p className={cn('flex items-center gap-1.5 text-[13px] font-bold', gold ? 'text-[var(--dopa-gold)]' : 'text-primary')}>
        <Icon className="size-3.5 shrink-0" aria-hidden />
        <span className="truncate">{t.title}</span>
      </p>
      {t.sub && <p className="mt-0.5 truncate text-[12px] text-muted-foreground">{t.sub}</p>}
      {t.stats && (
        <dl className="mt-2 grid grid-cols-3 gap-3 text-center">
          {t.stats.map(([k, v]) => (
            <div key={k} className="flex flex-col-reverse">
              <dt className="text-[10px] text-muted-foreground">{k}</dt>
              <dd className="text-[15px] font-bold tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  )
}

/** 章を読み終えたときの紙吹雪。少なめに、ゆっくり落とす */
function Confetti() {
  const [pieces] = useState(() =>
    Array.from({ length: 16 }, (_, i) => ({
      left: 5 + Math.random() * 90,
      delay: Math.random() * 1500,
      duration: 4000 + Math.random() * 2000,
      color: ['var(--primary)', 'var(--dopa-gold)', 'var(--fig-l2)'][i % 3],
    })),
  )
  return (
    <div className="pointer-events-none fixed inset-0 z-[25] overflow-hidden" aria-hidden>
      {pieces.map((p, i) => (
        <span
          key={i}
          className="dopa-fall absolute top-0 h-2.5 w-1.5 rounded-[1px]"
          style={{ left: `${p.left}%`, background: p.color, animationDelay: `${p.delay}ms`, animationDuration: `${p.duration}ms` }}
        />
      ))}
    </div>
  )
}
