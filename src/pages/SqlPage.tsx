import { sqlSamples } from '@/content/sqlSamples'
import { PageHeader } from '@/components/PageHeader'
import { Blocks } from '@/components/Blocks'
import { SourceList } from '@/components/SourceList'

export function SqlPage() {
  const c = sqlSamples
  return (
    <article>
      <PageHeader eyebrow="データファイル図鑑" title={c.title} lead={c.lead} back={{ to: '/files', label: '図鑑' }} />
      <div className="space-y-8">
        {c.sections.map((s, i) => (
          <section key={i}>
            <h2 className="mb-3 border-l-4 border-primary pl-3 text-lg font-bold">{s.heading}</h2>
            <Blocks blocks={s.blocks} />
          </section>
        ))}
      </div>
      <SourceList refs={c.sources} />
    </article>
  )
}
