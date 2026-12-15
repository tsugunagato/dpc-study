import * as React from "react"
import { cn } from "@/lib/utils"

type TabsState = { value: string; select: (value: string) => void; id: string }
const TabsContext = React.createContext<TabsState | null>(null)

function useTabs(): TabsState {
  const ctx = React.useContext(TabsContext)
  if (!ctx) throw new Error("Tabs components must be used inside <Tabs>")
  return ctx
}

function Tabs({
  className,
  value,
  defaultValue = "",
  onValueChange,
  ...props
}: Omit<React.ComponentProps<"div">, "defaultValue"> & {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}) {
  const [own, setOwn] = React.useState(defaultValue)
  const current = value ?? own
  const select = (v: string) => {
    if (v === current) return
    setOwn(v)
    onValueChange?.(v)
  }
  return (
    <TabsContext.Provider value={{ value: current, select, id: React.useId() }}>
      <div
        data-slot="tabs"
        className={cn("flex flex-col gap-2", className)}
        {...props}
      />
    </TabsContext.Provider>
  )
}

const keyToIndex: Record<string, (i: number, n: number) => number> = {
  ArrowLeft: (i, n) => (i - 1 + n) % n,
  ArrowRight: (i, n) => (i + 1) % n,
  Home: () => 0,
  End: (_, n) => n - 1,
}

function TabsList({ className, onKeyDown, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      role="tablist"
      aria-orientation="horizontal"
      data-slot="tabs-list"
      className={cn(
        "inline-flex h-9 items-center justify-center rounded-lg bg-muted p-[3px] text-muted-foreground",
        className
      )}
      onKeyDown={(e) => {
        onKeyDown?.(e)
        if (e.defaultPrevented) return
        const move = keyToIndex[e.key]
        if (!move || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return
        const targetTab = e.target instanceof Element ? e.target.closest<HTMLElement>("[role=tab]") : null
        if (!targetTab) return
        const tabs = [...e.currentTarget.querySelectorAll<HTMLElement>("[role=tab]")]
        const i = tabs.indexOf(targetTab)
        if (i < 0) return
        e.preventDefault()
        const next = tabs[move(i, tabs.length)]
        next.focus()
        next.click()
      }}
      {...props}
    />
  )
}

function TabsTrigger({
  className,
  value,
  onClick,
  ...props
}: React.ComponentProps<"button"> & { value: string }) {
  const tabs = useTabs()
  const selected = value === tabs.value
  return (
    <button
      type="button"
      role="tab"
      id={`${tabs.id}-trigger-${value}`}
      aria-selected={selected}
      aria-controls={`${tabs.id}-content-${value}`}
      tabIndex={selected ? 0 : -1}
      data-state={selected ? "active" : "inactive"}
      data-slot="tabs-trigger"
      className={cn(
        "relative inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent py-1 font-medium whitespace-nowrap text-foreground/60 transition-all hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 data-[state=active]:shadow-sm dark:text-muted-foreground dark:hover:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        "data-[state=active]:bg-background data-[state=active]:text-foreground dark:data-[state=active]:border-input dark:data-[state=active]:bg-input/30 dark:data-[state=active]:text-foreground",
        "after:absolute after:inset-x-0 after:bottom-[-5px] after:h-0.5 after:bg-foreground after:opacity-0 after:transition-opacity",
        className
      )}
      onClick={(e) => {
        onClick?.(e)
        if (!e.defaultPrevented) tabs.select(value)
      }}
      {...props}
    />
  )
}

function TabsContent({
  className,
  value,
  children,
  ...props
}: React.ComponentProps<"div"> & { value: string }) {
  const tabs = useTabs()
  const selected = value === tabs.value
  return (
    <div
      role="tabpanel"
      id={`${tabs.id}-content-${value}`}
      aria-labelledby={`${tabs.id}-trigger-${value}`}
      hidden={!selected}
      tabIndex={0}
      data-state={selected ? "active" : "inactive"}
      data-slot="tabs-content"
      className={cn("flex-1 outline-none", className)}
      {...props}
    >
      {selected && children}
    </div>
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent }
