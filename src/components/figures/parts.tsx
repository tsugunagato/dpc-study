import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/**
 * 図解の共通部品（見た目は「層の色分け」パターン）。
 * 色は3色＋グレーだけを使い、色だけに頼らず必ず文字のラベルを添える。
 */
export type Tone = 1 | 2 | 3 | 'g' | 'c1' | 'c2'

// c1・c2 は14桁コードの図だけで使う別の配色（同じ章のほかの図と色の意味が重ならないように）
export const fill = (t: Tone) =>
  t === 'g' ? 'var(--fig-g1)' : typeof t === 'string' ? `var(--fig-${t}s)` : `var(--fig-l${t}s)`
export const stroke = (t: Tone) => (t === 'g' ? 'var(--fig-g2)' : typeof t === 'string' ? `var(--fig-${t})` : `var(--fig-l${t})`)
export const ink = (t: Tone) =>
  t === 'g' ? 'var(--foreground)' : typeof t === 'string' ? `var(--fig-${t.replace('c', 'ct')})` : `var(--fig-t${t})`

/** SVG の外枠。幅いっぱいに伸び、文字は viewBox に合わせて縮む */
export function Svg({ w, h, label, children }: { w: number; h: number; label: string; children: ReactNode }) {
  return (
    <svg
      viewBox={`-8 -8 ${w + 16} ${h + 16}`}
      role="img"
      aria-label={label}
      className="block h-auto w-full max-w-[560px]"
      style={{ fontFamily: 'var(--font-sans)' }}
    >
      {children}
    </svg>
  )
}

/** 色付きの箱（HTML版） */
export function Box({
  tone,
  className,
  children,
}: {
  tone: Tone
  className?: string
  children: ReactNode
}) {
  return (
    <div
      className={cn('rounded-md border-[1.5px] px-2.5 py-1.5', className)}
      style={{ background: fill(tone), borderColor: stroke(tone) }}
    >
      {children}
    </div>
  )
}

/** 凡例。色の意味を文字で示す */
export function Legend({ items }: { items: [Tone, string][] }) {
  return (
    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12px] leading-5 text-muted-foreground">
      {items.map(([t, label]) => (
        <span key={label} className="inline-flex items-center gap-1.5">
          <span
            className="inline-block size-2.5 rounded-[3px] border"
            style={{ background: fill(t), borderColor: stroke(t) }}
            aria-hidden
          />
          {label}
        </span>
      ))}
    </div>
  )
}
