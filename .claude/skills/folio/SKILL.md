---
name: folio
description: Write and build long-form blog posts as interactive, figure-driven essays in a calm editorial style (warm paper, one hot accent, a serif for reading, a sans for structure, a mono for numbers, hand-built SVG charts that draw themselves on). Use whenever the user asks to write a blog post, article, essay, explainer, engineering post, technical deep-dive, launch post or newsletter issue, asks to "turn this into a blog", "make it look like the Archil post", "use folio", or wants charts, diagrams, interactive figures, sidenotes or a data-driven story in a post. Also use to restyle an existing post into this look, or to add a figure to a post already built with folio. In this repo it is the only way posts for blogs.haseebarshad.me are written.
---

# Folio — interactive essays that explain one idea with figures

Folio is a writing method plus a design system, reverse-engineered from a reference engineering essay whose craft is unusually high: every number is concrete, every claim gets a figure, every figure is a small instrument the reader can operate, and the visual system is so restrained that the one orange accent always means "look here — this is the answer."

A Folio post is **one self-contained HTML file** (fonts from Google Fonts, everything else inline). It works on any host, any CMS that accepts raw HTML, or as a static page.

## Files in this skill

| Path | What it is | When to read |
|---|---|---|
| `assets/folio.css` | The full stylesheet: tokens, type, prose, sidenotes, figures, controls, tables, diagrams, animations. Scoped under `.folio`. | Skim the token block before writing CSS of your own. |
| `assets/folio.js` | Zero-dependency figure kit: `scatter`, `numberLine`, `cube`, `sieve`, `flow`, controls, tooltip, tween, formatters. | Read the header comment and the opts block of any chart you use. |
| `assets/template.html` | A complete working post using every component. **Always start from a copy of this.** | Every time. |
| `scripts/build.py` | Inlines `folio.css` + `folio.js` into the post → one `.dist.html` file. | At the end. |
| `references/writing.md` | The voice, structure and sentence rules. | **Before writing a single word of prose.** |
| `references/design-system.md` | Every token, type size, spacing value, radius, shadow and motion timing, with the reasoning. | When making any visual decision not already in the template. |
| `references/components.md` | Copy-paste HTML for each component and when to use it. | When placing components. |
| `references/catalogue.md` | **The claim → figure catalogue**, with a worked example in this repo for each figure, the control to give it, the responsive `liveSvg` helper and the bugs to check for. | **Before choosing any figure.** |
| `references/figures.md` | Chart anatomy and recipes, choosing the hero, the SVG + animation techniques, the 3D canvas, accessibility. | When building a figure. |

## Workflow

0. **Read the house rules below and `CLAUDE.md` at the repo root.** They record what the author has already asked for and rejected.
1. **Get the brief.** You need: the topic, the one claim the post makes, the audience, what the author/brand is (name for the top bar, accent colour if not orange), and any real data. If the user gives only a topic, ask at most one round of questions (claim, audience, data source); otherwise proceed with sensible defaults and say what you assumed.
2. **Find the frame.** Folio posts work best when one idea can be turned into a *space*: a few named dimensions (letters like *w, r, c, d*), with the things being compared as points in it. Write that down as a display equation (`S = (w, r, c, d)`). If the topic has no numbers, the frame can be a process (stack / pipeline / timeline) instead — see `references/figures.md` → "Choosing a figure".
3. **Outline** (show it to the user for long posts): title (offer 3–4 variants), dek, lede, 4–7 numbered sections each with a one-line purpose, **the sentence each figure proves and the figure chosen for it** (`references/catalogue.md`), the hero and why its form fits, the honest-losses section, the appendix table. Read `references/writing.md` first. Save the outline as `posts/<slug>/OUTLINE.md`.
4. **Assemble the data** into one JS array at the top of the script — every figure, note and table reads from it. Never type the same number twice. Mark estimates in a sidenote or table note. **Do not invent statistics and present them as facts**; if the user has no data, use clearly labelled illustrative numbers and tell them which ones to replace.
5. **Copy the template** to `posts/<slug>/index.html` (the slug is short kebab-case; it becomes the URL `/blog/<slug>`). Copy `assets/folio.css` and `assets/folio.js` beside it while drafting. Replace the content section by section; keep the structure and delete components you don't need. Use the site chrome from `posts/tweet-model/index.html` (top bar, byline, footer), not the template's placeholder brand.
6. **Build the figures** with `folio.js`: `references/catalogue.md` says which figure, `references/figures.md` says how. Each figure: panel → optional controls → chart → legend → live `fig-note` sentence → caption with **Figure N.**
7. **Build and verify.** From the repo root, `python .claude/skills/folio/scripts/build.py posts/<slug>/index.html` writes `posts/<slug>/index.dist.html`. Preview the post alone, or run the site (`npm run dev`, launch config `blogs-site`) and open `http://localhost:3000/blog/<slug>`. Open it in a browser (preview server or the browser pane), and check: no console errors, every control works, overlays draw on, tooltips appear, layout at 375 px and ~1300 px wide (sidenotes move to the margin ≥ 1260 px), reduced-motion still shows final states. Fix, rebuild, re-check.
8. **Deliver**: the `.dist.html` path, the local URL and a 3-line summary of the post's argument. Run `npm run build` to confirm it prerenders. Don't commit or push unless asked.

