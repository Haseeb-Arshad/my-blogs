# Picking the right figure: a catalogue

Start from the sentence a figure has to prove, not from a chart type. Write that sentence first ("most drafts die at the detector, not at the rules"). Then find its shape in the table below. If two rows fit, pick the one that needs fewer words in the caption.

Every entry has a worked example in this repo. Open it, copy the pattern, and change the data.

- **TM** = `posts/tweet-model/index.html` (search for the element id).
- **T** = `.claude/skills/folio/assets/template.html`.

## The claim → the figure

| The sentence the figure proves | Shape | Figure | Worked example |
|---|---|---|---|
| "A process keeps only a few of many" | count shrinking through steps | **Sieve hero** (3D) | TM hero, `#hero`, `Folio.sieve` |
| "These things differ on three numbers; one corner is empty" | items in 3 dimensions | **Cube hero** (3D) | T hero, `Folio.cube` |
| "Here is how the pieces connect / what happens in order" | process with branches | **Flow diagram**, with the path that matters in accent | TM Figure 2, `#fig1`, `Folio.flow` |
| "X is high on one habit and low on another; real examples are spread out" | items on two numbers | **Scatter**, with a toggle that adds "ours" | TM Figure 1, `#fig-style`, `Folio.scatter` |
| "You can't win on both; this is the edge of what exists" | a tradeoff between two numbers | **Frontier scatter** (staircase + hatch) | T Figure 1, `#fig1`, `Folio.scatter` |
| "These N methods score very differently on one measure" | one number per item, grouped | **Dot rows** on one shared axis, with a reference line (coin flip, baseline); a segmented control switches the measure or the data source | TM Figure 3, `#fig2` |
| "Most are lost at step k" | counts at each stage | **Funnel bars** drawn to scale, a live note giving the survivors and the rate | TM Figure 4, `#fig3` |
| "Here is the spread, and where the bar sits" | one number per sample, many samples | **Beeswarm** (dots stacked in bins) with a **threshold slider**; dots below go hollow; a ring marks the reference | TM Figure 5, `#fig4` |
| "A beats B in every pair" | paired values | **Dumbbell rows** (two dots joined per pair, same axis), with a toggle for a reference line | TM Figure 6, `#fig5` |
| "This grows without limit / has a knee" | a formula or curve | **Curve + slider**: draw the formula, a slider moves a marker along it, a shaded band marks the range actually used | TM Figure 7, `#fig6` |
| "Each setting moves one number" | knobs → outcomes | **Knob rows** (`Folio.numberLine`) | T Figure 3 |
| "A system is built from layers" | stack | **Stack scatter + layer list** | T Figure 2 |
| "Here are the exact values" | lookup | **Appendix table**, good/bad/same verdict colours | TM Appendix, Tables 1–4 |

Avoid these:

- **Pie and donut charts.** Use funnel bars or dot rows.
- **Dual-axis charts.** Use two figures, or normalise both to one axis.
- **Bar charts of a single number per item.** Dot rows say the same thing with less ink and leave room for a reference line.
- **Word clouds, radar charts, gauges, decorative icons.**

## Picking the hero

Read `figures.md` → "Choosing the hero". In one line, say why the form fits *this* post: what each dot, slab or axis stands for. If you can't, use a 2D hero. **The cube is not the default.** Use it only when the post compares items on three numbers.

## Interaction: give each figure one control at most

Add a control only when using it shows the reader something the static figure can't.

| Control | Use it for | Example |
|---|---|---|
| Toggle (`Folio.toggle`) | Adding "ours" or a reference layer on top | TM Figure 1: show v5. TM Figure 6: the real-tweet average |
| Segmented (`Folio.seg`) | Switching between 2–4 views of the same axes | TM Figure 3: which AI writer the detectors face |
| Slider (`Folio.range`) | A threshold or a parameter the reader should feel | TM Figure 5: the threshold. TM Figure 7: n |
| Chips (`Folio.chips`) | Picking one item from a set | See `folio.js` → `chips` |
| Replay button | Re-running a hero animation | TM hero |

Each control rewrites the figure's `fig-note` sentence. The sentence is built from the data, never typed by hand.

## The responsive helper (use it for every hand-built SVG)

Hand-built figures in TM use `liveSvg(container, maxW, heightFor(W), draw(svg, W, H, first), ariaLabel)`. It measures the container, sets the viewBox to the real pixel width, and redraws on resize. Text stays at its design size on phones instead of shrinking. Copy it from TM (search for `function liveSvg`) together with the two helpers under it:

- `T(parent, x, y, text, cls)` writes a text node;
- `pct(v)` formats a percentage.

Rules inside `draw`:

- **Branch on `W < 560` for phones.** Stack row labels above their bars instead of beside them, use fewer ticks, and put axis titles at the top.
- **Animate only when `first` is true.** A resize redraw must not replay the draw-on.
- **Keep the labels that tell the story.** Mark them `keep: true` and drop the rest on phones.

## Checks that caught real bugs in TM

- **Overflow.** Labels ran past the right edge on wide screens. Fix: clamp the text x position, or reduce the bar's maximum length.
- **`pathLength` on a dashed line.** It breaks the dash pattern. Use it only on solid draw-on paths.
- **Phone overlaps.** Row labels overlapped the bars, an axis title collided with ticks, and scatter labels collided with each other. Check every figure at 375 px.
- **Wording that the numbers don't support.** "At or below a coin flip" was wrong; the data said "near or below". Reread every caption and note against the data block.
