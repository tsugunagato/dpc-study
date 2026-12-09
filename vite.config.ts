import path from 'node:path'
import { execSync } from 'node:child_process'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// GitHub Pages のプロジェクトサイト（https://<user>.github.io/dpc-study/）で配信する
const base = '/dpc-study/'

// わからないメモに「どの版を読んでいたか」を残すため、ビルド元のコミットを埋め込む
function commit() {
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA.slice(0, 7)
  try {
    return execSync('git rev-parse --short HEAD').toString().trim()
  } catch {
    return 'dev'
  }
}

export default defineConfig({
  base,
  define: { __APP_COMMIT__: JSON.stringify(commit()) },
  // lucide の "use client" はブラウザ向けの束では意味がないので、警告を出さない
  build: { rolldownOptions: { checks: { moduleLevelDirective: false } } },
  plugins: [
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      // 登録は src/main.tsx で自前で行う（workbox-window を読み込まないため）
      injectRegister: false,
      includeAssets: ['favicon.ico', 'apple-touch-icon-180x180.png', 'icon.svg'],
      manifest: {
        name: 'Chart',
        short_name: 'Chart',
        description: '厚生労働省の公開資料をもとに、DPCデータを入り口に、レセプト・施設基準・病床機能報告・NDBまで、病院データのしくみを学ぶ学習アプリ',
        lang: 'ja',
        start_url: base,
        scope: base,
        display: 'standalone',
        theme_color: '#0f766e',
        background_color: '#ffffff',
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // 登録を自前にするとプラグインが付けなくなるので、明示する（新しい版がすぐ開いているページを受け持つ）
        clientsClaim: true,
        skipWaiting: true,
        globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest}'],
        // 公開集計の JSON は大きいので事前キャッシュせず、開いたときにキャッシュする
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.startsWith(`${base}data/`),
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'dpc-data', expiration: { maxEntries: 20 } },
          },
        ],
      },
    }),
  ],
  resolve: {
    // React の代わりに Preact（preact/compat）で動かし、配信する JS を小さくする
    alias: [
      { find: '@', replacement: path.resolve(import.meta.dirname, './src') },
      { find: /^react(-dom)?$/, replacement: 'preact/compat' },
      { find: /^react-dom\/client$/, replacement: 'preact/compat/client' },
      { find: /^react\/jsx-runtime$/, replacement: 'preact/compat/jsx-runtime' },
      { find: /^react\/jsx-dev-runtime$/, replacement: 'preact/compat/jsx-dev-runtime' },
    ],
  },
})
