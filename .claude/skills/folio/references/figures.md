# Folio figures

The reference post has five figures, and each is a different *instrument*: a 3D overview, a parallel-axes strip, a 2D frontier, a stack-as-path, and a row of knobs. None is a stock chart. They are hand-built SVG (and one 2D canvas) using the same tokens as the text, so the figures look *typeset*, not embedded.

## Choosing a figure

| You want to show… | Use | Kit |
|---|---|---|
| The whole argument at once, as a hook | **A hero chosen to fit** (next section): cube, sieve, or a bespoke 3D canvas | `Folio.cube` / `Folio.sieve` / custom |
| Items compared on 3–5 numbers at once | **Parallel strips**: one horizontal log axis per dimension, stacked; each item a mark on every axis joined by a thin polyline; chips pick the item | build with `Folio.numberLine` per axis + a `<path>` through the marks (recipe below) |
| A tradeoff between two numbers | **Frontier scatter**: log–log, Pareto staircase, hatched unreachable region, italic "No product here", filters that hollow-out items, toggle that draws our staircase on | `Folio.scatter` |
| A system made of layers | **Stack**: small scatter with the layers joined as a path (numbered black badges) + HTML layer list with glue lines | `Folio.scatter({frontier:false})` + `.layers` |
| How settings move each number | **Knob rows**: control → one-axis strip with context dots, target ring, our dot, reachable band → verdict | `Folio.numberLine` |
| A process, pipeline or request path | **Flow**: rounded nodes, curved edges, dashed = waits/uncontrolled, accent path draws on | `Folio.flow` |
| Exact values | **Table** in the appendix; verdict columns coloured good/bad/same | `.table` |

Rules: **one figure per section, one idea per figure.** Put the conclusion in the caption. If a figure needs a paragraph of instructions, it's too complicated — split it.

## Choosing the hero

The hero is the post's argument in one picture. Pick its *form* from the argument, then make it 3D only if depth carries meaning. Never reuse the cube by habit: a cube that doesn't encode the claim is decoration.

| The post argues… | Hero | Example |
|---|---|---|
| Items differ on **three numbers**, and one corner is unreached | `Folio.cube`: points in a rotating box, dashed target box, "ours" toggle | Storage systems by latency, cost, durability |
| A **process filters, ranks or selects** (pipelines, funnels, training data, hiring, search) | `Folio.sieve`: dots fall through stacked gates, most stop, the kept ones land in an accent pool | 2,080 drafts → 3 gates → 149 kept |
| Something is **built in layers** (a stack, a protocol, an org) | Bespoke: stacked translucent slabs, the active layer lit, drag to turn | A request passing through cache, DB, disk |
| Change **over time** with many parallel tracks | Bespoke: tracks receding in depth, time running left to right | Model releases by lab over three years |
| A **distribution or landscape** (loss surface, reward vs. KL) | Bespoke: a wireframe surface, the path taken drawn on in accent | Optimizing against a proxy reward |
| None of these, or 3D would mislead | The best 2D figure of the post, enlarged, with no "Figure N." | — |

Every bespoke hero reuses the cube's machinery: 2D canvas, the same yaw/pitch perspective `f = 5 / (5 − depth)`, painter's order, drag to turn, slow idle spin, IntersectionObserver pause, DPR ≤ 2, a static final frame under reduced motion. Use real counts (scale them, e.g. one dot per ten items, and say so in the key), and keep the accent for "ours / kept / the answer".

## The sieve hero — `Folio.sieve`

```js
const s = Folio.sieve(canvas, {
  unit: 10,                                       // one dot = 10 items; say so in the key
  input: { label: "Drafts written", sub: "2,080 · 260 sparks × 8", n: 2080 },
  gates: [                                        // top to bottom; n = how many get through
    { label: "Voice gate", sub: "1,512 pass", n: 1512 },
    { label: "Detector ≥ 0.55", sub: "375 pass", n: 375 },
  ],
  kept: { label: "Kept for training", sub: "375 kept" },
});
replayButton.onclick = () => s.replay();
```

Gates are translucent slabs with a faint 3×3 grid; the pool is a smaller dashed accent square. Dots drop from above on a seeded random layout, staggered over ~2.6 s, falling under constant acceleration. A dot that stops turns ghost grey with a one-time ring, and dots that pass the last gate slide toward the centre and turn accent. Labels sit right of each slab's outermost corner (sans name, mono count) and are clamped inside the canvas. The idle spin is half the cube's. Hero-bar key: ink dot "N items", grey "Stopped by a gate", accent "Kept"; the button replays the drop.

