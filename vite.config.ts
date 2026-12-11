import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

const pkg = JSON.parse(
  readFileSync(new URL('./package.json', import.meta.url), 'utf8'),
) as { version: string }

// https://vite.dev/config/
export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // "prompt": a new version waits until the learner chooses to update, so an
      // update never reloads the page in the middle of a lesson or quiz.
      registerType: 'prompt',
      // injectManifest: our own src/sw.ts is bundled by Vite. (The generated-SW mode embeds
      // absolute paths in quoted strings, which breaks when the project path contains an apostrophe.)
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      injectRegister: false,
      includeAssets: ['favicon.svg', 'icons/apple-touch-icon-180.png'],
      manifest: {
        name: 'Clarisca',
        short_name: 'Clarisca',
        description:
          'A local-first companion for routines, learning, critical thinking, English, and review.',
        theme_color: '#6843D6',
        background_color: '#FBF9FF',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        lang: 'en',
        icons: [
          {
            src: '/icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icons/maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      injectManifest: {
        // App shell, code, bundled lesson content, and the self-hosted fonts.
        // Only Latin subsets are precached; other scripts load on demand when online.
        globPatterns: [
          '**/*.{js,css,html,svg,png,webmanifest}',
          '**/*-latin-*.woff2',
        ],
      },
    }),
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    // shortcut: main chunk is ~510 kB (~163 kB gzip: React, Router, Dexie) and is precached
    // for offline use; split vendor chunks if it grows further.
    chunkSizeWarningLimit: 600,
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    // Full-flow component tests (many user events) can exceed 5s on a loaded machine.
    testTimeout: 15_000,
  },
})
