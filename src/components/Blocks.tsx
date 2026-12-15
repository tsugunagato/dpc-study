import type { Block } from '@/content/types'
import { RichText } from './RichText'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { ChevronRight, Info, MessageCircleQuestion } from 'lucide-react'
import { href } from '@/lib/router'
import { figures } from './figures'
import { EnglishTerm } from './EnglishTerm'
import { ANCHOR_ATTR, useOpenNote } from './notes/NoteCapture'
import { blockHash } from '@/lib/blockHash'
import type { ChapterAnchor } from '@/lib/notes'

/** 章の本文として表示するときに渡す。段落ごとに「わからないメモ」の位置情報を付ける */
export type SectionAnchor = Pick<ChapterAnchor, 'chapterId' | 'sectionIndex' | 'sectionHeading'>

export function Blocks({
  blocks,
  anchor,
  marked,
}: {
  blocks: Block[]
  anchor?: SectionAnchor
  /** まだわからないメモが付いている段落の番号 */
  marked?: Set<number>
}) {
  const openNote = useOpenNote()
  return (
    <div className="space-y-5 text-[16px] leading-[1.85] text-foreground/90">
      {blocks.map((b, i) => {
        if (!anchor) return <BlockView key={i} block={b} />
        const a: ChapterAnchor = { type: 'chapter', ...anchor, blockIndex: i, blockType: b.type, blockHash: blockHash(b) }
        const onNote = openNote ? () => openNote({ anchor: a, presetKind: 'figure' }) : undefined
        return (
          <div key={i} {...{ [ANCHOR_ATTR]: JSON.stringify(a) }} className="relative">
            {marked?.has(i) && (
              <span
                className="absolute top-3 -left-2.5 size-1.5 rounded-full bg-[var(--fig-l3)]"
                title="わからないメモがあります"
                aria-hidden
              />
            )}
            <BlockView block={b} onNote={onNote} />
          </div>
        )
      })}
    </div>
  )
}

/** 図・表の下に置く「わかりにくい」ボタン */
function NoteButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-2 ml-auto flex items-center gap-1 text-[12px] text-muted-foreground hover:text-foreground"
    >
      <MessageCircleQuestion className="size-3.5" aria-hidden />
      {label}
    </button>
  )
}

const ALIGN_CLASS = { left: 'text-left', center: 'text-center', right: 'text-right' } as const

function BlockView({ block, onNote }: { block: Block; onNote?: () => void }) {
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
        <div className="rounded-lg border-l-2 border-primary bg-muted px-4 py-3 text-[15px] leading-7 font-medium text-foreground">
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
          className="flex items-center justify-between rounded-lg border bg-card px-4 py-3 text-[14px] font-medium text-primary hover:bg-muted"
        >
          {block.label}
          <ChevronRight className="size-4" aria-hidden />
        </a>
      )
    case 'note':
      return (
        <Alert className="bg-muted">
          <Info className="text-muted-foreground" />
          {block.title && <AlertTitle>{block.title}</AlertTitle>}
          <AlertDescription className="text-[15px] leading-7 text-foreground/85">
            <RichText text={block.text} />
          </AlertDescription>
        </Alert>
      )
    case 'english':
      return <EnglishTerm term={block.term} full={block.full} words={block.words} note={block.note} />
    case 'figure': {
      const Figure = figures[block.id]
      return (
        <figure className="my-8 rounded-lg border bg-card p-3 sm:p-5">
          <div className="overflow-x-auto">
            <Figure />
          </div>
          <figcaption className="mt-3 text-[13px] leading-[1.6] text-muted-foreground">{block.caption}</figcaption>
          {onNote && <NoteButton label="この図がわかりにくい" onClick={onNote} />}
        </figure>
      )
    }
    case 'table':
      return (
        <figure className="my-8 space-y-2">
          {block.caption && <figcaption className="text-[14px] font-semibold">{block.caption}</figcaption>}
          <div className="overflow-x-auto rounded-lg border bg-card">
            {/* 文字は画面の幅で折り返す。列が多くて収まらないときだけ横にスクロールする */}
            <table className="w-full border-collapse text-[13px] leading-[1.6] [overflow-wrap:anywhere]">
              <thead className="bg-muted">
                <tr>
                  {block.head.map((h, i) => (
                    <th
                      key={i}
                      className={
                        'min-w-[4.5em] border-b px-3 py-2.5 text-[12px] font-semibold ' +
                        `${ALIGN_CLASS[block.align?.[i] ?? 'left']} ` +
                        (h.length <= 4 ? 'whitespace-nowrap ' : '') +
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
                  <tr key={r} className="border-b last:border-b-0">
                    {row.map((cell, c) => (
                      <td
                        key={c}
                        className={
                          'min-w-[4.5em] px-3 py-2.5 align-top ' +
                          (c === 0 ? 'sticky left-0 z-[1] bg-card ' : '') +
                          (block.align?.[c]
                            ? `${ALIGN_CLASS[block.align[c]]} `
                            : /^[\d,.]+$/.test(cell)
                              ? 'text-right tabular-nums '
                              : '') +
                          // 短いセル（「10％未満」など）は折り返さず、長いセルの列に幅を譲る
                          (cell.replaceAll('**', '').length <= 7 ? 'whitespace-nowrap' : '')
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
          {block.note && <p className="text-[13px] leading-[1.6] text-muted-foreground">{block.note}</p>}
          {onNote && <NoteButton label="この表がわかりにくい" onClick={onNote} />}
        </figure>
      )
  }
}
