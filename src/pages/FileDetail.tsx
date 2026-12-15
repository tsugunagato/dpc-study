import { AlertTriangle, KeyRound, Target, Rows3, Building2, FileText } from 'lucide-react'
import { getDataFile, joins, loadColumns } from '@/content/files'
import { PageHeader } from '@/components/PageHeader'
import { SourceList } from '@/components/SourceList'
import { RichText } from '@/components/RichText'
import { JoinDiagram } from '@/components/JoinDiagram'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { NotFound } from './NotFound'
import { useEffect, useState, type ReactNode } from 'react'
import type { Column, ColumnSet } from '@/content/types'

function Fact({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 gap-3 rounded-lg border bg-card p-3">
      <div className="mt-0.5 text-primary">{icon}</div>
      <div className="min-w-0 space-y-0.5">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <div className="text-[14px] leading-6">{children}</div>
      </div>
    </div>
  )
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-1.5 pl-5 text-[15px] leading-7 marker:text-primary/70">
      {items.map((t, i) => (
        <li key={i}>
          <RichText text={t} />
        </li>
      ))}
    </ul>
  )
}

export function FileDetail({ id }: { id: string }) {
  const f = getDataFile(id)
  const [colsState, setColsState] = useState<
    { status: 'loading' } | { status: 'ready'; data?: ColumnSet } | { status: 'error' }
  >({ status: 'loading' })
  useEffect(() => {
    if (!f) return
    let alive = true
    loadColumns().then(
      (all) => alive && setColsState({ status: 'ready', data: all[id] }),
      () => alive && setColsState({ status: 'error' }),
    )
    return () => {
      alive = false
    }
  }, [id, f])
  if (!f) return <NotFound />
  const cols = colsState.status === 'ready' ? colsState.data : undefined
  const related = joins.filter((j) => j.files.includes(f.id))
  return (
    <article>
      <PageHeader eyebrow="データファイル図鑑" title={f.name} lead={f.summary} back={{ to: '/files', label: '図鑑' }} />
      <div className="grid gap-2">
        <Fact icon={<Building2 className="size-4" />} label="作成する病院">
          {f.who}
        </Fact>
        <Fact icon={<Rows3 className="size-4" />} label="単位">
          <p>
            <span className="text-muted-foreground">1行：</span>
            <RichText text={f.unitRow} />
          </p>
          <p>
            <span className="text-muted-foreground">1ファイル：</span>
            <RichText text={f.unitFile} />
          </p>
        </Fact>
        {(f.filename || f.format) && (
          <Fact icon={<FileText className="size-4" />} label="ファイル名・形式">
            {f.filename && <code className="font-mono text-[13px]">{f.filename}</code>}
            {f.format && <p>{f.format}</p>}
          </Fact>
        )}
        <Fact icon={<KeyRound className="size-4" />} label="主なキー項目（行を見分けたり、ほかのファイルと結んだりするときに使う項目）">
          <div className="flex flex-wrap gap-1.5 pt-0.5">
            {f.keys.map((k) => (
              <Badge key={k} variant="outline" className="h-auto text-xs font-normal whitespace-normal">
                {k}
              </Badge>
            ))}
          </div>
        </Fact>
      </div>

      <Tabs defaultValue="uses" className="mt-6">
        <TabsList className="w-full">
          <TabsTrigger value="uses" className="px-2 text-sm">用途</TabsTrigger>
          <TabsTrigger value="pitfalls" className="px-2 text-sm">落とし穴</TabsTrigger>
          <TabsTrigger value="columns" className="px-2 text-sm">項目一覧</TabsTrigger>
        </TabsList>
        <TabsContent value="uses" className="pt-3">
          <h2 className="mb-2 flex items-center gap-1.5 text-base font-bold">
            <Target className="size-4 text-primary" aria-hidden />
            何に使うか
          </h2>
          <List items={f.uses} />
        </TabsContent>
        <TabsContent value="pitfalls" className="pt-3">
          <h2 className="mb-2 flex items-center gap-1.5 text-base font-bold">
            <AlertTriangle className="size-4 text-amber-600" aria-hidden />
            扱うときの落とし穴
          </h2>
          <List items={f.pitfalls} />
        </TabsContent>
        <TabsContent value="columns" className="pt-3">
          <h2 className="mb-2 text-base font-bold">項目一覧（実施説明資料から転記）</h2>
          {f.columnsNote && <p className="mb-2 text-sm leading-6 text-muted-foreground">{f.columnsNote}</p>}
          {colsState.status === 'error' ? (
            <p className="rounded-lg border p-3 text-sm text-destructive">項目一覧を読み込めませんでした。</p>
          ) : (
            <>
              <ColumnTable rows={cols?.columns ?? []} />
              {cols?.extra.map((t) => (
                <div key={t.title} className="mt-6">
                  <h3 className="mb-2 text-[15px] font-bold">{t.title}</h3>
                  <ColumnTable rows={t.rows} />
                </div>
              ))}
            </>
          )}
        </TabsContent>
      </Tabs>

      {related.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-base font-bold">ほかのファイルとのつながり</h2>
          <JoinDiagram joins={related} highlight={f.id} />
        </section>
      )}
      <SourceList refs={f.sources} />
    </article>
  )
}

function ColumnTable({ rows }: { rows: Column[] }) {
  // スマホで横スクロールさせないよう、1項目ずつ縦に並べる
  return (
    <ol className="divide-y rounded-lg border bg-card">
      {rows.map((c, i) => (
        <li key={i} className="space-y-0.5 px-3 py-2.5">
          <p className="flex items-baseline gap-2">
            {c.no != null && (
              <span className="shrink-0 font-mono text-[12px] text-muted-foreground tabular-nums">{c.no}</span>
            )}
            <span className="text-[14px] font-semibold">{c.name}</span>
          </p>
          {c.format && (
            <p className="text-[12px] leading-5 text-muted-foreground">
              {c.format.replace(/（累積\d+）/g, '')}
            </p>
          )}
          {c.meaning && <p className="text-[13px] leading-6">{c.meaning}</p>}
        </li>
      ))}
    </ol>
  )
}
