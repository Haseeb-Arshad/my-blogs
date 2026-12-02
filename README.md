# blogs.haseebarshad.me

A TanStack Start site. The front page is a plain list of posts; each post is a finished Folio interactive essay, served exactly as built.

## Layout

| Path | What it is |
|---|---|
| `posts/<slug>/index.html` | A post's source, written with the `folio` skill |
| `posts/<slug>/index.dist.html` | The built, self-contained post (what gets published) |
| `scripts/sync-posts.mjs` | Copies every `index.dist.html` into `content/posts/` and writes `content/posts/index.json` (title, date, read time, read from the post itself) |
| `src/routes/index.tsx` | The front page |
| `src/routes/blog/$slug.ts` | Serves `/blog/<slug>` as the post's HTML, untouched |

## Add a post

1. Write it in `posts/<slug>/index.html` and build it:
   `python C:/Users/DELL/.claude/skills/folio/scripts/build.py posts/<slug>/index.html -o posts/<slug>/index.dist.html`
2. `npm run dev` (or `npm run build`). The sync step picks it up and the front page lists it, newest first, by the byline date.

To keep a post off the site, add `<meta name="draft" content="true">` to its `<head>`.

## Commands

```
npm run dev     # http://localhost:3000
npm run build   # prerenders every page to dist/client
```

## Deploy

The build prerenders the whole site to static files in `dist/client` (`/index.html`, `/blog/<slug>/index.html`, assets). Any static host works: set the build command to `npm run build` and the output directory to `dist/client`, then point `blogs.haseebarshad.me` at it.
