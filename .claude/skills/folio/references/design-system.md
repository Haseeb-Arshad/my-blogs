# Folio design system

Measured from the reference page's own stylesheet and computed styles. All values live as tokens in `assets/folio.css` (section 1); this file explains them and the rules for using them.

## Colour

### Surfaces
| Token | Hex | Use |
|---|---|---|
| `--paper` | `#ffffff` | Page background. |
| `--panel` | `#f6f5f1` | Figure panels, code background, end card, callouts. Warm off-white: it is what makes the page feel like paper, not an app. |
| `--panel-2` | `#ecebe5` | Active row inside a panel (selected layer). |
| `--seg-bg` | `#e9e7e1` | Trough of segmented controls. |
| `--chip-hover` | `#ebe9e3` | Chip hover. |
| hero | `radial-gradient(ellipse at 50% 55%, var(--panel), var(--paper) 70%)` | Hero figure: a vignette with no edge, so the 3D object floats on the page. |

### Ink (cool, three steps)
| Token | Hex | Use |
|---|---|---|
| `--ink` | `#141519` | Titles, headings, body, strong, values. Never `#000`. |
| `--ink-2` | `#4b4f58` | Dek, captions, secondary UI, point labels. |
| `--ink-3` | `#858993` | Meta, byline, section numbers, ticks, list markers, placeholder states. |

### Lines (warm greys — never neutral grey on warm paper)
| Token | Hex | Use |
|---|---|---|
| `--rule` | `#e8e6e1` | Hairlines: byline rule, table row borders, footer border, sidenote rule (mobile). |
| `--grid` | `#e4e2dc` | Chart gridlines. |
| `--axis` | `#c9c6be` | Chart axes, readout table head rule, facts top rule, link underline in sidenotes. |
| `--hatch` | `#d9d6ce` | 45° hatch for "no product reaches here" regions (7px pattern, 1.3px stroke). |
| `--track` | `#dad7d0` | Slider track. |

### Data
| Token | Hex | Use |
|---|---|---|
| `--dot` | `#26282e` | Default data mark. |
| `--dim` | `#c6c3bb` | Outline of filtered-out (hollow) marks. |
| `--ghost` | `#9fa1a8` / `#b4b6bc` | Background marks (context dots on number lines). |
| Categorical (hero) | `#0e3d7e`, `#2370cd`, `#6aabf1`, hollow `#8a8d96` | ONE hue in 3 lightness steps for an ordered category (memory → SSD → HDD). Use a sequential single-hue scale, not a rainbow. Hollow ring = "unknown / not disclosed". |

### Accent and verdicts
| Token | Value | Use |
|---|---|---|
| `--accent` | `#ff4a1c` | Marks, lines, fills, slider, focus ring, toggle dot — *our answer / the thing to look at / the active state*. |
| `--accent-ink` | `#cf380b` | Any accent **text** (eyebrow, ref numbers, labels, notes). Darker so it passes contrast. |
| `--accent-wash` | `#ff4a1c14` (8%) | Highlighted table row. |
| `--accent-soft` | `#ff4a1c29` (16%) | Reach bands, keys. Area fills in charts use `fill-opacity: .1–.14`. |
| selection | `#ff4a1c2e` | `::selection`. |
| link underline | `#ff4a1c8c`, 1.5px, offset 3px | Prose links; hover turns text `--accent-ink`. |
| `--good` / `--bad` | `#17734a` / `#b3341b` | Verdict text only ("16× faster" / "3.3× slower"). `same` uses `--ink-3`. |

**Rule:** if you find yourself wanting a second accent, use ink weight, hollow vs filled, circle vs square, or dashed vs solid instead.

## Typography

Fonts (all SIL OFL, from Google Fonts): **Source Serif 4** (optical sizing on), **Geist**, **Geist Mono**. `-webkit-font-smoothing: antialiased`. `text-wrap: balance` on titles and headings; `text-wrap: pretty` on paragraphs, dek and captions.

