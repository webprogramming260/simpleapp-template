import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config'
import app from './app.config.js'

// `npm run icons` turns public/logo.svg into the favicon and home-screen icons.
// The logo has its own background, so it runs edge to edge.
const edgeToEdge = { padding: 0, resizeOptions: { background: app.themeColor } }

export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...minimal2023Preset,
    transparent: { ...minimal2023Preset.transparent, padding: 0 },
    maskable: { ...minimal2023Preset.maskable, ...edgeToEdge },
    apple: { ...minimal2023Preset.apple, ...edgeToEdge },
  },
  images: ['public/logo.svg'],
})
