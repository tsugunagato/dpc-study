import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { Check, MessageCircleQuestion } from 'lucide-react'
import { noteKinds, placeLabel, useNotes, type ChapterAnchor, type NoteAnchor, type NoteKind } from '@/lib/notes'
import { href } from '@/lib/router'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { offsetIn } from './textRange'

/** 記録画面に渡す内容 */
export type NoteTarget = { anchor: NoteAnchor; presetKind?: NoteKind }

const OpenNote = createContext<((t: NoteTarget) => void) | null>(null)

/** 記録画面を開く関数。NoteCaptureProvider の外では null */
export const useOpenNote = () => useContext(OpenNote)

/** 本文の段落に付ける印。選んだ文字列から、どの章・節・段落かを割り出すのに使う */
export const ANCHOR_ATTR = 'data-note-anchor'

const QUOTE_MAX = 300
const AROUND = 16

/** 選んだ範囲から、メモの位置を作る（本文の段落の中でなければ null） */
function targetFromRange(range: Range): NoteTarget | null {
  const startEl =
    range.startContainer instanceof Element ? range.startContainer : range.startContainer.parentElement
  const block = startEl?.closest(`[${ANCHOR_ATTR}]`)
  if (!block) return null
  const base = JSON.parse(block.getAttribute(ANCHOR_ATTR)!) as ChapterAnchor
  const full = block.textContent ?? ''
  let start = offsetIn(block, range.startContainer, range.startOffset)
  // 段落の外まで選んでいたら、この段落の終わりで切る
  let end = Math.min(full.length, start + range.toString().length)
  while (start < end && /\s/.test(full[start])) start++
  while (end > start && /\s/.test(full[end - 1])) end--
  if (end <= start) return null
  end = Math.min(end, start + QUOTE_MAX)
  return {
    anchor: {
      ...base,
      quote: {
        exact: full.slice(start, end),
        prefix: full.slice(Math.max(0, start - AROUND), start),
        suffix: full.slice(end, end + AROUND),
      },
    },
  }
}

export function NoteCaptureProvider({ children }: { children: ReactNode }) {
  const { add } = useNotes()
  const [target, setTarget] = useState<NoteTarget | null>(null)
  const [fromSelection, setFromSelection] = useState<NoteTarget | null>(null)
  const [saved, setSaved] = useState(false)
  const clearTimer = useRef<number | undefined>(undefined)
  const savedTimer = useRef<number | undefined>(undefined)

  // 文字を選ぶと、画面の下に「ここがわからない」を出す
  useEffect(() => {
    const onChange = () => {
      const sel = document.getSelection()
      const t = sel && !sel.isCollapsed && sel.rangeCount > 0 ? targetFromRange(sel.getRangeAt(0)) : null
      window.clearTimeout(clearTimer.current)
      if (t) setFromSelection(t)
      // ボタンを押した瞬間に選択が外れても押せるよう、少し待ってから消す
      else clearTimer.current = window.setTimeout(() => setFromSelection(null), 700)
    }
    document.addEventListener('selectionchange', onChange)
    return () => {
      document.removeEventListener('selectionchange', onChange)
      window.clearTimeout(clearTimer.current)
      window.clearTimeout(savedTimer.current)
    }
  }, [])

  const open = (t: NoteTarget) => {
    setSaved(false)
    setTarget(t)
  }

  return (
    <OpenNote.Provider value={open}>
      {children}
      {fromSelection && !target && (
        <div className="pointer-events-none fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom)+0.75rem)] z-30 flex justify-center px-4">
          <button
            type="button"
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-2.5 text-[14px] font-medium text-background shadow-lg"
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => {
              open(fromSelection)
              setFromSelection(null)
              document.getSelection()?.removeAllRanges()
            }}
          >
            <MessageCircleQuestion className="size-4" aria-hidden />
            ここがわからない
          </button>
        </div>
      )}
      {saved && !target && (
        <div
          role="status"
          className="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom)+0.75rem)] z-30 flex justify-center px-4"
        >
          <p className="inline-flex items-center gap-2 rounded-full border bg-card px-4 py-2 text-[14px] shadow-md">
            <Check className="size-4 text-success" aria-hidden />
            記録しました
            <a href={href('/notes')} className="font-medium text-primary" onClick={() => setSaved(false)}>
              一覧を見る
            </a>
          </p>
        </div>
      )}
      <NoteSheet
        target={target}
        onClose={() => setTarget(null)}
        onSave={(kind, memo) => {
          if (!target) return
          add({ anchor: target.anchor, kind, memo })
          setTarget(null)
          setSaved(true)
          window.clearTimeout(savedTimer.current)
          savedTimer.current = window.setTimeout(() => setSaved(false), 4000)
        }}
      />
    </OpenNote.Provider>
  )
}