## Anatomy of every 2D chart (what `Folio.scatter` draws)

- `viewBox` coordinate system at the design width (1040 wide for full figures, ~640–700 for half-width), margins `{l:64, r:14, t:14, b:44}`.
- **Gridlines** at each tick, full height/width, `stroke: var(--grid)`. **Axes**: left and bottom only, `var(--axis)`.
- **Tick labels** in Geist Mono 10.5px `--ink-3`: y ticks right-aligned 8px left of the axis; x ticks centred 17px under it.
- **Axis titles inside the plot corners with arrows**: x title bottom-right `"read latency →"`, y title top-left `"↑ $ per GB-month"`. Never rotated text.
- **Marks**: circle r=4.5 or square 8.1px (rx 1) — shape encodes a second categorical (e.g. pay-per-use vs pay-per-capacity), always explained in the legend under the chart. Marks have a 1.5px stroke in the panel colour so overlapping marks separate.
- **Filtered-out marks** turn hollow: fill `--panel`, stroke `--dim` 1.4px, label removed. Transition `fill 200ms`.
- **Labels** in 12.5px sans with a **halo**: `paint-order: stroke; stroke: var(--panel); stroke-width: 4px; stroke-linejoin: round`. This lets labels sit on gridlines and frontier lines without boxes. Place each label right/left/top/bottom by hand (`pos`) to avoid collisions — hand placement is part of the craft.
- **Hit targets**: an invisible `r=12` circle on every mark drives the tooltip.
- **Log scales** for anything spanning more than ~1.5 decades (latency, cost). Use friendly decade ticks (`10 µs, 100 µs, 1 ms…`, `$0.001…$10`).
- **Axis break** for a long empty stretch (e.g. ms → hours): draw a 10px rect in `--panel` across the plot at the break and two short slanted strokes `M x y l 5 -10 M x+6 y l 5 -10` in `--ink-3` 1.2px on the axis. Map the far segment with its own scale.

## The frontier + hatch + overlay recipe

1. Pareto points: sort by x; keep a point if its y is below every y seen so far (lower-left is better). (`Folio.paretoSteps`)
2. Staircase: from the top of the plot at the first point's x, drop to its y, run right to the next point's x, drop… end at the right edge. Stroke `--ink-2` 1.2px.
3. Hatch: the polygon `top-left → staircase → right edge → bottom-right → bottom-left`, filled with a 45° line pattern:
   ```svg
   <pattern id="hatch" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(45)">
     <line x1="0" y1="0" x2="0" y2="7" stroke="#d9d6ce" stroke-width="1.3"/></pattern>
   ```
   Clip both to the plot rect. Put an italic serif "No product here" inside it (`.empty-label`).
4. Both paths carry `transition: d 400ms ease` (class `morph`), so when a filter removes points the staircase *slides* to its new shape (Chromium animates `d`; others snap, which is fine).
5. **Overlay ("ours")** when toggled on:
   - our staircase through (our points ∪ their points), accent 2.25px, `pathLength="1"` + class `draw-on`;
   - the **gain area** = their region and our region in one path with `fill-rule="evenodd"` → only the difference fills, accent at 14% opacity, class `gain-in` (fades in at 0.9s as the line finishes);
   - our markers: accent circle r=5.5 with a 1.75px panel-coloured stroke and a 600-weight `--accent-ink` label, each in a `<g class="pop-in" style="animation-delay:150ms">`, +180ms per marker.
   - the `fig-note` gains one accent sentence.

## Draw-on, pop-in, fade — the exact technique

```css
.draw-on { stroke-dasharray: 1; stroke-dashoffset: 1; animation: draw 1.1s cubic-bezier(.65,0,.35,1) forwards; }
.gain-in { opacity: 0; animation: fade .6s .9s forwards; }
.pop-in  { opacity: 0; transform-box: fill-box; transform-origin: 50%; animation: pop .42s cubic-bezier(.34,1.56,.64,1) forwards; }
@keyframes draw { to { stroke-dashoffset: 0 } }
@keyframes fade { to { opacity: 1 } }
@keyframes pop  { 0% { opacity: 0; transform: scale(.4) } to { opacity: 1; transform: scale(1) } }
```
`pathLength="1"` on the `<path>` normalises its length so a dasharray of 1 always equals the whole path — no `getTotalLength()` needed. `transform-box: fill-box` makes the scale happen around the marker's own centre. To trigger on scroll instead of on toggle, render the path inside `Folio.onVisible(el, cb)`.