| Element | Family | Size / line-height | Weight | Tracking | Colour |
|---|---|---|---|---|---|
| Title (h1) | Geist | `clamp(42px, 6.6vw, 76px)` / 1.02 | 600 | -0.028em | ink |
| Dek | Serif | `clamp(20px, 2.4vw, 25px)` / 1.45 | 400 | — | ink-2 |
| Eyebrow | Geist | 13px, UPPERCASE | 600 | +0.08em | accent-ink |
| Byline | Geist | 14px | 400 | — | ink-3 |
| Body p / li | Serif | 20px / 1.7 (18.5 / 1.66 ≤ 640px) | 400; strong 650 | — | ink |
| h2 | Geist | 34px / 1.12 (28px ≤ 640px) | 600 | -0.018em | ink |
| Section number | Geist | 14px, block above h2 | 500 | +0.02em | ink-3 |
| h3 | Geist | 17px | 600 | -0.01em | ink |
| Drop cap | Serif | 76px / .78, float left, margin `8px 10px 0 -2px` | 600 | — | ink |
| Display equation | Serif | 26px / 1.5, centred (21px mobile) | 400; variables italic | — | ink |
| Inline code | Geist Mono | 0.8em, panel bg, 4px radius, pad `.08em .32em` | — | — | ink |
| Sidenote | Geist | 13.5px / 1.55 | 400; number 600 accent-ink | — | ink-2 |
| Caption | Geist | 14.5px / 1.55; "Figure N." 600 ink | 400 | — | ink-2 |
| Control label | Geist | 12.5px | 500 | — | ink-3 |
| Segmented button | Geist | 13.5px | 400; pressed 500 | — | ink-2 → ink |
| Chip group label | Geist | 11.5px UPPERCASE | 500 | +0.06em | ink-3 |
| Table head | Geist | 12px | 500 | — | ink-3 |
| Table cell | Geist 14px; numbers Geist Mono 12.5px tabular | | | | |
| SVG tick | Geist Mono | 10.5px | 400 | — | ink-3 |
| SVG axis title | Geist | 12px | 500 | — | ink-2 |
| SVG point label | Geist | 12.5px, halo stroke 4px in panel colour | 400 | — | ink-2 |
| SVG value label | Geist Mono | 11.5px, halo 4px | 500 | — | ink |
| SVG empty-region label | Serif italic | 17px, halo 6px | 400 | — | ink-3 |
| Math variable | Serif italic | inherits (30px as axis letter in SVG, 19px in knob rows) | 400 | — | ink |

## Layout

| Thing | Value |
|---|---|
| Reading measure (header + prose) | `min(680px, 100% - 40px)`, centred |
| Figures | `min(1100px, 100% - 24px)`, margin `56px auto 72px`; `clear: both` |
| Top bar / footer frame | `min(1080px, 100% - 32px)`; top bar padding 22px 0; footer margin-top 120px, padding `28px 0 48px` |
| Header | margin `64px auto 56px`; title margin-top 18px; dek 24px; byline 32px + 18px padding over a rule |
| Paragraph rhythm | 26px between paragraphs and lists; li margin 6px |
| h2 | margin `88px 0 22px` (64px on mobile) — big air before a new idea |
| h3 | margin `48px 0 14px` |
| Panel | padding 28px (16px 12px mobile), radius 18px (12px mobile), no border, no shadow |
| Caption | max 680px, centred under the figure, 18px gap |
| Sidenotes | inline under their paragraph with a 2px left rule; at ≥1260px float right: `width 240px; margin-right -290px`; at ≥1360px `270px / -330px` |

## Radii and shadows

| Radius | Use |
|---|---|
| 18px | Panels, hero, end card |
| 12px | Callout, code block, mobile panel |
| 10px | Segmented trough, layer rows, flow nodes |
| 7px | Segmented buttons |
| 8px | Tooltip |
| 4px | Inline code, inline select |
| 999px | Chips, pills, buttons, toggle, dots |
| 1px | Square data marks |

Shadows (only for things that sit *on* a panel):
- Pressed segment: `0 1px 2px #14151914, 0 0 0 .5px #1415190f`
- Toggle pill: `0 1px 2px #14151914, 0 0 0 1px #14151914` → hover/on ring `#ff4a1c73`
- Slider thumb: `0 1px 3px #1415192e`
- Tooltip: `0 8px 24px #1415192e`

## Motion

| What | Duration | Easing | Notes |
|---|---|---|---|
| Line draw-on | 1.1s | `cubic-bezier(.65,0,.35,1)` | `pathLength="1"`, dasharray 1, dashoffset 1 → 0 |
| Area gain fade | .6s after .9s delay | linear | Comes in as the line finishes |
| Marker pop-in | .42s, stagger 180ms from 150ms | `cubic-bezier(.34,1.56,.64,1)` (overshoot) | scale .4 → 1 with `transform-box: fill-box` |
| Data morph (frontier, hatch) | 400ms | ease | CSS `transition: d 400ms` on `<path>` |
| Mark colour | 200ms | ease | fill/stroke |
| Number-line dot move | 360ms | ease-out cubic `1-(1-t)^3` via rAF | values tween, not CSS |
| Segment / chip state | 120ms | — | background + colour |
| Toggle ring | 120ms | — | colour + box-shadow |
| Layer row highlight | 150ms; number badge colour 300ms | — | |
| Panel swaps | exit .1s, enter .24s, shift 8px | `cubic-bezier(.23,1,.32,1)` | For swapping a figure's content panel |
| Hero idle spin | 1.2e-4 rad/ms (~one turn per 52s) | — | Paused when off-screen (IntersectionObserver) and while dragging |
| Hero "ours" fade | eased `α += (target-α)·min(1, dt/160)` | — | |

`prefers-reduced-motion: reduce` → show final states, no transitions, no spin.

## Accessibility

- Focus ring: `2px solid var(--accent)` with 1–4px offset on every control.
- Buttons in groups use `aria-pressed`; groups have `role="group"` + `aria-label`.
- Each chart SVG has `role="img"` and an `aria-label` that states the content in one sentence; decorative SVGs get `aria-hidden="true"`.
- Live notes use `aria-live="polite"`. Sidenotes use `role="note"`.
- Accent text uses `--accent-ink`, never `--accent`.
