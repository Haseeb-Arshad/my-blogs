// Copies every built Folio post (posts/<slug>/index.dist.html) into content/posts/<slug>.html,
// untouched, and writes content/posts/index.json for the front page.
// Run automatically by `npm run dev` and `npm run build`.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync, rmSync } from 'node:fs'
import { join } from 'node:path'

const root = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')
const src = join(root, 'posts')
const out = join(root, 'content', 'posts')
rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })

const text = (html, re) => {
  const m = html.match(re)
  return m ? m[1].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;/g, '’').trim() : ''
}

// "December 2, 2026" -> "2026-12-02", read in local time so the day never shifts
const isoDate = (d) => {
  const t = new Date(d)
  if (Number.isNaN(t.getTime())) return ''
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`
}

const posts = []
const unlisted = [] // served and prerendered, but not on the front page
for (const slug of readdirSync(src, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name)) {
  const file = join(src, slug, 'index.dist.html')
  if (!existsSync(file)) continue
  const html = readFileSync(file, 'utf8')
  if (/<meta name="draft" content="true"/.test(html)) continue // opt out of publishing
  if (/<meta name="unlisted" content="true"/.test(html)) {
    unlisted.push(slug)
    writeFileSync(join(out, `${slug}.html`), html)
    continue
  }
  const spans = [...(html.match(/<div class="byline">([\s\S]*?)<\/div>/)?.[1] ?? '').matchAll(/<span>([\s\S]*?)<\/span>/g)].map((m) => m[1].trim())
  const date = spans[1] ?? ''
  posts.push({
    slug,
    title: text(html, /<title>([\s\S]*?)<\/title>/),
    description: text(html, /<meta name="description" content="([^"]*)"/),
    eyebrow: text(html, /<p class="eyebrow">([\s\S]*?)<\/p>/),
    date,
    iso: isoDate(date),
    readTime: (spans[2] ?? '').split('·')[0].trim(),
  })
  writeFileSync(join(out, `${slug}.html`), html)
}
posts.sort((a, b) => b.iso.localeCompare(a.iso))
writeFileSync(join(out, 'index.json'), JSON.stringify(posts, null, 2) + '\n')
writeFileSync(join(out, 'unlisted.json'), JSON.stringify(unlisted) + '\n')
console.log(`synced ${posts.length} post${posts.length === 1 ? '' : 's'}: ${posts.map((p) => p.slug).join(', ')}`)
