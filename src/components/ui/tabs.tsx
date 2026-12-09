import * as React from "react"
import { cn } from "@/lib/utils"

// 横並びのタブだけを扱う。選んだタブが変わると、その場で中身も切り替わる（WAI-ARIA の自動切り替え）
type TabsState = { value: string; select: (value: string) => void; id: string }
const TabsContext = React.createContext<TabsState>(null!)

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
        data-orientation="horizontal"
        className={cn("group/tabs flex flex-col gap-2", className)}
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

function TabsList({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      role="tablist"
      aria-orientation="horizontal"
      data-orientation="horizontal"
      data-slot="tabs-list"
      data-variant="default"
      className={cn(
        "group/tabs-list inline-flex h-9 items-center justify-center rounded-lg bg-muted p-[3px] text-muted-foreground",
        className
      )}
      onKeyDown={(e) => {
        const move = keyToIndex[e.key]
        if (!move || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return
        const tabs = [...e.currentTarget.querySelectorAll<HTMLElement>("[role=tab]")]
        const i = tabs.indexOf(e.target as HTMLElement)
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
  ...props
}: React.ComponentProps<"button"> & { value: string }) {
  const tabs = React.useContext(TabsContext)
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
      data-orientation="horizontal"
      data-slot="tabs-trigger"
      className={cn(
        "relative inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent py-1 font-medium whitespace-nowrap text-foreground/60 transition-all hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 group-data-[variant=default]/tabs-list:data-[state=active]:shadow-sm dark:text-muted-foreground dark:hover:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        "data-[state=active]:bg-background data-[state=active]:text-foreground dark:data-[state=active]:border-input dark:data-[state=active]:bg-input/30 dark:data-[state=active]:text-foreground",
        "after:absolute after:bg-foreground after:opacity-0 after:transition-opacity group-data-[orientation=horizontal]/tabs:after:inset-x-0 group-data-[orientation=horizontal]/tabs:after:bottom-[-5px] group-data-[orientation=horizontal]/tabs:after:h-0.5",
        className
      )}
      onClick={() => tabs.select(value)}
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
  const tabs = React.useContext(TabsContext)
  const selected = value === tabs.value
  // 選ばれていないタブの中身は描かない（入れ物だけ hidden で残し、aria-controls の行き先にする）
  return (
    <div
      role="tabpanel"
      id={`${tabs.id}-content-${value}`}
      aria-labelledby={`${tabs.id}-trigger-${value}`}
      hidden={!selected}
      tabIndex={0}
      data-state={selected ? "active" : "inactive"}
      data-orientation="horizontal"
      data-slot="tabs-content"
      className={cn("flex-1 outline-none", className)}
      {...props}
    >
      {selected && children}
    </div>
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent }
