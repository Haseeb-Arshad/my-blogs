import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'

// Written by scripts/sync-posts.mjs. Nothing links to these, so the prerender has to be told about them.
const unlisted: string[] = JSON.parse(readFileSync(new URL('./content/posts/unlisted.json', import.meta.url), 'utf8'))

export default defineConfig({
  server: { port: 3000 },
  plugins: [
    // Every page is static, so prerender the whole site at build time.
    // crawlLinks follows the front page's links to each /blog/<slug>.
    tanstackStart({
      pages: unlisted.map((slug) => ({ path: `/blog/${slug}` })),
      prerender: { enabled: true, crawlLinks: true, failOnError: true },
    }),
    viteReact(),
  ],
})
