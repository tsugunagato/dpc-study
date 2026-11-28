import { cn } from '@/lib/utils'

/** 1行に並ぶ切り替えボタン（グラフの上に置くフィルタ） */
export function Chips<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly T[]
  value: T
  onChange: (v: T) => void
  label: string
}) {
  return (
    <div className="-mx-4 mb-4 flex gap-1.5 overflow-x-auto px-4 pb-1" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o}
          type="button"
          onClick={() => onChange(o)}
          aria-pressed={value === o}
          className={cn(
            'shrink-0 rounded-full border px-3 py-1 text-[13px] transition-colors',
            value === o ? 'border-primary bg-primary text-primary-foreground' : 'bg-card hover:bg-accent',
          )}
        >
          {o}
        </button>
      ))}
    </div>
  )
}
