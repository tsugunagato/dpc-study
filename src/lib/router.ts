import { useEffect, useState } from 'react'

export type TabRoot = '/learn' | '/files' | '/search' | '/data' | '/quiz'

const TAB_ROOTS: readonly TabRoot[] = ['/learn', '/files', '/search', '/data', '/quiz']

type TabSnapshot = { path: string; scrollY: number }

const tabSnapshots: Partial<Record<TabRoot, TabSnapshot>> = {}
let pendingRestore: TabRoot | null = null

export function tabRootOf(path: string): TabRoot | null {
  for (const root of TAB_ROOTS) {
    if (path === root || path.startsWith(root + '/')) return root
  }
  return null
}

/** GitHub Pages では 404 を返さないためにハッシュルーティングを使う。例: #/files/yoshiki1 */
export function currentPath(): string {
  const h = window.location.hash.replace(/^#/, '')
  return h.startsWith('/') ? h : '/learn'
}

export function tabHref(root: TabRoot, active: boolean): string {
  return href(active ? root : (tabSnapshots[root]?.path ?? root))
}

export function prepareTabRestore(root: TabRoot): void {
  pendingRestore = root
}

export function useHashPath(): string {
  const [path, setPath] = useState(currentPath)
  useEffect(() => {
    let activePath = currentPath()
    let restoring = false
    let rafId = 0

    const initialRoot = tabRootOf(activePath)
    if (initialRoot) {
      tabSnapshots[initialRoot] = { path: activePath, scrollY: window.scrollY }
    }

    const onScroll = () => {
      if (restoring) return
      const root = tabRootOf(activePath)
      if (root) {
        tabSnapshots[root] = { path: activePath, scrollY: window.scrollY }
      }
    }

    const onChange = () => {
      window.cancelAnimationFrame(rafId)
      restoring = false
      const nextPath = currentPath()
      activePath = nextPath
      const nextRoot = tabRootOf(nextPath)
      const restoreTarget = pendingRestore
      pendingRestore = null

      const saved = nextRoot ? tabSnapshots[nextRoot] : undefined
      const shouldRestore = nextRoot != null && restoreTarget === nextRoot && saved?.path === nextPath

      if (shouldRestore) {
        const savedY = saved.scrollY
        restoring = true
        setPath(nextPath)
        rafId = window.requestAnimationFrame(() => {
          window.scrollTo({ top: savedY })
          restoring = false
        })
        return
      }

      if (nextRoot) {
        tabSnapshots[nextRoot] = { path: nextPath, scrollY: 0 }
      }
      setPath(nextPath)
      window.scrollTo({ top: 0 })
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('hashchange', onChange)
    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('hashchange', onChange)
    }
  }, [])
  return path
}

export function href(path: string): string {
  return `#${path}`
}
