import { defineConfig } from '@vite-pwa/assets-generator/config'

// ホーム画面に置くアイコン。元は角を丸めていない icon-bleed.svg（地の色が端まである正方形）
// - apple-touch-icon：iOS が角を丸めるので、余白なし・透過なしの正方形にする
// - maskable（Android）：中心から半径40%の円（セーフゾーン）に図柄が収まるよう、地の色で少しだけ余白を足す
const bg = '#0f766e'
export default defineConfig({
  preset: {
    transparent: { sizes: [], favicons: [] },
    maskable: { sizes: [512], padding: 0.12, resizeOptions: { background: bg } },
    apple: { sizes: [180], padding: 0, resizeOptions: { background: bg } },
  },
  images: ['public/icon-bleed.svg'],
})
