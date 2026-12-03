# Components

Every piece of markup below works in one of the two examples: `assets/template.html` (screens) and `assets/example-world.html` (a world). Copy from there, and use this file to see what each attribute does.

## Contents
1. Page skeleton
2. Hero
3. Paper sections
4. Chapter nav and chapter links
5. Stages: frames, steps and the step numbering rules
6. World stages: shots and labels
7. State attributes: data-when, data-hot, data-enter, data-cam, data-click, data-mode, data-shot
8. Effects: data-type, data-count, data-countdown
9. Cards, notes, the note sheet, terms
10. The UI kit (console, map, graph, rows, tiles, score, timer, browser, mail, news, document, post)
11. Credits and footer
12. Scripting hooks

---

## 1. Page skeleton

```html
<div class="dossier" data-key="#4e8f8a" data-time="night">   <!-- or data-theme="signal|ember|moss" -->
  <section class="dz-hero">…</section>
  <nav class="dz-chapnav" data-chapters="Depot|Hub|Van|Door"></nav>
  <section class="dz-paper">…orientation…</section>
  <section class="dz-stage" id="route">…the middle…</section>
  <section class="dz-paper is-tight">…one pivot line…</section>   <!-- only between two stages -->
  <section class="dz-paper is-dark">…zoom out and close…</section>
  <footer class="dz-credits">…</footer>
</div>
<script src="dossier.js"></script>
<script>Dossier.init({ hero: { scene: "city", seed: 7 } });</script>
```

- The palette comes from `data-key`, `data-time` and optionally `data-accent` (see `design-system.md` §1), or from a preset with `data-theme`.
- `Dossier.init` adds `.js` to `.dossier`. Without JavaScript every layer is visible and the page still reads from top to bottom.
- Fonts: one Google Fonts link for Geist, Source Serif 4 and IBM Plex Mono (`design-system.md` §6). Copy it from an example.

---

## 2. Hero

```html
<section class="dz-hero" aria-label="Introduction">
  <div class="dz-hero-pin">
    <header class="dz-top">…brand, then Writing and About links…</header>
    <canvas class="dz-backdrop" role="img"
            aria-label="Describe what the camera shows and where it goes."></canvas>
    <div class="dz-hero-step">
      <p class="dz-ink is-hook"><span>The outcome, or the promise</span></p>
      <p class="dz-ink is-hook is-late"><span>The turn</span></p>
      <span class="dz-cue is-late">Scroll to begin</span>
    </div>
    <div class="dz-hero-step"><p class="dz-ink"><span>Context, in one sentence.</span></p></div>
    <div class="dz-hero-step">
      <h1 class="dz-title">How a Parcel Crosses a City</h1>
      <div class="byline"><span>Haseeb Arshad</span><span>December 3, 2026</span><span>5 min read · 4 chapters</span></div>
    </div>
  </div>
</section>
```

- The hero is `steps × 90vh + 100vh` tall. One step shows at a time, and the camera runs from its first keyframe to its last across the whole hero.
- The `<span>` inside `.dz-ink` matters: the ink box hugs each line (`box-decoration-break: clone`).
- `.dz-title` is split into one ink box per word, alternating a pill and a rounded square, landing one after another. Add `data-split="off"` to stop that.
- The children of a step arrive one after another. `.is-late` holds a child back for a beat.
- The cue is a plain line of text in an ink pill. Say what scrolling does ("Scroll to follow it"). No arrow and no bounce.
- The scene, seed and keyframes come from `Dossier.init({ hero: {…} })`, or from `data-scene` and `data-seed` on the canvas. See `backdrop.md`.

---

## 3. Paper sections

```html
<section class="dz-paper">            <!-- paper: orientation -->
  <div class="dz-prose">
    <p>…</p>
    <aside class="dz-note is-aside"><p>…</p></aside>   <!-- sits in the right margin on wide screens -->
    <p class="dz-pivot">It starts on a shelf at the edge of town.</p>
  </div>
</section>
<section class="dz-paper is-tight">…</section>   <!-- less space above: a pivot between stages -->
<section class="dz-paper is-dark">…<p class="dz-last">The quiet last line.</p></section>
```

- `.dz-prose` is Source Serif 4 Light at 19–26px, in a 640px column.
- Paper that comes right before a framed stage darkens into the stage's charcoal, so the cut is a fade. Before a bare stage it stays paper.

---

## 4. Chapter nav and chapter links

```html
<nav class="dz-chapnav" data-chapters="Depot|Hub|Van|Door"></nav>
…
<a class="dz-chap" href="#ch-1"><b>1</b><span>Depot</span></a>
…
<div class="dz-step" id="ch-1" data-chapter="1">…</div>
<div class="dz-step" data-chapter="1">…</div>
```

- The nav builds one numbered button for each name, and appears once the hero has scrolled half away.
- The active chapter is the `data-chapter` of the last card whose top has crossed 62% of the viewport. It opens to show its name; earlier chapters dim.
- Put `data-chapter` on **every** step, not only the first, so that scrolling back up updates the nav.
- Clicking a button or an `a.dz-chap` scrolls to that chapter's first card.

---

## 5. Stages: frames, steps and the step numbering rules

A stage is a pinned picture with cards that scroll over it.

```html
<section class="dz-stage" id="console" data-cam-start="0.5 0.52 1.05">
  <div class="dz-pin">                 <!-- sticky, full viewport -->
    <div class="dz-device">            <!-- the frame -->
      <div class="dz-screen" aria-hidden="true">
        …the picture: layers with data-when…
      </div>
    </div>
  </div>
  <div class="dz-steps">               <!-- pulled up over the pin -->
    <div class="dz-step" data-chapter="1" data-cam="0.52 0.47 2.2">
      <div class="dz-card-wrap"><div class="dz-card"><p>One beat.</p></div></div>
    </div>
    …
  </div>
</section>
```

**Frames.** `data-frame` on the stage says what the picture sits in. Choose it from the story; nothing requires a screen.

| `data-frame` | What it is | Use it when |
|---|---|---|
| (none) | a device: a dark bezel round a screen, on charcoal | people in the story look at a computer |
| `bare` | full bleed, no frame; the screen takes the paper colour | a 3D world or a map is the stage (`example-world.html`) |
| `phone` | a phone, 9:19, up to 400px wide; fills the pin on phones | the story happens in an app or messages |
| `paper` | an off-white sheet, up to 860px wide | the story happens in a letter, a form or a contract |

**Step numbering.** Steps are numbered **from 1, per stage**, in document order. **Step 0 is the state before the first card arrives**, while the reader looks at the picture alone. A step becomes current when its card's top crosses **62%** of the viewport height. `Dossier.init({ stages: { console: { line: 0.5 } } })` changes that.

**Spacing.**
- The first step has 70vh of lead-in, so the picture is seen alone first.
- The last step has 130vh of run-out, so the final state holds. On phones, where each card sits at the bottom of its step, the last card gets 50vh of room below it instead, which holds the final picture while the card rises from 62% to about 40% of the screen.
- `data-gap="short"` (64vh) brings a card in quickly. `data-gap="long"` (140vh) gives a state time to land.
- `data-layout="left|right"` moves the card off-centre on wide screens. Phones always put cards at the bottom.

**Card widths.** 475px, or 620px with `.dz-card-wrap.is-wide`. Between 480 and 899px wide every card is 340px; below that, cards span the screen.

The screen is `aria-hidden`, so the cards must carry the story on their own for screen readers. Anything the reader must know goes on a card.

---

## 6. World stages: shots and labels

A world stage is a stage whose picture is a 3D world. Put a `canvas.dz-world` in the screen, use the `bare` frame, and give each card a `data-shot`.

```html
<section class="dz-stage" id="route" data-frame="bare" data-shot-start="wide">
  <div class="dz-pin"><div class="dz-device"><div class="dz-screen">
    <canvas class="dz-world" role="img" aria-label="…"></canvas>
    <div class="dz-label" data-pin="depot"><span>Depot</span></div>
    <div class="dz-label" data-pin="subject"><span data-when="6-">Flat 4B</span></div>
  </div></div></div>
  <div class="dz-steps">
    <div class="dz-step" id="ch-1" data-chapter="1" data-layout="left" data-shot="depot">…</div>
    <div class="dz-step" data-chapter="1" data-layout="left" data-shot="leg1">…</div>
  </div>
</section>
<script>
  Dossier.init({ stages: { route: { world: { scene: "city", seed: 7, places: [{ at: [1, 8], tag: "depot" }] }, shots: SHOTS } } });
</script>
```

- `data-shot` names a shot from `shots`, or writes one inline (`focus=hub dist=340 yaw=12`) or as JSON. It is held until a later card sets another.
- `data-shot-start` is the shot before the first card.
- `.dz-label[data-pin="tag"]` follows its tag. It turns the accent while its tag is marked and hides while its place is out of sight. Put any `data-when` on the inner `<span>`.
- A world stage can use every attribute in section 7 as well, for labels or HTML layered over the world.

