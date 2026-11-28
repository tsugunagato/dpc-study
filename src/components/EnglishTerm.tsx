import { useId, useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import type { EnglishWord } from '@/content/types'
import { RichText } from './RichText'

/** 英語の略語の内訳。初めは閉じていて、＋／−ボタンで開け閉めする */
export function EnglishTerm({
  term,
  full,
  words,
  note,
}: {
  term: string
  full: string
  words: EnglishWord[]
  note?: string
}) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const Icon = open ? Minus : Plus
  return (
    <div className="rounded-lg border border-dashed border-primary/40">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-start gap-2 px-3 py-2 text-left text-[13px] leading-5 text-primary hover:bg-primary/5"
      >
        <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
        <span>
          <span className="font-medium">英語の意味：{term}</span>
          <span className="block text-muted-foreground">{full}</span>
        </span>
      </button>
      {open && (
        <div id={id} className="space-y-2 border-t border-dashed border-primary/30 px-3 py-2.5">
          <dl className="space-y-2.5">
            {words.map((x) => (
              <div key={x.w}>
                <dt className="font-mono text-[13px] font-semibold text-foreground">{x.w}</dt>
                <dd className="text-[13px] leading-6 text-foreground/85">
                  <span className="text-muted-foreground">意味：</span>
                  {x.meaning}
                  <br />
                  <span className="text-muted-foreground">この文脈では：</span>
                  <RichText text={x.nuance} />
                </dd>
              </div>
            ))}
          </dl>
          {note && (
            <p className="text-[13px] leading-6 text-foreground/85">
              <RichText text={note} />
            </p>
          )}
        </div>
      )}
    </div>
  )
}
