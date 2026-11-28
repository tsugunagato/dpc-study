import { useEffect, useState } from 'react'

/** GitHub Pages では 404 を返さないためにハッシュルーティングを使う。例: #/files/yoshiki1 */
export function currentPath(): string {
  const h = window.location.hash.replace(/^#/, '')
  return h.startsWith('/') ? h : '/learn'
}

export function useHashPath(): string {
  const [path, setPath] = useState(currentPath)
  useEffect(() => {
    const onChange = () => {
      setPath(currentPath())
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return path
}

export function href(path: string): string {
  return `#${path}`
}

export function navigate(path: string) {
  window.location.hash = path
}