## House rules for this site (from the author's feedback)

- **The site.** Posts live in `posts/<slug>/`. Only `index.dist.html` is published; `npm run dev` and `npm run build` sync it to `/blog/<slug>` unchanged. Never restyle a post through the app. Add `<meta name="draft" content="true">` to keep a post off the site.
- **Chrome.** The top-bar brand is "Haseeb Arshad" linking to `/`; the nav is Writing → `/` and About → `https://haseebarshad.me`. The byline has exactly three spans: `Haseeb Arshad`, the date as "December 2, 2026", and "N min read · N figures". The sync script reads the date and read time from those spans. The footer is "© year Haseeb Arshad" plus "All writing" and haseebarshad.me.
- **No eyebrow** unless the author asks for one.
- **Headlines:** offer 3–4 plain variants and let the author choose. They like "How …" titles.
- **The hero fits the idea.** The author rejected the cube on a post that wasn't a three-number comparison.
- **No tangents.** Ask before adding related research or "see also" material; the author cut an unrelated research section from the first post.
- **Numbers from primary files only.** Read the JSON, logs or README; flag inconsistencies in a sidenote.
- **Check on a phone**: 375 px wide, every figure, in the browser pane.
- **Reuse before you build.** If a figure in `posts/*/index.html` already does the job, copy it. If you build a new reusable figure, add it to `assets/folio.js` and list it in `references/catalogue.md`, so the next post gets it.
- Companion notes that aren't published (an outline, a how-to-reproduce guide) can sit next to the post as `.md` files.

## Non-negotiables (the things that make it look like *this* and not a template)

- **One accent, one meaning.** `--accent` (#ff4a1c) only marks *our answer / the thing the post argues for / the active state*. Never decoration, never section colours, never gradients. Text in accent uses `--accent-ink` (#cf380b). Good/bad verdicts use muted green/red, not the accent.
- **Three typefaces, three jobs.** Source Serif 4 for reading text (20px / 1.7, 680px measure) and italic math variables; Geist for headings, UI, captions, labels; Geist Mono for every number in a figure or table (tabular-nums). Never mix these roles.
- **Warm paper, cool ink.** Panels are `#f6f5f1`, rules are warm greys (`#e8e6e1`, `#c9c6be`); ink is a cool near-black `#141519` in three steps. No pure black text, no pure grey lines, no borders on panels — panels are flat fills with 18px radius.
- **Figures break out, prose doesn't.** Prose column 680px; figures 1100px; sidenotes float into the right margin on wide screens.
- **No shadows except** on controls that sit "above" the panel (pressed segment, toggle pill, tooltip). No card shadows, no glassmorphism, no emoji, no icons in prose, no stock imagery.
- **The hero fits the idea; never default to the cube.** The hero is the whole argument in one picture, so pick it from what the post argues (`references/figures.md` → "Choosing the hero"). Use `Folio.cube` only when the post compares items on three numbers. A process that filters or selects gets `Folio.sieve`. Anything else gets a bespoke canvas built on the same projection (layers, a timeline in depth, a field, a network). If no 3D form is honest, the hero is a 2D figure.
- **Motion explains, never decorates.** Lines draw on (1.1s, ease-in-out), markers pop in staggered 180ms apart, areas fade in after the line (0.9s delay), data morphs over 400ms. Nothing moves on scroll except a one-time reveal; nothing loops except the 3D hero's slow idle spin. Everything honours `prefers-reduced-motion`.
- **Every figure is captioned and numbered**, every control is labelled in plain words ("Writes acknowledged within"), and every interactive figure has a live sentence (`fig-note`, `aria-live="polite"`) saying what the reader is looking at.
- **Numbers carry units with a space** (`2 ms`, `4 h`, `11 nines`; money as a dollar sign then the amount) and sensible precision; verdicts read like speech (`16× faster`, `same`, `+16%`).

## Brand safety

This style was learned from a real company's post. Use the *design language*, never their identity: no Archil name, logo, product claims, copy or data in the user's posts unless the user is Archil. The top-bar brand, accent colour and content always belong to the user. To re-brand, change `--accent`, `--accent-ink`, `--accent-wash`, `--accent-soft` (keep the accent saturated and warm or vivid enough to pop on warm paper, and keep `--accent-ink` ≥ 4.5:1 on white).
