import { ChevronLeft } from 'lucide-react'
import { href } from '@/lib/router'

export function PageHeader({
  title,
  lead,
  back,
  eyebrow,
}: {
  title: string
  lead?: string
  back?: { to: string; label: string }
  eyebrow?: string
}) {
  return (
    <header className="mb-5 space-y-2">
      {back && (
        <a
          href={href(back.to)}
          className="-ml-1 inline-flex items-center gap-0.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="size-4" aria-hidden />
          {back.label}
        </a>
      )}
      {eyebrow && <p className="text-xs font-medium tracking-wide text-primary">{eyebrow}</p>}
      <h1 className="text-[22px] leading-8 font-bold text-balance">{title}</h1>
      {lead && <p className="text-[15px] leading-7 text-muted-foreground">{lead}</p>}
    </header>
  )
}
