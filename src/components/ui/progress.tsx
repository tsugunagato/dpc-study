import * as React from "react"
import { cn } from "@/lib/utils"

function Progress({
  className,
  value,
  ...props
}: React.ComponentProps<"div"> & { value?: number | null }) {
  // 0〜100 の外は「不定」として扱う
  const v = value != null && value >= 0 && value <= 100 ? value : null
  const state = v == null ? "indeterminate" : v === 100 ? "complete" : "loading"
  const data = { "data-state": state, "data-value": v ?? undefined, "data-max": 100 }
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={v ?? undefined}
      aria-valuetext={v == null ? undefined : `${Math.round(v)}%`}
      {...data}
      data-slot="progress"
      className={cn(
        "relative h-2 w-full overflow-hidden rounded-full bg-primary/20",
        className
      )}
      {...props}
    >
      <div
        {...data}
        data-slot="progress-indicator"
        className="h-full w-full flex-1 bg-primary transition-all"
        style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
      />
    </div>
  )
}

export { Progress }
