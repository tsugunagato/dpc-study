import { useEffect, useMemo } from 'react'
import { ChevronRight, GraduationCap, MessageCircleQuestion, NotebookPen } from 'lucide-react'
import { chapters, getChapter, getChapterPart } from '@/content/chapters'
import { questions } from '@/content/quiz'
import { href } from '@/lib/router'
import { PageHeader } from '@/components/PageHeader'
import { Blocks } from '@/components/Blocks'
import { SourceList } from '@/components/SourceList'
import { Button } from '@/components/ui/button'
import { NotFound } from './NotFound'
import { useOpenNote } from '@/components/notes/NoteCapture'
import { useNoteHighlights } from '@/components/notes/highlight'
import { useNotes, type ChapterAnchor } from '@/lib/notes'
import { blockHash } from '@/lib/blockHash'

export function ChapterPage({ id, section }: { id: string; section?: string }) {
  const chapter = getChapter(id)
  const openNote = useOpenNote()
  const { notes } = useNotes()
  const open = useMemo(
    () =>
      notes.filter(
        (n): n is typeof n & { anchor: ChapterAnchor } =>
          n.status === 'open' && n.anchor.type === 'chapter' && n.anchor.chapterId === id,
      ),
    [notes, id],
  )
  // 段落の中身が記録したときと同じなら、その段落に印を付ける
  const marked = useMemo(() => {
    const m = new Map<number, Set<number>>()
    for (const n of open) {
      const { sectionIndex: si, blockIndex: bi, blockHash: h } = n.anchor
      const block = bi == null ? undefined : chapter?.sections[si]?.blocks[bi]
      if (bi == null || !block || blockHash(block) !== h) continue
      if (!m.has(si)) m.set(si, new Set())
      m.get(si)!.add(bi)
    }
    return m
  }, [open, chapter])
  useNoteHighlights(open)
  // #/learn/章id/節番号 で開いたら、その節まで動かす
  useEffect(() => {
    if (section == null) return
    const t = window.setTimeout(() => document.getElementById(`sec-${section}`)?.scrollIntoView({ block: 'start' }), 50)
    return () => window.clearTimeout(t)
  }, [section, id])
  if (!chapter) return <NotFound />
  const index = chapters.findIndex((c) => c.id === id)
  const part = getChapterPart(chapter.part)
  const next = chapters[index + 1]
  const quizCount = questions.filter((q) => q.chapter === id).length
  return (
    <article>
      <PageHeader
        eyebrow={part ? `${part.label} ・ 第${index + 1}章` : `第${index + 1}章`}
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
      <p className="-mt-6 mb-10 flex items-start gap-1.5 text-[13px] leading-5 text-muted-foreground">
        <MessageCircleQuestion className="mt-0.5 size-3.5 shrink-0" aria-hidden />
        わからないところは、文字を選ぶと記録できます。
      </p>
      <div className="space-y-12">
        {chapter.sections.map((s, i) => (
          <section key={i} id={`sec-${i}`} className="scroll-mt-4">
            <h2 className="mb-4 border-b pb-2 text-[21px] leading-snug font-bold">{s.heading}</h2>
            <Blocks
              blocks={s.blocks}
              anchor={{ chapterId: id, sectionIndex: i, sectionHeading: s.heading }}
              marked={marked.get(i)}
            />
            {openNote && (
              <button
                type="button"
                onClick={() =>
                  openNote({ anchor: { type: 'chapter', chapterId: id, sectionIndex: i, sectionHeading: s.heading } })
                }
                className="mt-6 flex items-center gap-1 text-[13px] text-muted-foreground hover:text-foreground"
              >
                <MessageCircleQuestion className="size-3.5" aria-hidden />
                この節でわからないところを記録
              </button>
            )}
          </section>
        ))}
      </div>
      <div className="mt-8 grid gap-2">
        {open.length > 0 && (
          <Button asChild variant="ghost" size="lg">
            <a href={href('/notes')}>
              <NotebookPen aria-hidden />
              この章のわからないメモ（{open.length}件）
            </a>
          </Button>
        )}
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
