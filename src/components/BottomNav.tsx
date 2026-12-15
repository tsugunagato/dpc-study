import { BookOpen, Database, Search, ChartColumn, GraduationCap } from 'lucide-react'
import { prepareTabRestore, tabHref, type TabRoot } from '@/lib/router'
import { cn } from '@/lib/utils'

const tabs: readonly { to: TabRoot; label: string; icon: typeof BookOpen }[] = [
  { to: '/learn', label: '学ぶ', icon: BookOpen },
  { to: '/files', label: '図鑑', icon: Database },
  { to: '/search', label: '調べる', icon: Search },
  { to: '/data', label: 'データ', icon: ChartColumn },
  { to: '/quiz', label: 'クイズ', icon: GraduationCap },
]

export function BottomNav({ path }: { path: string }) {
  return (
    <nav
      aria-label="メインメニュー"
      className="fixed inset-x-0 bottom-0 z-20 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur supports-[backdrop-filter]:bg-background/80"
    >
      <ul className="mx-auto grid max-w-2xl grid-cols-5">
        {tabs.map(({ to, label, icon: Icon }) => {
          const active = path === to || path.startsWith(to + '/')
          return (
            <li key={to}>
              <a
                href={tabHref(to, active)}
                onClick={(e) => {
                  if (!active && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
                    prepareTabRestore(to)
                  }
                }}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors',
                  active ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <Icon className={cn('size-5', active && 'stroke-[2.4]')} aria-hidden />
                {label}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
