---
name: dossier
description: Build cinematic, story-driven scroll pieces (scrollytelling). Story cards scroll over a pinned picture that changes with every beat. That picture can be a 3D world whose camera flies between places, a device screen, a phone, a sheet of paper, or nothing but the page. Each piece gets its own world, palette (one key colour and a time of day, turned into gradients) and plot, all invented from the story; the skill asks about the story first and scales from simple to cinematic. Use whenever the user wants a story, investigation, case study or explainer told by following one person, case or object through a system, a journey or a day. Also use when they ask for scrollytelling, a cinematic or narrative post, a 3D background or 3D world that moves on scroll, a piece "like the AI kill-chain site" or "like the Airwars story", or say "use dossier". Also use to extend, fix or restyle a story already built with dossier. On blogs.haseebarshad.me, folio stays the default for data essays with charts; dossier is the choice when the piece is a story.
---

# Dossier: stories told as you scroll

Dossier is a storytelling method plus a design system. The reader follows **one case** (a person, a parcel, a request, a clause) as cards scroll over a pinned picture, and the picture answers every card. The design language was learned from a much-praised investigative scroll story and rebuilt here from scratch.

Nothing about a dossier piece is fixed except that method. **Every piece invents its own concept** from what is asked: its plot shape, its world, what the picture is, its colours and how much spectacle it needs. A story about a loan can live inside a lender's console. A story about a parcel can be a flight across a night-time city. A story about a letter can be a globe. A quiet story can be paper and a single hero. The two finished examples in `assets/` show two very different answers; neither is a mould.

A dossier story is **one self-contained HTML file** (fonts from Google Fonts, everything else inline) with no dependencies. The 3D is drawn by hand on a 2D canvas.

## Files in this skill

| Path | What it is | When to read |
|---|---|---|
| `assets/template.html` | Example 1, **cinematic**: a fictional loan refusal told inside the lender's screens. A device stage with panels, a map camera and a cursor; a counter-record in a browser. Uses nearly every component. | When the story happens on screens. |
| `assets/example-world.html` | Example 2, **standard**: a fictional parcel crossing a city at night. No screen anywhere: the 3D city is the stage, each card flies the camera to a place, labels follow the places, and the palette is generated from one colour at night. | When the story happens in a place. |
| `assets/gallery.html` | A working tool: every built-in world in six generated palettes, plus a box to try any key colour and time of day. Open it to choose a world and colours by looking. | When choosing the world and palette. |
| `assets/dossier.css` | Tokens, presets, hero, paper, cards, notes, the note sheet, frames, world labels, the screen UI kit, phone layout, reduced motion. Scoped under `.dossier`. | Skim the token block before writing CSS. |
| `assets/dossier.js` | The engine: palette generator, 3D renderer and scenes, hero, stages (`data-when`, `data-hot`, `data-cam`, `data-click`, `data-mode`, `data-shot`, `data-pin`), map, graph, chapters, notes and the note sheet, terms, effects. | Read the header comment, then the comment above any function you use. |
| `scripts/build.py` | Inlines the CSS and JS, writes `index.dist.html`, warns about leftovers and two markup mistakes. | At the end. |
| `references/story.md` | **Plot shapes** (chain, journey, mystery, day in the life, before and after, tour, countdown), inventing concepts, the beat rules, notes, titles, the outline worksheet. | **Before writing a word.** |
| `references/backdrop.md` | The 3D worlds: choosing one from the story, tags, hero keyframes, shots and labels in a world stage, scene options, wrapping or writing a scene, motion and cost, checking it. | When choosing or tuning the world. |
| `references/design-system.md` | The palette generator (key colour + time of day → every token and gradient), choosing a key colour, surfaces, colour meanings, type, shape, motion, and **what not to add**. | Before any colour, type or motion decision. |
| `references/components.md` | Markup for every component and data attribute: frames, steps, world stages, shots, labels, cards, notes and the note sheet, the screen UI kit. | When building a stage. |

## Dossier or folio?