Shots, marks, framing against the cards and the full option list are in `backdrop.md` §4.

---

## 7. State attributes

All of these work on **any element inside the stage**, and update every time the step changes, in either scroll direction.

| Attribute | On | Effect |
|---|---|---|
| `data-when="2-5, 8, 10-"` | any element | `.is-on` while the step is in range: it fades and slides in, and is hidden otherwise. `0` is before the first card, and `10-` means from 10 to the end. Turning on runs any effects inside it. |
| `data-enter="up|down|left|right|scale"` | with `data-when` | the direction it arrives from (default: a fade only) |
| `data-hot="3-"` | any element | `.is-hot` while in range. It stays visible, and the CSS gives it the selected look (a row highlight, an active tab, a read label that swaps, a highlighted finding). |
| `data-cam="x y zoom"` | a step | moves the camera of `.dz-cam` (or of `data-cam-for="#id"`) so that (x, y), given as 0–1 of the base view, is centred at that zoom, over 1.4 s. It is **held** until a later step sets another. |
| `data-cam-start="x y zoom"` | the stage | the camera before any step sets one (default `0.5 0.5 1`) |
| `data-click="#selector"` | a step | when the step is reached *scrolling down*, a cursor glides to the element and clicks it (`.is-pressed`). It hides on any other step. |
| `data-mode="name"` | a step | sets `data-mode` on the stage, held until a later step sets another (`data-mode=""` clears it). Built in: `map` hides the side panel on phones. Use it for your own CSS too. |
| `data-shot="…"` | a step, in a world stage | flies the 3D camera and lights tags (section 6) |

**Camera notes.**
- On an `<svg>`, the camera tweens the `viewBox`, so it stays crisp at any zoom. On other elements it sets a CSS transform.
- Aim a little *below* the subject (a larger y), so the subject sits in the upper half while cards pass over the middle.
- On phones `--cam-shift-y: .12` moves every focus down, below the panel.

**Read labels.** `.ui-ocr` shows a small label above a scanned value:
```html
<span class="ui-ocr" data-read="AGENCY · 1,300" data-hot-read="IRREGULAR · ×0.5" data-hot="3-">1,300.00</span>
```
The label is green (read) until the element is hot, when it shows `data-hot-read` in orange.

---

## 8. Effects

These run when an element, or an ancestor, turns on with `data-when`.

| Attribute | Effect |
|---|---|
| `data-type` (optional value: ms per character, default 24) | types the text out. `data-delay` sets the wait before it starts (default 300 ms). |
| `data-count="7.4"` | counts up from 0. The decimals follow the value. Use `data-prefix`, `data-suffix` and `data-dur` (default 1200 ms) as needed. |
| `data-countdown="240"` | an mm:ss timer that runs down while on and resets when off |

With reduced motion, text appears whole, counters land on their value and the camera jumps.

---

## 9. Cards, notes, the note sheet, terms

```html
<div class="dz-card-wrap">
  <div class="dz-card"><h3>Optional heading</h3><p>One beat.</p></div>
  <aside class="dz-note">
    <p>Two or three sentences: what it does, and where it fails.</p>
    <div class="dz-note-more">                 <!-- optional: opens the note sheet -->
      <h4>The sheet's title</h4>
      <h5>A run-in head</h5>
      <p>How it works.</p>
      <h5>Another head</h5>
      <p>The trade-off, and who sets it.</p>
      <p class="src">Source: Author, Title, Publisher, Year.</p>
    </div>
  </aside>
</div>
```

**Cards.** White, navy serif, a 12px radius and one small shadow. An `h3` is optional; use one only when the beat introduces a named technique.

**Notes.** The yellow note belongs **inside** `.dz-card-wrap`, right after `.dz-card`. It tucks 18px under the card's bottom edge and is 24px narrower, so card and note read as one object. `build.py` warns when a note is outside its wrap.
- An optional `<span class="lbl">How it works</span>` as the note's first child runs into the first line in small capitals followed by a dash. Most notes need no label.
- In prose, `.dz-note.is-aside` sits in the right margin at 240px on wide screens, and inline on phones.

**The note sheet.** A note with a `.dz-note-more` gets a small expand icon in its corner, which grows into a "Read more" chip on hover, and the whole note becomes clickable. On screens with a pointer the note's first line stops short of the corner, so the chip never covers a word. Opening it grows the note itself into a 575px sheet in the middle of the screen; the note's words fade into the full text as it grows.
- `h4` becomes the sheet's title. Without one the sheet has no title bar.
- Each `h5` becomes a run-in head at the start of the paragraph after it.
- `p.src` sets a source line in mono, under a dashed rule.
- The sheet closes with Escape, the close button or a click on the shade behind it. It shrinks back into its note, or fades out if the note has scrolled away, and focus returns to the note.
- The page doesn't shift when the sheet locks scrolling, and long sheets scroll inside themselves.

