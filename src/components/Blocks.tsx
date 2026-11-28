import type { Block } from '@/content/types'
import { RichText } from './RichText'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { ChevronRight, Info } from 'lucide-react'
import { href } from '@/lib/router'
import { figures } from './figures'
import { EnglishTerm } from './EnglishTerm'

export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-3 text-[15px] leading-7 text-foreground/90">
      {blocks.map((b, i) => (
        <BlockView key={i} block={b} />
      ))}
    </div>
  )
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case 'p':
      return (
        <p>
          <RichText text={block.text} />
        </p>
      )
    case 'ul':
      return (
        <ul className="list-disc space-y-1 pl-5 marker:text-primary/70">
          {block.items.map((t, i) => (
            <li key={i}>
              <RichText text={t} />
            </li>
          ))}
        </ul>
      )
    case 'ol':
      return (
        <ol className="list-decimal space-y-1 pl-5 marker:text-primary/70">
          {block.items.map((t, i) => (
            <li key={i}>
              <RichText text={t} />
            </li>
          ))}
        </ol>
      )
    case 'formula':
      return (
        <div className="rounded-lg border border-primary/30 bg-primary/5 px-4 py-3 text-sm leading-6 font-medium text-foreground">
          <RichText text={block.text} />
        </div>
      )
    case 'code':
      return (
        <figure className="space-y-1">
          <pre className="overflow-x-auto rounded-lg bg-muted px-3 py-2 font-mono text-[13px] leading-5">
            {block.text}
          </pre>
          {block.caption && (
            <figcaption className="text-xs text-muted-foreground">{block.caption}</figcaption>
          )}
        </figure>
      )
    case 'link':
      return (
        <a
          href={href(block.to)}
          className="flex items-center justify-between rounded-lg border border-primary/30 bg-primary/5 px-4 py-3 text-[14px] font-medium text-primary hover:bg-primary/10"
        >
          {block.label}
          <ChevronRight className="size-4" aria-hidden />
        </a>
      )
    case 'note':
      return (
        <Alert className="border-primary/30 bg-accent/40">
          <Info className="text-primary" />
          {block.title && <AlertTitle>{block.title}</AlertTitle>}
          <AlertDescription className="text-[14px] leading-6 text-foreground/85">
            <RichText text={block.text} />
          </AlertDescription>
        </Alert>
      )
    case 'english':
      return <EnglishTerm term={block.term} full={block.full} words={block.words} note={block.note} />
    case 'figure': {
      const Figure = figures[block.id]
      return (
        <figure className="space-y-1.5">
          <div className="overflow-x-auto rounded-lg border bg-card p-2 sm:p-3">
            <Figure />
          </div>
          <figcaption className="text-xs leading-5 text-muted-foreground">{block.caption}</figcaption>
        </figure>
      )
    }
    case 'table':
      return (
        <figure className="space-y-1">
          {block.caption && <figcaption className="text-sm font-medium">{block.caption}</figcaption>}
          <div className="overflow-x-auto rounded-lg border bg-card">
            <table className="w-full min-w-max border-collapse text-[13px] leading-5">
              <thead className="bg-muted/70">
                <tr>
                  {block.head.map((h, i) => (
                    <th
                      key={i}
                      className={
                        'px-3 py-2 text-left font-medium whitespace-nowrap ' +
                        (i === 0 ? 'sticky left-0 z-[1] bg-muted' : '')
                      }
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, r) => (
                  <tr key={r} className="border-t">
                    {row.map((cell, c) => (
                      <td
                        key={c}
                        className={
                          'px-3 py-2 align-top ' +
                          (c === 0 ? 'sticky left-0 z-[1] bg-card ' : '') +
                          (/^[\d,.]+$/.test(cell) ? 'text-right tabular-nums' : '')
                        }
                      >
                        <RichText text={cell} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {block.note && <p className="text-xs text-muted-foreground">{block.note}</p>}
        </figure>
      )
  }
}
