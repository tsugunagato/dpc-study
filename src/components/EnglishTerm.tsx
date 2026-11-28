import { useId, useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import type { EnglishWord } from '@/content/types'
import { RichText } from './RichText'

/** 英語の略語の内訳。初めは閉じていて、＋／−の小さなバッジで開け閉めする */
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
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1 rounded-full border border-primary/40 bg-primary/10 px-2.5 py-0.5 text-[12px] leading-5 font-medium text-primary hover:bg-primary/15"
      >
        <Icon className="size-3.5" aria-hidden />
        英語の意味：{term}
      </button>
      {open && (
        <div id={id} className="mt-2 space-y-2 rounded-lg bg-muted px-3 py-2.5">
          <p className="font-mono text-[12px] leading-5 text-muted-foreground">{full}</p>
          <dl className="space-y-2.5">
            {words.map((x) => (
              <div key={x.w}>
                <dt className="font-mono text-[13px] font-semibold text-foreground">{x.w}</dt>
                <dd className="text-[13px] leading-6 text-foreground/85">
                  <span className="text-muted-foreground">意味：</span>
                  {x.meaning}
                  {x.nuance && (
                    <>
                      <br />
                      <span className="text-muted-foreground">この文脈では：</span>
                      <RichText text={x.nuance} />
                    </>
                  )}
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