- **folio**: one *idea*, proved with figures. The reader operates charts. The unit is the claim.
- **dossier**: one *case*, followed through *steps*. The reader watches it unfold. The unit is the beat.

If the request could go either way, ask "is there a protagonist who moves through steps?" Yes means dossier. Never modify the folio skill from here.

## Workflow

0. **Read the house rules below and `CLAUDE.md` at the repo root.** They record what the author has already decided.

1. **Ask about the story first.** Before outlining or choosing anything visual, ask the author, in one round (AskUserQuestion, up to four questions; skip any the request already answers):
   - **The case and the point.** Who or what do we follow, and what should a reader know or feel at the end?
   - **Real or invented.** A real case (with sources), a labelled composite, or fiction?
   - **How fancy.** Simple, standard or cinematic (table below). Recommend one from the topic.
   - **Sources and constraints.** What they already have, plus any place, mood, colour or length they want.
   If the author says "you decide", decide, and say what you chose and why in one line each.

2. **Invent 2–3 concepts and let the author pick.** Each concept is a short paragraph plus five labelled choices:
   - **plot shape** (`references/story.md` §1): chain, journey, mystery, day in the life, before and after, tour or countdown
   - **world**: what the 3D shows and what is marked in it (`references/backdrop.md` §1), or "no 3D"
   - **picture**: what the pinned stage shows (a world, a device screen, a phone, a sheet of paper, or none) and why
   - **palette**: a key colour, a time of day and an accent, each chosen for a reason from the story (`references/design-system.md` §1)
   - **fanciness**: simple, standard or cinematic
   The concepts must differ in substance, not just colour: a different plot shape or a different picture. Recommend one. Open `assets/gallery.html` (launch config `dossier-demo`, then `/gallery.html`) when a choice of world or palette is easier to make by looking.

3. **Map the story** with the plot shape's table in `references/story.md` §2. For a chain, that means the stages, what each sees and does, and where each is known to fail. For a journey, it is the stops, handovers and clock times. The table is the skeleton.

4. **Outline** in `posts/<slug>/OUTLINE.md` using the worksheet in `references/story.md` §8. Include 3–4 title variants, the hook, every beat (card text, what the picture does, any note), the turn, the zoom-out claims with sources, and the last line. Show it to the author before building anything longer than simple.

5. **Start from the nearest example**, copied to `posts/<slug>/index.html` with `dossier.css` and `dossier.js` beside it while drafting. Use `example-world.html` for a story in a place and `template.html` for a story on screens. For simple, start from either and delete the stages. Replace every word and delete every component you don't use. The examples' structure is a starting point, not a requirement.

6. **Build the world and the picture.**
   - **Palette:** `data-key`, `data-time` and optionally `data-accent` on `.dossier`.
   - **Hero world:** `Dossier.init({ hero: { scene, ... } })`.
   - **World stage:** `canvas.dz-world`, a `data-shot` per step and `[data-pin]` labels.
   - **Device stage:** UI-kit markup, with `data-when`, `data-hot`, `data-cam` and `data-click`.
   See `references/components.md`.

7. **Write the cards and notes** to the rules in `references/story.md` §3–5.

8. **Build and verify.** From the repo root, run `python .claude/skills/dossier/scripts/build.py posts/<slug>/index.html` and fix every warning it prints. Run `npm run dev` (launch config `blogs-site`) and open `/blog/<slug>` in the browser pane. Scroll **every** step at about 1300 px and at 375 px, and check:
   - the picture changes on every card
   - the subject or place a card talks about is never hidden behind it
   - labels sit on their places
   - any cursor lands on its target
   - each note with more grows into its sheet and shrinks back into place, and terms show their definition
   - scrolling stays smooth while the 3D moves
   - there are no console errors
   - reduced motion still shows every final state.

   When screenshots are unreliable (a hidden or tiny pane), measure instead. `world.project(tag)` gives a place's screen position, so you can compare it with the card's rectangle (see Pitfalls).

9. **Deliver**: the `.dist.html` path, the local URL, and a three-line summary of the story. Run `npm run build` to confirm it prerenders. Don't commit or push unless asked.

