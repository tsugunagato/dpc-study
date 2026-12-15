import { useLayoutEffect } from 'react'
import { useStoredState } from './storage'

type Theme = 'system' | 'light' | 'dark'

function parseTheme(raw: unknown): Theme {
  return raw === 'light' || raw === 'dark' || raw === 'system' ? raw : 'system'
}

export const themeLabel: Record<Theme, string> = {
  system: '端末に合わせる',
  light: 'ライト',
  dark: 'ダーク',
}

const order: Theme[] = ['system', 'light', 'dark']
const media = () => window.matchMedia('(prefers-color-scheme: dark)')

/** html の .dark を付け外しする。index.html の先読みスクリプトと同じ判定 */
function apply(theme: Theme) {
  const dark = theme === 'dark' || (theme === 'system' && media().matches)
  document.documentElement.classList.toggle('dark', dark)
}

export function useTheme() {
  const [theme, setTheme] = useStoredState<Theme>('theme', 'system', parseTheme)
  // 描画前に .dark を切り替え、ボタンの表示と配色が1フレームずれないようにする
  useLayoutEffect(() => {
    apply(theme)
    if (theme !== 'system') return
    // 端末に合わせるときは、端末側の切り替えにも追従する
    const m = media()
    const onChange = () => apply('system')
    m.addEventListener('change', onChange)
    return () => m.removeEventListener('change', onChange)
  }, [theme])
  const next = order[(order.indexOf(theme) + 1) % order.length]
  return { theme, next, cycle: () => setTheme(next) }
}