**Terms.** `<span class="dz-term" data-def="One plain sentence.">underwriter</span>` shows a definition on hover, focus or tap.

---

## 10. The UI kit

Everything here is dark-UI styling for the inside of `.dz-screen`. Mix the pieces freely. The two screens in `template.html` are a **console** (an app bar, a side panel of layers and a main map) and a **browser** (tabs and pages). Inside a screen, small mono labels may be uppercase, but keep them tight, as the kit does.

### Console frame
```html
<div class="ui-app">
  <div class="ui-bar">
    <span class="ui-lights"><i></i><i></i><i></i></span>
    <span class="ui-logo">…svg…Product<br>Subtitle</span>
    <span class="sp"></span><span class="ui-avatar">PR</span>
  </div>
  <div class="ui-body">
    <div class="ui-side">
      <div class="ui-layer" data-when="0-1" data-enter="left">…</div>   <!-- one layer per state -->
    </div>
    <div class="ui-main">…map, pill, float…</div>
  </div>
</div>
```
Side-panel parts:
- `.ui-back`: the "← Back" link
- `.ui-h` and `.ui-sub`: a heading and a sub-line
- `.ui-k`: a mono key label
- `.ui-sep`: a rule
- `.ui-readout`: a boxed result line
- `.ui-legend > span[style="--c:…"]`: a legend dot.

On phones the side panel becomes a card over the top 47% of the screen, and it hides itself when no layer is on.

### Rows
```html
<div class="ui-list">
  <div class="ui-row" data-hot="1"><span class="ic">MO</span><div><div class="t">Name</div><div class="s">Detail</div></div><span class="v">NEW</span></div>
</div>
```
Modifiers: `.is-dim`, `.is-hot` (selected), `.is-bad` (a red value), `.is-good` (a green value).

### Map
```html
<svg class="ui-map dz-cam" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" data-map="4">
  <g>
    <polygon class="ui-heat" data-when="6-8" points="…"/>              <!-- a risk area -->
    <polygon class="ui-zone" data-when="1-11" points="…"/>             <!-- the subject (green: "selected") -->
    <polygon class="ui-zone is-alert" data-when="12-" points="…"/>     <!-- red: the wrong outcome -->
    <polygon class="ui-zone is-target is-dashed" points="…"/>          <!-- orange: the system's target -->
    <circle class="ui-dot" cx="300" cy="640" r="4"/>
    <text class="ui-maplabel" x="500" y="398">Street · Unit 9</text>
    <g class="ui-maptag"><rect x="497" y="386" width="44" height="11" rx="2"/><text x="501" y="393.6">DECLINED</text></g>
  </g>
</svg>
<div class="ui-compass">N</div><div class="ui-tools"><i>◎</i><i>+</i><i>−</i></div>
```
`data-map="seed"` draws a procedural street grid (blocks, buildings, parks, a river and main roads) under your marks. Options go through `Dossier.map(svg, {seed, angle, river: 0..1 | false, road})`. Draw your marks in the same 0–1000 coordinates.

Floating parts over the map:
- `.ui-pill`: a red pill at the top centre, for example `Review window <b data-countdown="240">`
- `.ui-float`: an info card at the bottom left.

### Graph
```html
<svg class="ui-graph" viewBox="0 0 300 250"
     data-graph='{"label":"M. OKAFOR","seed":9,"rings":[{"n":4,"r":0.48,"cls":"g-c","hot":2},{"n":9,"r":0.95,"cls":"g-a"}]}'></svg>
```
This draws a centre node with rings of contacts. `cls` sets the colour: `g-a` is ice, `g-b` is green and `g-c` is amber. `hot: n` flags the first n of a ring in red. Nodes appear and edges draw on when the layer turns on.

### Tiles, big number, score bar
```html
<div class="ui-tiles">
  <div class="ui-tile is-bad is-full"><span class="ui-k">Outcome</span><span class="val">Declined</span></div>
  <div class="ui-tile is-good"><span class="ui-k">Review</span><span class="val">Complete</span></div>
</div>
<div class="ui-big"><span data-count="7.4">0.0</span><small> / 10</small></div>
<div class="ui-score"><i class="f" style="--i:0"></i>…<i></i></div>   <!-- filled cells ramp green → amber → red -->
<div class="ui-scale"><span>LOW</span><span>REVIEW ≥ 7</span><span>HIGH</span></div>
```
Tile modifiers: `.is-good`, `.is-bad`, `.is-warn` and `.is-full` (spans both columns).

