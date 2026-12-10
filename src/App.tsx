import { lazy, Suspense } from 'react'
import { useHashPath } from '@/lib/router'
import { Monitor, Moon, Sparkles, Sun } from 'lucide-react'
import { themeLabel, useTheme } from '@/lib/theme'
import { isDopaPage, useDopa } from '@/lib/dopa'
import { cn } from '@/lib/utils'
import { BottomNav } from '@/components/BottomNav'
import { AppFooter } from '@/components/AppFooter'
import { LearnIndex } from '@/pages/LearnIndex'
import { ChapterPage } from '@/pages/ChapterPage'
import { FilesIndex } from '@/pages/FilesIndex'
import { FileDetail } from '@/pages/FileDetail'
import { SqlPage } from '@/pages/SqlPage'
import { SearchPage } from '@/pages/SearchPage'
import { SourcesPage } from '@/pages/SourcesPage'
import { DecodePage } from '@/pages/DecodePage'
import { DataPage } from '@/pages/DataPage'
import { QuizIndex } from '@/pages/QuizIndex'
import { QuizRun } from '@/pages/QuizRun'
import { Flashcards } from '@/pages/Flashcards'
import { NotFound } from '@/pages/NotFound'
import { NotesPage } from '@/pages/NotesPage'
import { NoteCaptureProvider } from '@/components/notes/NoteCapture'

// ドパガキモードの演出は、モードをオンにしたときだけ読み込む
const DopaLayer = lazy(() => import('@/components/DopaLayer').then((m) => ({ default: m.DopaLayer })))
const DopaPage = lazy(() => import('@/pages/DopaPage').then((m) => ({ default: m.DopaPage })))

function route(path: string, dopa: boolean) {
  const [, top, sub, sub2] = path.split('/')
  switch (top) {
    case 'learn':
      return sub ? <ChapterPage key={sub} id={sub} section={sub2} /> : <LearnIndex />
    case 'files':
      if (sub === 'sql') return <SqlPage />
      return sub ? <FileDetail key={sub} id={sub} /> : <FilesIndex />
    case 'search':
      if (sub === 'decode') return <DecodePage />
      return sub === 'sources' ? <SourcesPage /> : <SearchPage />
    case 'data':
      return <DataPage />
    case 'quiz':
      return sub ? <QuizRun key={sub} chapter={sub} /> : <QuizIndex />
    case 'cards':
      return <Flashcards />
    case 'notes':
      return <NotesPage />
    // モードがオフのときは、転生のページもないものとして扱う
    case 'dopa':
      return dopa ? (
        <Suspense fallback={null}>
          <DopaPage />
        </Suspense>
      ) : (
        <NotFound />
      )
    default:
      return <NotFound />
  }
}

export default function App() {
  const path = useHashPath()
  const { theme, next, cycle } = useTheme()
  const dopa = useDopa()
  const ThemeIcon = theme === 'light' ? Sun : theme === 'dark' ? Moon : Monitor
  const tabPath = path.startsWith('/cards') ? '/quiz' : path.startsWith('/notes') ? '/learn' : path
  return (
    <div className="min-h-dvh bg-background">
      <div className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="mx-auto flex h-12 max-w-2xl items-center gap-2 px-4">
          <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" className="size-6 rounded-md" />
          <a href="#/learn" className="flex items-baseline gap-2">
            <span className="text-[16px] font-bold tracking-wide">Chart</span>
            <span className="text-[11px] text-muted-foreground">カルテ - 病院データ帳</span>
          </a>
          <span className="ml-auto rounded-full border px-2 py-0.5 text-[10px] text-muted-foreground">非公式</span>
          <button
            type="button"
            onClick={dopa.toggle}
            aria-label={`ドパガキモード：${dopa.on ? 'オン（押すとオフ）' : 'オフ（押すとオン）'}`}
            title={`ドパガキモード：${dopa.on ? 'オン' : 'オフ'}`}
            className={cn(
              'flex size-8 items-center justify-center rounded-md hover:bg-muted',
              dopa.on ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <Sparkles className={cn('size-[18px]', dopa.on && 'fill-primary/20')} aria-hidden />
          </button>
          <button
            type="button"
            onClick={cycle}
            aria-label={`外観：${themeLabel[theme]}（押すと${themeLabel[next]}）`}
            title={`外観：${themeLabel[theme]}`}
            className="-mr-1.5 flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <ThemeIcon className="size-[18px]" aria-hidden />
          </button>
        </div>
      </div>
      <NoteCaptureProvider>
        <main className="mx-auto max-w-2xl px-4 pt-5 pb-24">
          {route(path, dopa.on)}
          <AppFooter />
        </main>
      </NoteCaptureProvider>
      {dopa.on && isDopaPage(path) && (
        <Suspense fallback={null}>
          <DopaLayer path={path} />
        </Suspense>
      )}
      <BottomNav path={tabPath} />
    </div>
  )
}
