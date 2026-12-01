import { getDataFile, type Join } from '@/content/files'
import { href } from '@/lib/router'
import { cn } from '@/lib/utils'

/** 結合キーの図。スマホ幅でも崩れないよう、ファイルの組ごとに縦に並べる */
export function JoinDiagram({ joins, highlight }: { joins: Join[]; highlight?: string }) {
  return (
    <ol className="space-y-3" data-shot="結合キーの図">
      {joins.map((j, i) => (
        <li key={i} className="rounded-xl border bg-card p-3">
          <div className="flex items-stretch gap-2">
            <FileNode id={j.files[0]} active={highlight === j.files[0]} />
            <div className="flex min-w-0 flex-1 flex-col items-center justify-center">
              <div className="flex flex-wrap justify-center gap-1">
                {j.keys.map((k) => (
                  <span
                    key={k}
                    className="rounded-md bg-primary/10 px-1.5 py-0.5 text-[11px] leading-4 font-medium text-primary"
                  >
                    {k}
                  </span>
                ))}
              </div>
              <div className="relative my-1.5 h-px w-full bg-primary/50" aria-hidden>
                <span className="absolute top-1/2 left-0 size-1.5 -translate-y-1/2 rounded-full bg-primary" />
                <span className="absolute top-1/2 right-0 size-1.5 -translate-y-1/2 rounded-full bg-primary" />
              </div>
            </div>
            <FileNode id={j.files[1]} active={highlight === j.files[1]} />
          </div>
          <p className="mt-2 text-[13px] leading-5 text-muted-foreground">{j.summary}</p>
        </li>
      ))}
    </ol>
  )
}

function FileNode({ id, active }: { id: string; active?: boolean }) {
  const f = getDataFile(id)
  return (
    <a
      href={href(`/files/${id}`)}
      className={cn(
        'flex w-[5.5rem] shrink-0 items-center justify-center rounded-lg border px-1.5 py-2 text-center text-[12px] leading-4 font-semibold',
        active ? 'border-primary bg-primary text-primary-foreground' : 'bg-secondary hover:bg-accent',
      )}
    >
      {f?.short ?? id}
    </a>
  )
}