### Alert and buttons
```html
<div class="ui-alert">
  <div class="ui-alert-h"><i class="ui-diamond"></i>Match found</div>
  <div class="meta">SOURCE · TIME</div>
  <div class="body">Text with a <span class="ui-flag">flagged phrase</span>.</div>
</div>
<div class="ui-btns"><span class="ui-btn">Escalate</span><span class="ui-btn is-primary" id="btn-agree" data-hot="11-">Agree</span></div>
```
`.ui-btn.is-hot` (or `data-hot`) shows the pressed and selected state. Give anything the cursor clicks an `id`.

### Scanned paper
```html
<div class="ui-scan">
  <div class="hd"><span>PAYSLIP · MARCH</span><span>OKAFOR, M.</span></div>
  <div class="ln"><span>Employer</span><span class="ui-ocr" data-read="SALARY · 2,100">2,100.00</span></div>
</div>
```
The scan sits a fraction of a degree off straight, as scans do.

### Browser, tabs and pages
```html
<div class="ui-browser">
  <div class="ui-tabs">
    <span class="ui-lights"><i></i><i></i><i></i></span>
    <span class="ui-navbtns"><span>←</span><span>→</span><span>↻</span></span>
    <span class="ui-search">Search</span>
    <span class="ui-tab" data-hot="0-1" style="--c:var(--ice)"><i class="fav"></i><span class="nm">Inbox</span></span>
    <span class="ui-tab" data-when="2-" data-hot="2-4" style="--c:var(--alert)"><i class="fav"></i><span class="nm">News story</span></span>
  </div>
  <div class="ui-pages">
    <div class="ui-page" data-when="0-1">…</div>
    <div class="ui-page" data-when="2-4">…</div>
  </div>
</div>
```
A tab with `data-when` collapses to nothing until its step, so new tabs appear to open.

### Mail, news, document, post
- **Mail:** `.ui-mail > .ui-mail-item` holds `.top > .from + .when`, `.subj` and `.snip`. Add `.is-auto` for automatic replies.
- **News:** `.ui-news` holds `.ui-mast` (`<i>F</i>` plus the masthead), then `.ui-news-grid` with `.ui-kick`, `.ui-headline`, `.ui-standfirst`, `.ui-fact` boxes and a `.ui-figure` (your own SVG).
- **Document:** `.ui-doc` holds an `<h5>` title, `.ref`, then paragraphs with `.redact` bars and `.find` highlights. Use `data-hot` to light a find and `style="--d:.7s"` to stagger them.
- **Post:** `.ui-post` holds `.who` (`<i></i>` plus the name) and a `<p>`, for a social post or a message.

---

## 11. Credits and footer

```html
<footer class="dz-credits">
  <div class="dz-credits-inner">
    <h4>About this story</h4><p>Written and designed by Haseeb Arshad.</p><p>What is invented.</p>
    <h4>Where it’s soft</h4><p>What one case can’t show; what was simplified.</p>
    <h4>Sources</h4><ol><li>Author, <a href="…">Title</a>, publisher, year.</li></ol>
  </div>
  <div class="dz-foot"><span>© 2026 Haseeb Arshad</span><span><a href="/">All writing</a> · <a href="https://haseebarshad.me">haseebarshad.me</a></span></div>
</footer>
```

---

## 12. Scripting hooks

```js
Dossier.init({
  palette: { key: "#4e8f8a", time: "night" },                 // or data-key / data-time on .dossier
  hero: { scene: "network", seed: 4, groups: 5 },            // scene options pass through
  stages: {
    route: {
      world: { scene: "city", seed: 7, places: [{ at: [1, 8], tag: "depot" }] },
      shots: { depot: { focus: "depot", dist: 560, yaw: -40, pitch: 42 } },
    },
    console: {
      line: 0.62,                                             // the activation line
      onStep(i, stepEl, prev) { /* your own per-step effect */ },
    },
  },
});
// Also: Dossier.camTo(el, x, y, zoom, ms), Dossier.count(el), Dossier.type(el),
// Dossier.track(vh => …) for your own scroll-driven pieces, Dossier.progress(el, vh),
// Dossier.palette({key, time}) to read the tokens a key would give, and
// Dossier.instances.stages[0].world for a world stage's camera (shot, project, camera).
```

Prefer the data attributes. Reach for `onStep` only for something the attributes can't express.
