import { useMemo, useState } from 'react'
import { Check, ChevronLeft, ChevronRight, Shuffle } from 'lucide-react'
import { terms } from '@/content/glossary'
import { useKnownTerms } from '@/lib/progress'
import { PageHeader } from '@/components/PageHeader'
import { RichText } from '@/components/RichText'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

function shuffle<T>(list: T[]): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function Flashcards() {
  const { known, toggle, clear } = useKnownTerms()
  const [onlyUnknown, setOnlyUnknown] = useState(false)
  const [seed, setSeed] = useState(0)
  const deck = useMemo(() => {
    const base = onlyUnknown ? terms.filter((t) => !known.includes(t.term)) : terms
    return seed === 0 ? base : shuffle(base)
    // 「覚えた」を付けた瞬間にカードが消えないよう、known は依存に入れない
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onlyUnknown, seed])
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const card = deck[Math.min(index, deck.length - 1)]

  const go = (d: number) => {
    setIndex((i) => (i + d + deck.length) % deck.length)
    setFlipped(false)
  }

  return (
    <>
      <PageHeader
        eyebrow="単語カード"
        title="用語を覚える"
        lead="カードをタップすると説明が表示されます。"
        back={{ to: '/quiz', label: 'クイズ' }}
      />
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <Button variant={onlyUnknown ? 'default' : 'outline'} size="sm" onClick={() => { setOnlyUnknown((v) => !v); setIndex(0); setFlipped(false) }}>
          未習得だけ
        </Button>
        <Button variant="outline" size="sm" onClick={() => { setSeed((s) => s + 1); setIndex(0); setFlipped(false) }}>
          <Shuffle aria-hidden />
          シャッフル
        </Button>
        <span className="ml-auto text-xs tabular-nums text-muted-foreground">
          覚えた {known.length} / {terms.length}
        </span>
      </div>
      {!card ? (
        <div className="rounded-xl border p-8 text-center text-sm text-muted-foreground">
          未習得の用語はありません。
          <div className="mt-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                clear()
                setSeed((s) => s + 1)
                setIndex(0)
                setFlipped(false)
              }}
            >
              「覚えた」をリセット
            </Button>
          </div>
        </div>
      ) : (
        <>
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            aria-label={flipped ? '用語を表示' : '説明を表示'}
            className={cn(
              'flex min-h-64 w-full flex-col items-center justify-center rounded-2xl border p-6 text-center shadow-sm transition-colors',
              flipped ? 'bg-card' : 'bg-primary/5',
            )}
          >
            <Badge variant="secondary" className="mb-3 text-xs font-medium whitespace-nowrap">
              {card.category}
            </Badge>
            {!flipped ? (
              <>
                <p className="text-2xl leading-9 font-bold text-balance">{card.term}</p>
                <p className="mt-1 text-sm text-muted-foreground">{card.reading}</p>
                <p className="mt-6 text-xs text-muted-foreground">タップして説明を見る</p>
              </>
            ) : (
              <>
                <p className="mb-3 text-base font-bold">{card.term}</p>
                <p className="text-left text-[15px] leading-7">
                  <RichText text={card.definition} />
                </p>
              </>
            )}
          </button>
          <div className="mt-3 flex items-center gap-2">
            <Button variant="outline" size="icon" className="size-11!" onClick={() => go(-1)} aria-label="前のカード">
              <ChevronLeft />
            </Button>
            <Button
              variant={known.includes(card.term) ? 'default' : 'secondary'}
              className="h-11! flex-1!"
              onClick={() => toggle(card.term)}
              aria-pressed={known.includes(card.term)}
            >
              <Check aria-hidden />
              {known.includes(card.term) ? '覚えた' : '覚えたにする'}
            </Button>
            <Button variant="outline" size="icon" className="size-11!" onClick={() => go(1)} aria-label="次のカード">
              <ChevronRight />
            </Button>
          </div>
          <p className="mt-2 text-center text-xs tabular-nums text-muted-foreground">
            {Math.min(index, deck.length - 1) + 1} / {deck.length}
          </p>
        </>
      )}
    </>
  )
}
