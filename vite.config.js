import { execSync } from 'node:child_process'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'
import app from './app.config.js'

// The commit this was built from, shown in the footer.
function buildInfo() {
  let version = process.env.GITHUB_SHA?.slice(0, 7) || 'dev'
  try {
    version = execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()
  } catch {
    // Not a git checkout, or no commits yet.
  }
  return { version, builtAt: new Date().toISOString() }
}

const escapeHtml = (text) => text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

export default defineConfig({
  // Relative, so the site works at any path (GitHub Pages serves /<repo>/).
  base: './',
  define: { __BUILD__: JSON.stringify(buildInfo()) },
  plugins: [
    {
      // Fills {{name}} and friends in index.html from app.config.js.
      name: 'app-config-html',
      transformIndexHtml: (html) => html.replace(/\{\{(\w+)\}\}/g, (match, key) => (key in app ? escapeHtml(app[key]) : match)),
    },
    react(),
    tailwindcss(),
    // Makes the app installable. The service worker caches the built site only,
    // never data from Supabase.
    VitePWA({
      registerType: 'autoUpdate',
      includeManifestIcons: false,
      manifest: {
        id: './',
        name: app.name,
        short_name: app.shortName,
        description: app.description,
        start_url: './',
        scope: './',
        display: 'standalone',
        theme_color: app.themeColor,
        background_color: app.backgroundColor,
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,ico,png,svg}'], cleanupOutdatedCaches: true },
    }),
  ],
  test: {
    include: ['tests/{unit,db}/**/*.test.js'],
    // Starting Postgres in-process takes a few seconds on slow machines.
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
})
