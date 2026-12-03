import { defineConfig } from '@vite-pwa/assets-generator/config'

// ファビコンと、角を丸めた透過のアイコン（manifest の purpose: any）。元は角丸の icon.svg
export default defineConfig({
  preset: {
    transparent: { sizes: [64, 192, 512], favicons: [[48, 'favicon.ico']] },
    maskable: { sizes: [] },
    apple: { sizes: [] },
  },
  images: ['public/icon.svg'],
})
