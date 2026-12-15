export type BarItem = { key: string; label: string; sub?: string; value: number | null; display: string }

/**
 * 横棒の一覧（単一系列）。棒は12px、先端だけ4pxの角丸、値は棒の先に文字色で置く。
 * 値は全行に出す（ランキング型の一覧なので、軸の代わりに値を読ませる）。
 */
export function BarList({ items, max, caption }: { items: BarItem[]; max?: number; caption: string }) {
  const top = max ?? Math.max(0, ...items.map((i) => i.value ?? 0))
  return (
    <figure>
      <figcaption className="sr-only">{caption}</figcaption>
      <ul className="space-y-2.5">
        {items.map((it) => {
          const w = it.value != null && top > 0 ? Math.min(100, Math.max((it.value / top) * 100, 0.5)) : 0
          return (
            <li key={it.key} title={`${it.label}：${it.display}`}>
              <div className="mb-1 flex items-baseline justify-between gap-2 text-[13px] leading-5">
                <span className="min-w-0 truncate">
                  {it.sub && <span className="mr-1.5 font-mono text-[12px] text-muted-foreground">{it.sub}</span>}
                  {it.label}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-3 min-w-0 flex-1">
                  <div
                    className="h-3 rounded-r-[4px] bg-chart-bar"
                    style={{ width: `${w}%` }}
                    role="presentation"
                  />
                </div>
                <span className="w-16 shrink-0 text-right text-[12px] text-muted-foreground tabular-nums">{it.display}</span>
              </div>
            </li>
          )
        })}
      </ul>
    </figure>
  )
}
