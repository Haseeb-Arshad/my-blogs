import { createFileRoute } from '@tanstack/react-router'

// Each post is a finished, self-contained Folio page (its own CSS, fonts and figure scripts).
// We serve its HTML exactly as built, so the post looks and behaves the same as the file.
const pages = import.meta.glob<string>('../../../content/posts/*.html', { query: '?raw', import: 'default' })

export const Route = createFileRoute('/blog/$slug')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const load = pages[`../../../content/posts/${params.slug}.html`]
        if (!load) return new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain' } })
        return new Response(await load(), {
          headers: {
            'content-type': 'text/html; charset=utf-8',
            // no caching while writing, so a rebuilt post shows up on reload
            'cache-control': import.meta.env.DEV ? 'no-store' : 'public, max-age=600',
          },
        })
      },
    },
  },
})