/** 記録画面。種類を選ぶだけで保存でき、自分の理解は任意 */
function NoteSheet({
  target,
  onClose,
  onSave,
}: {
  target: NoteTarget | null
  onClose: () => void
  onSave: (kind: NoteKind | undefined, memo: string) => void
}) {
  const [kind, setKind] = useState<NoteKind | undefined>(undefined)
  const [memo, setMemo] = useState('')
  // 開くたびに入力を初期化する
  const [lastTarget, setLastTarget] = useState(target)
  if (target !== lastTarget) {
    setLastTarget(target)
    setKind(target?.presetKind)
    setMemo('')
  }
  const quote = target?.anchor.type === 'chapter' ? target.anchor.quote : undefined
  const canSave = !!kind || memo.trim().length > 0
  const id = useId()

  if (!target) return null
  return (
    <Modal onClose={onClose} aria-labelledby={`${id}t`} aria-describedby={`${id}d`}>
      <h2 id={`${id}t`} className="text-[17px] font-bold">わからないところを記録</h2>
      <p id={`${id}d`} className="mt-0.5 text-[12px] leading-5 text-muted-foreground">
        {placeLabel(target.anchor)}
      </p>
      {quote && (
        <blockquote className="mt-3 line-clamp-4 border-l-2 border-[var(--fig-l3)] bg-muted px-3 py-2 text-[14px] leading-6">
          {quote.exact}
        </blockquote>
      )}
      <fieldset className="mt-4">
        <legend className="mb-2 text-[13px] font-semibold">どうわからない？</legend>
        <div className="grid grid-cols-2 gap-2">
          {noteKinds.map((k) => (
            <button
              key={k.id}
              type="button"
              aria-pressed={kind === k.id}
              onClick={() => setKind(kind === k.id ? undefined : k.id)}
              className={cn(
                'rounded-lg border px-2.5 py-2 text-left text-[13px] leading-5 transition-colors',
                kind === k.id
                  ? 'border-primary bg-primary/10 font-semibold text-primary'
                  : 'bg-background hover:bg-muted',
              )}
            >
              {k.label}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="mt-4 block">
        <span className="text-[13px] font-semibold">こう理解したけど合ってる？</span>
        <span className="ml-1 text-[12px] text-muted-foreground">（任意）</span>
        <textarea
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          rows={3}
          placeholder="自分の理解や、引っかかったことを書く"
          className="mt-1.5 block w-full resize-y rounded-lg border bg-background px-3 py-2 text-[16px] leading-6 outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        />
      </label>
      <p className="mt-1.5 text-[12px] leading-5 text-muted-foreground">
        メモはこの端末の中だけに保存されます。
      </p>
      <div className="mt-4 flex gap-2">
        <Button className="flex-1!" size="lg" disabled={!canSave} onClick={() => onSave(kind, memo.trim())}>
          記録する
        </Button>
        <Button type="button" variant="ghost" size="lg" onClick={onClose}>
          やめる
        </Button>
      </div>
    </Modal>
  )
}

/**
 * 記録画面の入れ物。<dialog> を showModal で開き、後ろの画面を操作できなくする。
 * <dialog> 自体は透明で、暗い背景と白い枠は中の div で描く。
 * 開いた直後は入力欄ではなく <dialog> 自体にフォーカスを置く（スマホのキーボードで画面が隠れないように）。
 * Esc で閉じると close が届く。閉じると、開く前にフォーカスがあった場所へ戻る
 */
function Modal({ onClose, children, ...props }: ComponentProps<'dialog'> & { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current!
    const body = document.body.style
    // 後ろの画面がスクロールしないようにし、スクロールバーが消えた分だけ右をあけてずれを防ぐ
    const gap = innerWidth - document.documentElement.clientWidth
    body.overflow = 'hidden'
    if (gap) body.marginRight = `${gap}px`
    dialog.showModal()
    // showModal は最初のボタンにフォーカスを置くので、<dialog> 自体に移す
    dialog.focus()
    return () => {
      dialog.close()
      body.overflow = body.marginRight = ''
    }
  }, [])
  return (
    <dialog
      ref={ref}
      tabIndex={-1}
      onClose={onClose}
      {...props}
      className="bg-transparent text-inherit outline-none select-auto backdrop:bg-transparent"
    >
      <div className="fixed inset-0 z-40 bg-black/35 note-fade-in" onClick={onClose} />
      {/* キーボードに隠れないよう、画面の上寄りに出す */}
      <div className="fixed inset-x-3 top-[6dvh] z-50 mx-auto max-h-[88dvh] max-w-lg overflow-y-auto rounded-xl border bg-card p-4 shadow-xl note-zoom-in">
        {children}
      </div>
    </dialog>
  )
}