## Number line (knob row) anatomy — `Folio.numberLine`

520×82 viewBox. Axis at y=34 (`--axis`); short gridlines y 25→43 at ticks; mono tick labels at y=78. Reach band: rect y=27 h=14 rx=7, accent 10%. Context marks: grey `#b4b6bc` circles r=3.2 / 5.76px squares. Target: ink ring r=7.5 1.5px, value label below (y=56, `--ink-2`). Ours: accent halo r=12 at 10% + accent dot r=6 with white 1.7px stroke, value label above (y=20, `--accent-ink` 600). When the setting changes, `setOurs` tweens the dot (360ms ease-out cubic). The verdict column uses `Folio.fmt.ratio(ours, theirs)` → `16× faster` (good) / `1.3× slower` (bad) / `same` (within 25%).

## Parallel strips recipe (Figure-1 style, "four axes stacked")

For each dimension draw a row 96px tall: big italic serif letter (30px) at x=0, bold sans name (14px 600) + two grey sub-lines (what it measures, "N orders of magnitude") at x=30, then a horizontal axis from x≈204 to the right edge with mono ticks under short gridlines. Every item is a mark on each axis (grey `#9fa1a8` squares/circles; the selected item in `--ink`, larger). The selected item's marks are joined top-to-bottom by one polyline (`stroke: var(--ink)`, opacity .5, 1.5px, round joins). Chips under the chart pick the item; the `fig-head` shows its name in bold. Build it with `Folio.svgEl` + `Folio.log` scales; ~40 lines.

## The cube hero — `Folio.cube` (only for three-number comparisons)

It is a 2D canvas, not WebGL. Points are normalised to [-1, 1] per axis (log or linear), rotated by yaw (default 0.7) around the vertical and pitch (0.32) around the horizontal, and projected with a simple perspective `f = 5 / (5 - depth)`. Each frame draws, in order: the **back faces only** (faint fill `rgba(20,21,25,.022)` + tick gridlines at `.07`), the 12 **edges** (`.16`), an optional **dashed target box**, **axis labels** on the most outward-facing edge (mono ticks, italic serif letter + sans name), then the **points sorted by depth** (painter's algorithm), radius scaled by perspective, white stroke, halo labels for a few chosen points. Idle spin `1.2e-4` rad/ms, drag = `0.008` rad/px yaw and `0.006` rad/px pitch (clamped ±1.2), DPR capped at 2, paused by IntersectionObserver, redrawn by ResizeObserver, static under reduced motion. "Ours" points fade in with an eased alpha when the hero toggle is pressed.

Keep it to ≤ 25 points and label ≤ 5 of them; the cube is an overview, details belong to later figures.

## Flow diagrams — `Folio.flow`

Design width ≤ 760 so node text stays ≥ 11px on phones. Nodes are 10px-radius rects: white fill + `--axis` 1px (default), accent 1.5px with accent title (ours), `--panel` fill + dashed `--dim` (muted / the default path people take). Title 13.5px sans 600, sub-line mono 11px. Edges are cubic curves leaving the side that faces the other node; grey 1.3px with an open chevron arrow; dashed `4 4` for waits/things you don't control; accent 2px drawing on for "our" path. Edge labels: italic sans 11.5px grey, or mono accent for ours. Nodes fade in staggered 90ms; edges follow from 300ms, 140ms apart. Animation starts when the figure scrolls into view.

## Responsive behaviour

- Charts are drawn in a viewBox and scale with `max-width:100%; height:auto`.
- Pass `responsive: true` to `Folio.scatter` to redraw at the real column width (text stays its design size); under 560px it thins x ticks and only labels points with `keep: true` — always mark the 3–5 labels that tell the story as `keep`.
- Chips scroll horizontally on phones; knob rows collapse to control-under-axis at ≤ 900px; the two-column stack grid collapses at ≤ 900px.

## Accessibility checklist for figures

- `role="img"` + one-sentence `aria-label` on each chart SVG / canvas; `aria-hidden="true"` on purely decorative strips.
- Controls are real `<button>`s with `aria-pressed`, groups with `role="group"` + `aria-label`; sliders have a `<label>` and `aria-valuetext` when the number needs words.
- Every interactive state is also described in text (`fig-note`, `aria-live="polite"`).
- Tooltip triggers are focusable (`tabindex="0"`) and show on focus.
- Colour is never the only channel: hollow vs filled, circle vs square, dashed vs solid, and labels.
