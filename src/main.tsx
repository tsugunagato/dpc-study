import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// オフラインで読めるよう、サービスワーカー（vite-plugin-pwa が作る sw.js）を登録する。
// 新しい版が有効になったら、読み込み直して切り替える（最初に入ったときは読み込み直さない）
if ('serviceWorker' in navigator) {
  const sw = navigator.serviceWorker
  let controlled = !!sw.controller
  sw.addEventListener('controllerchange', () => {
    if (controlled) window.location.reload()
    controlled = true
  })
  sw.register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL })
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