## How fancy

Pick from the story, not from ambition. A quiet personal story is often better simple.

| Level | What it has | Good for |
|---|---|---|
| **Simple** | A hero with a 3D world (or a still one), paper sections, one or two notes, a charcoal close. No pinned stage. | Short pieces, personal stories, one idea that still wants an opening shot. |
| **Standard** | Simple, plus **one** pinned stage, usually a world stage (bare frame) or one plain screen, with 6–10 cards and labels or a few panel changes. | Most stories: a journey, a tour, a day. `example-world.html` is this level. |
| **Cinematic** | Two or more stages, a device or phone with a full UI kit, cursor clicks, map camera, typing and counting effects, a paper pivot, a counter-record. | Investigations and chains with a reveal. `template.html` is this level. |

## The storyline in one screen

Every plot shape uses the same frame around its middle. `references/story.md` has the middles.

| # | Part | What it does | Carried by |
|---|---|---|---|
| 0 | **Cold open** | Two short lines over the 3D world: the outcome or the promise, then the turn. Then a line or two of context, then the title. | `.dz-hero` steps over `canvas.dz-backdrop` |
| 1 | **Orientation** | Correct the common picture, say what's real and what's invented, name the chapters, end on a pivot line. | `.dz-paper`, `a.dz-chap`, `.dz-pivot` |
| 2 | **The middle** | The plot shape: a chain of stages, the stops of a journey, the clues of a mystery, the hours of a day. One beat per card, and the picture answers each one. | one or more `.dz-stage` (world, device, phone, paper, bare) |
| 3 | **The turn** | What the middle adds up to: the system's verdict and the counter-record (chain), the arrival (journey), the answer (mystery), the after (before and after). | final steps, a paper pivot, a second stage |
| 4 | **Zoom out** | From the case to the world: how common, what rules exist, the strongest case for the other side. Every claim sourced. | `.dz-paper.is-dark` |
| 5 | **Close** | One quiet, concrete line that returns to the case. Then credits with "Where it's soft" and sources. | `.dz-last`, `.dz-credits` |

## House rules for this site

- **Site chrome.** The top bar brand is "Haseeb Arshad". Writing links to `/` and About links to https://haseebarshad.me. The byline is exactly `<div class="byline"><span>Haseeb Arshad</span><span>Month D, YYYY</span><span>N min read · N chapters</span></div>`, because the sync step reads those spans. The footer links to all writing and haseebarshad.me. Keep `<title>` and `<meta name="description">` filled in, since the front page lists the post by them.
- **No eyebrow label** above the title unless asked.
- **Titles:** offer 3–4 plain variants and let the author pick. They like "How …" titles ("How a parcel crosses a city overnight").
- **No tangents.** No loosely related research or "see also" sections without asking.
- **Accuracy.** Every number and every real-world claim is read from a primary source and listed in Sources. Flag inconsistencies between sources in a note. Every story ends its credits with an honest **"Where it's soft"** paragraph about what one case can't show and what was simplified.
- **Fiction is labelled.** An invented or composite case is fine and often kinder, but say so in the orientation and in the credits. Never present an invented case, quote or document as real. Never invent statistics. Use only what the sources say, and keep illustrative numbers inside the fictional case.
- **Plain language** for a curious non-expert. Gloss each technical term the first time it appears, inline or with `.dz-term`. No hype words.
- **Real people and harm.** When a real person was hurt, write with restraint: no gore, no speculation about what they felt, and their own words only if published with consent. Prefer a composite when the real case would expose someone.
- **Brand safety.** The design language was learned from another organisation's story. Never use their names, logos, copy, illustrations, data or subject matter. Every word, world and case in a dossier piece is our own.

## Non-negotiables (craft)

