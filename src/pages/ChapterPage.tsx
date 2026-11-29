import { ChevronRight, GraduationCap } from 'lucide-react'
import { chapters, getChapter } from '@/content/chapters'
import { questions } from '@/content/quiz'
import { href } from '@/lib/router'
import { PageHeader } from '@/components/PageHeader'
import { Blocks } from '@/components/Blocks'
import { SourceList } from '@/components/SourceList'
import { Button } from '@/components/ui/button'
import { NotFound } from './NotFound'

export function ChapterPage({ id }: { id: string }) {
  const chapter = getChapter(id)
  if (!chapter) return <NotFound />
  const index = chapters.findIndex((c) => c.id === id)
  const next = chapters[index + 1]
  const quizCount = questions.filter((q) => q.chapter === id).length
  return (
    <article>
      <PageHeader
        eyebrow={`第${index + 1}章`}
        title={chapter.title}
        lead={chapter.lead}
        back={{ to: '/learn', label: '学ぶ' }}
      />
      <nav aria-label="この章の見出し" className="mb-10 rounded-lg border bg-card p-4">
        <ol className="space-y-1 text-sm">
          {chapter.sections.map((s, i) => (
            <li key={i}>
              <a href={`#/learn/${id}`} onClick={(e) => {
                e.preventDefault()
                document.getElementById(`sec-${i}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }} className="text-muted-foreground hover:text-foreground">
                {i + 1}. {s.heading}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <div className="space-y-12">
        {chapter.sections.map((s, i) => (
          <section key={i} id={`sec-${i}`} className="scroll-mt-4">
            <h2 className="mb-4 border-b pb-2 text-[21px] leading-snug font-bold">{s.heading}</h2>
            <Blocks blocks={s.blocks} />
          </section>
        ))}
      </div>
      <div className="mt-8 grid gap-2">
        {quizCount > 0 && (
          <Button asChild size="lg">
            <a href={href(`/quiz/${id}`)}>
              <GraduationCap aria-hidden />
              この章のクイズ（{quizCount}問）
            </a>
          </Button>
        )}
        {next ? (
          <Button asChild variant="outline" size="lg">
            <a href={href(`/learn/${next.id}`)}>
              次の章：{next.title}
              <ChevronRight aria-hidden />
            </a>
          </Button>
        ) : (
          <Button asChild variant="outline" size="lg">
            <a href={href('/files')}>
              付録：データファイル図鑑
              <ChevronRight aria-hidden />
            </a>
          </Button>
        )}
      </div>
      <SourceList refs={chapter.sources} />
    </article>
  )
}
