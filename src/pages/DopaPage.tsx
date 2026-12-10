import { useLayoutEffect, useRef, useState } from 'react'
import { Crown, RotateCcw, Sparkles } from 'lucide-react'
import { PageHeader } from '@/components/PageHeader'
import { Button } from '@/components/ui/button'
import { DopaRebirth, rebirthAudio } from '@/components/DopaRebirth'
import { MAX_LEVEL, levelOf, titleTable, useDopaReborn, useDopaTerms, useDopaXp } from '@/lib/dopa'
import { cn } from '@/lib/utils'
import './DopaPage.css'

const fmt = (n: number) => n.toLocaleString('ja-JP')
/** 確認の欄が開いたら、キーボードの位置をそこへ移す（押したボタンが消えるため）。毎回の描画で呼ばれないよう、関数は外に置く */
const focusOnMount = (el: HTMLElement | null) => el?.focus()

/** ドパガキモードのレベルと称号、転生とリセット。モードがオンのときだけ開ける（src/App.tsx） */
export function DopaPage() {
  const [xp, setXp] = useDopaXp()
  const [reborn, setReborn] = useDopaReborn()
  const [, setTerms] = useDopaTerms()
  const lv = levelOf(xp, reborn)
  const table = titleTable(reborn)
  const toMax = Math.max(0, table[MAX_LEVEL - 1].min - xp)
  const [ask, setAsk] = useState<'rebirth' | 'reset' | null>(null)
  const [effect, setEffect] = useState<{ title: string; audio: AudioContext | null } | null>(null)
  const [notice, setNotice] = useState('')
  const statusRef = useRef<HTMLElement>(null)

  // 演出の閃光は開いてから少し後に来る。そのとき最新の状態で、まだ転生できるかを確かめる
  const canRef = useRef(lv.canRebirth)
  useLayoutEffect(() => {
    canRef.current = lv.canRebirth
  }, [lv.canRebirth])
  const rebirth = () => {
    if (!canRef.current) return
    canRef.current = false
    setXp(0)
    setReborn(true)
  }
  const reset = () => {
    setXp(0)
    setReborn(false)
    setTerms({})
    setAsk(null)
    setNotice(`リセットしました。一周目の Lv.1「${titleTable(false)[0].title}」から始まります。`)
  }

  return (
    <>
      <PageHeader
        eyebrow="ドパガキモード"
        title="レベルと称号"
        lead="章や図鑑の記事を読むと経験値がたまり、レベルが上がるたびに称号が変わります。"
        back={{ to: '/learn', label: '学ぶ' }}
      />

      <section
        ref={statusRef}
        tabIndex={-1}
        aria-label="いまのレベル"
        className={cn('mb-8 rounded-2xl border p-5 outline-none', reborn ? 'dopa-reborn-list' : 'bg-card')}
      >
        <p className={cn('text-[12px] font-bold tracking-wide', reborn ? 'text-[var(--dopa-reborn)]' : 'text-primary')}>
          {reborn ? '転生後' : '一周目'}
        </p>
        <p className="mt-1 flex flex-wrap items-baseline gap-x-3">
          <span className={cn('text-[40px] leading-tight font-black tabular-nums', reborn ? 'text-[var(--dopa-reborn)]' : 'text-primary')}>
            Lv.{lv.level}
          </span>
          <span className="text-[18px] font-bold">{lv.title}</span>
        </p>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
          <div
            className={cn(
              'h-full origin-left rounded-full bg-gradient-to-r to-[var(--dopa-gold)]',
              reborn ? 'from-[var(--dopa-reborn)]' : 'from-primary',
            )}
            style={{ transform: `scaleX(${Math.max(0.02, lv.progress)})` }}
          />
        </div>
        <p className="mt-2 flex justify-between gap-3 text-[13px] text-muted-foreground">
          <span className="tabular-nums">経験値 {fmt(xp)} XP</span>
          <span className="tabular-nums">
            {lv.goal ? '到達点' : lv.max ? 'MAX・転生できます' : `次のレベルまで ${fmt(lv.toNext)} XP`}
          </span>
        </p>
      </section>

      <section className="mb-8">
        <h2 className="text-[17px] font-bold">称号（{reborn ? '転生後' : '一周目'}）</h2>
        <p className="mt-1 mb-3 text-[13px] leading-6 text-muted-foreground">
          {reborn
            ? '転生すると、一周目とは別の 30 の称号に変わります。'
            : 'まだ届いていない称号は、ひとつ先のものを除いて名前が伏せてあります。右の数字は、そのレベルに要る経験値の累計です。'}
        </p>
        <ol className={cn('overflow-hidden rounded-2xl border', reborn ? 'dopa-reborn-list' : 'bg-card')}>
          {table.map((t) => {
            const got = t.level <= lv.level
            const now = t.level === lv.level
            const next = t.level === lv.level + 1
            return (
              <li
                key={t.level}
                aria-current={now ? 'step' : undefined}
                className={cn(
                  'flex items-center gap-3 border-b px-4 py-2 last:border-b-0',
                  now && (reborn ? 'bg-[var(--dopa-reborn)]/12' : 'bg-primary/10'),
                )}
              >
                <span
                  className={cn(
                    'w-11 shrink-0 text-[12px] font-black tabular-nums',
                    !got ? 'text-muted-foreground' : reborn ? 'text-[var(--dopa-reborn)]' : 'text-primary',
                  )}
                >
                  Lv.{t.level}
                </span>
                <span className={cn('min-w-0 flex-1 truncate text-[14px]', got ? 'font-bold' : 'text-muted-foreground')}>
                  {reborn && got && <span className="mr-1 text-[var(--dopa-gold)]" aria-hidden>✦</span>}
                  {got || next ? t.title : '？？？'}
                </span>
                {now && (
                  <span
                    className={cn(
                      'shrink-0 rounded-full px-2 py-px text-[10px] font-bold',
                      reborn ? 'bg-[var(--dopa-reborn)] text-card' : 'bg-primary text-primary-foreground',
                    )}
                  >
                    いま
                  </span>
                )}
                {next && <span className="shrink-0 rounded-full border px-2 py-px text-[10px] text-muted-foreground">次</span>}
                <span className="w-[72px] shrink-0 text-right text-[12px] text-muted-foreground tabular-nums">{fmt(t.min)} XP</span>
              </li>
            )
          })}
        </ol>
      </section>

      <section className="mb-10">
        <h2 className="text-[17px] font-bold">転生</h2>
        <p className="mt-1 mb-3 text-[14px] leading-7 text-muted-foreground">
          一周目で Lv.{MAX_LEVEL} になると転生できます。転生すると経験値は 0 に戻って Lv.1 から始まり、称号は転生後のものに変わります。集めた用語は残ります。転生後にもう一度
          Lv.{MAX_LEVEL} になると、そこが到達点です。転生は一度きりです。
        </p>
        {lv.goal ? (
          <div className="dopa-reborn-list rounded-2xl border-2 border-[var(--dopa-gold)] p-5 text-center">
            <Crown className="mx-auto size-8 text-[var(--dopa-gold)]" aria-hidden />
            <p className="dopa-title mt-1 text-[26px] leading-tight font-black tracking-wide">到達点</p>
            <p className="mt-2 text-[14px] leading-7">
              二度目の人生で Lv.{MAX_LEVEL}「{lv.title}」にたどり着きました。ここが最後の到達点です。
            </p>
          </div>
        ) : reborn ? (
          <p className="rounded-xl border px-4 py-3 text-[14px] leading-7">
            転生済みです。Lv.{MAX_LEVEL} の到達点まで、あと <span className="font-bold tabular-nums">{fmt(toMax)} XP</span> です。
          </p>
        ) : ask === 'rebirth' ? (
          <div ref={focusOnMount} tabIndex={-1} role="group" aria-label="転生の確認" className="rounded-2xl outline-none border-2 border-[var(--dopa-gold)] p-4">
            <p className="text-[14px] leading-7">
              経験値を 0 に戻し、Lv.1 から始めます。一周目の称号には戻れません。転生しますか？
            </p>
            <div className="mt-3 flex gap-2">
              <Button
                onClick={() => {
                  setAsk(null)
                  setEffect({ title: lv.title, audio: rebirthAudio() })
                }}
                className="bg-gradient-to-r from-[var(--dopa-reborn)] to-[var(--dopa-gold)] font-bold!"
              >
                <Sparkles aria-hidden />
                転生する
              </Button>
              <Button variant="outline" onClick={() => setAsk(null)}>
                やめる
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <Button disabled={!lv.canRebirth} onClick={() => setAsk('rebirth')} className="font-bold!">
              <Sparkles aria-hidden />
              転生する
            </Button>
            {!lv.canRebirth && (
              <span className="text-[13px] text-muted-foreground tabular-nums">
                Lv.{MAX_LEVEL} まで、あと {fmt(toMax)} XP
              </span>
            )}
          </div>
        )}
      </section>

      <section className="border-t pt-6">
        <h2 className="text-[17px] font-bold">経験値をリセット</h2>
        <p className="mt-1 mb-3 text-[14px] leading-7 text-muted-foreground">
          経験値・レベル・転生した記録・集めた用語をすべて消して、一周目の Lv.1 から始め直します。ドパガキモードのオン・オフはそのままです。
        </p>
        {ask === 'reset' ? (
          <div ref={focusOnMount} tabIndex={-1} role="group" aria-label="リセットの確認" className="rounded-2xl outline-none border-2 border-destructive/60 p-4">
            <p className="text-[14px] leading-7 font-bold text-destructive">本当にリセットしますか？消した記録は元に戻せません。</p>
            <div className="mt-3 flex gap-2">
              <Button onClick={reset} className="bg-destructive! text-background! hover:bg-destructive/90!">
                リセットする
              </Button>
              <Button variant="outline" onClick={() => setAsk(null)}>
                やめる
              </Button>
            </div>
          </div>
        ) : (
          <Button
            variant="outline"
            onClick={() => {
              setNotice('')
              setAsk('reset')
            }}
            className="text-destructive!"
          >
            <RotateCcw aria-hidden />
            経験値をリセット
          </Button>
        )}
        <p role="status" className="mt-3 text-[13px] text-muted-foreground">
          {notice}
        </p>
      </section>

      {effect && (
        <DopaRebirth
          from={{ level: MAX_LEVEL, title: effect.title }}
          to={{ level: 1, title: titleTable(true)[0].title }}
          audio={effect.audio}
          onFlash={rebirth}
          onClose={() => {
            setEffect(null)
            statusRef.current?.focus()
          }}
        />
      )}
    </>
  )
}