1. **One case, followed all the way.** The reader should be able to name it at the end.
2. **One beat per card.** Each card has 1–3 sentences and at most about 45 words, in one tense. If a card needs two changes in the picture, it is two cards.
3. **The picture answers every card.** The camera moves, a place lights up, a panel turns on, a number counts. If nothing changes, merge the card into the one before it.
4. **The picture fits the story.** Show where the case actually happens. Use a device screen only when people in the story look at one. Nothing requires a PC, a screen or even a stage.
5. **The world and palette come from the story.** Choose the scene from what the case moves through and the key colour from its place, material or mood (`references/design-system.md` §1). Don't default to the blue city.
6. **Plant, then pay off**, whenever the plot has a reveal. The details the turn overturns appear early, in passing.
7. **The zoom-out is sourced** and gives the strongest case for the other side.
8. **The last line is quiet and concrete.** It returns to the case. No moral, no question, no call to action.
9. **Colour means one thing.** The accent (`--scene-mark`) marks the subject and what the current card is about. Yellow is explanation. Inside device screens, green is the system's confidence, amber is people and caution, and red is danger.
10. **Motion follows the scroll and reverses with it.** Only small effects tied to a step run on their own. Motion is short and lands without bouncing; nothing loops, drifts or pulses, and nothing is drawn while nothing moves. Everything honours reduced motion, and the page reads without JavaScript.
11. **Phones are first-class.** Cards sit at the bottom on phones, so a world shot's focus sits in the upper half (`drop` below 0). Device stages use `data-mode="map"` to clear a panel when the map is the point.
12. **Nothing that reads as generated.** Three typefaces in their set roles, tight tracking (capitals are never spaced out), one small shadow, sentence case, and no grain, frosted glass, glows, gradient text, bobbing cues, tilted notes or emoji. The full list is in `references/design-system.md` §9. When in doubt, leave it out.

## Pitfalls already hit

- **The camera looks frozen** in a screenshot, or a note never finishes opening: while the browser pane is out of view, `document.visibilityState` is `"hidden"`, so no animation frames run, Web Animations stall and screenshots are stale. Check `document.visibilityState` first. Show the pane and judge only once it reads `"visible"`; until then, measure with `world.project()` and element rectangles instead of looking.
- **The type looks generic**: the font link is missing a family or a weight, so a system font stands in. Copy the Google Fonts link from an example; it loads Geist 300–600, Source Serif 4 with its optical sizes, and IBM Plex Mono 400 and 500.
- **A note's sheet has no title**, or its heads run together: the sheet's title is the `h4` inside `.dz-note-more`, and each `h5` must be followed directly by the `<p>` it heads.
- **The emulated 1300 px viewport is too small to read** in a narrow pane. Measure instead. In the page, call `w = Dossier.instances.stages[0].world`, then `w.shot(SHOTS.name, true)`, wait two animation frames, and read `w.project("tag")`. Compare that with the card's `getBoundingClientRect()`, and do it for every shot at 1300×820 and 375×812.
- **A stale stylesheet** under `python -m http.server`: fetch the CSS and JS with `{cache: 'reload'}`, then reload. The site's dev server sends `no-store`.
- **A note renders beside its card** instead of under it: the `.dz-note` must sit inside `.dz-card-wrap`, right after `.dz-card`. `build.py` warns about this.
- **A label lags behind its place**: put `data-when` on the label's inner `<span>`, never on the `.dz-label` itself, whose transform is set every frame.
- **A world shot is covered by the card.** On desktop, use cards with `data-layout="left"` and a shot `shift` of about 0.17. On phones `shift` is ignored and cards sit at the bottom, so use `drop` of about −0.1. Wide shots that span several places need a little more of both.
- **The subject is hidden behind the hero headline**: raise the `drop` in the hero keyframes so the subject sits below the text, and keep `mark` above 0 from the first frame.
- **A card covers the subject on a device map**: aim `data-cam` a little below the subject (a larger y).
- **Sticky stops working**: an ancestor has `overflow: hidden`. `.dossier` uses `overflow-x: clip` for this reason.
- **Two stages back to back** feel abrupt. Put a one-line `.dz-paper.is-tight` pivot between them.
- **The cursor lingers** after its click: it only lives on its own step, so give every click its own card.
