# Folio components — copy-paste HTML

Everything sits inside `<div class="folio">`. Order on the page: `topbar` → `<article>` (header → hero figure → prose / figure / prose … → end card → appendix) → `footer`. A working example of every snippet is in `assets/template.html`.

## Header

```html
<div class="header">
  <p class="eyebrow">Engineering</p>
  <h1 class="title">Every storage system is the same system</h1>
  <p class="dek">Two sentences: the claim made concrete, then the promise.</p>
  <div class="byline"><span>Author</span><span>November 30, 2026</span><span>15 min read · 4 interactive figures</span></div>
</div>
```

## Prose blocks

```html
<div class="prose">
  <p class="lede">First paragraph gets the drop cap. Link prior work: <a href="…">Title</a>.</p>
  <ul>
    <li><span class="v">w</span>, <strong>write latency</strong>: plain-words definition.</li>
  </ul>
  <p class="display"><span class="v">S</span> = (<span class="v">w</span>, <span class="v">r</span>)
    <span class="sub">optional one-line gloss under the equation</span></p>
  <h2><span class="section-no">1</span>The axes are wide</h2>
  <h3>A small sub-heading</h3>
  <blockquote>A pulled quote, used rarely.</blockquote>
  <pre><code>code block (Geist Mono on panel)</code></pre>
  <div class="callout"><strong>Note.</strong> A boxed aside in sans — use sparingly; prefer sidenotes.</div>
</div>
```

Close `.prose` before every figure and reopen it after — figures are siblings of `.prose`, never inside it (they need the wider column).

## Footnote ref + sidenote

The sidenote goes *inside the same `<p>`*, right after the `<sup>`, so it floats beside that paragraph on wide screens and drops under it on narrow ones.

```html
<p>…pulled from AWS’s docs and price lists.<sup class="ref">1</sup>
  <span class="sidenote" role="note"><span class="n">1</span>Source, date checked, method. <a href="…">Link</a>.</span>
</p>
```

## Figure shell

```html
<figure class="figure">            <!-- add class "flush-top" for the hero right under the header -->
  <div class="panel">
    <div class="fig-head"><span>Left is better on every axis. <strong>Selected thing</strong></span><span>Hover or tap a dot.</span></div>
    <div class="controls"> …controls… </div>
    <div id="fig1"></div>          <!-- the chart mounts here; folio.js adds class "chart" -->
    <p class="legend"><span class="k-circle"></span> priced per use<span class="k-square"></span> priced per capacity</p>
    <p class="fig-note" aria-live="polite"><strong>17 of 17</strong> qualify. … <span class="accent">Ours: …</span></p>
  </div>
  <figcaption class="caption"><b>Figure 1.</b>What is plotted. How to read it. What to notice.</figcaption>
</figure>
```

## Hero: pick the form first (figures.md → "Choosing the hero")

Cube version (items compared on three numbers):

```html
<figure class="figure flush-top">
  <div class="hero-bar">
    <p class="key"><span><span class="key-dot" style="background:#0e3d7e"></span>Memory</span>
      <span><span class="key-dot" style="box-shadow:inset 0 0 0 1.5px #8a8d96"></span>Not disclosed</span></p>
    <button type="button" class="toggle" id="hero-toggle" aria-pressed="false" data-off="Show our settings" data-on="Hide our settings">
      <span class="toggle-dot"></span><span data-label>Show our settings</span></button>
  </div>
  <div class="hero"><canvas id="hero" role="img" aria-label="One sentence describing the cube."></canvas></div>
  <figcaption class="caption">No "Figure N." on the hero. Explain the dashed box and "Drag to turn it."</figcaption>
</figure>
```

Sieve version (a process that filters or selects):

```html
<figure class="figure flush-top">
  <div class="hero-bar">
    <p class="key"><span><span class="key-dot" style="background:#26282e"></span>10 drafts</span>
      <span><span class="key-dot" style="background:#b4b6bc"></span>Stopped by a gate</span>
      <span><span class="key-dot" style="background:var(--accent)"></span>Kept</span></p>
    <button type="button" class="toggle" id="hero-replay"><span class="toggle-dot"></span><span>Drop the batch again</span></button>
  </div>
  <div class="hero"><canvas id="hero" role="img" aria-label="N items fall through G gates; K are kept."></canvas></div>
  <figcaption class="caption">What falls, what each gate removes, what is kept, the scale of one dot. "Drag to turn it."</figcaption>
</figure>
```

## Controls

```html
<!-- segmented control: one choice of 2–5 -->
<span class="control-label">Writes acknowledged within</span>
<div class="seg" id="f2-w" role="group" aria-label="Writes acknowledged within">
  <button type="button" data-value="any" aria-pressed="true">Any</button>
  <button type="button" data-value="10" aria-pressed="false">≤ 10 ms</button>
</div>

<!-- grouped chips: one choice of many, with category labels -->
<div class="chips" id="f1-pick" role="group" aria-label="Choose a product">
  <span class="chip-set"><span class="chip-group">Block</span>
    <button type="button" class="chip" data-value="gp3" aria-pressed="true">EBS gp3</button>
    <button type="button" class="chip" data-value="io2" aria-pressed="false">EBS io2</button></span>
  <span class="chip-set"><span class="chip-group">Object</span>
    <button type="button" class="chip" data-value="s3" aria-pressed="false">S3</button></span>
</div>

<!-- slider with accent fill -->
<label class="control-label" for="cache">How much is cached: <span style="font-weight:600;color:var(--ink)">2%</span></label>
<input id="cache" class="range" type="range" min="0" max="7" step="1" value="2">

<!-- inline select inside a sentence -->
<p class="legend">drawn at its cost when it’s <select class="inline-select" aria-label="How full"><option>100%</option><option selected>30%</option></select> full</p>

<!-- pill toggle for "show ours" -->
<button type="button" class="toggle" aria-pressed="false" data-off="Show ours" data-on="Hide ours"><span class="toggle-dot"></span><span data-label>Show ours</span></button>
```

Wire them with `Folio.seg(el, v => …)`, `Folio.chips(el, v => …)`, `Folio.range(input, v => …)`, `Folio.toggle(btn, on => …)`.

## Stack / layer diagram (HTML)

Use for "a system is a stack of parts with glue between them". Pair it with a small chart on the left in a two-column grid (`grid-template-columns: minmax(0,1fr) 360–380px`, collapse to one column ≤ 900px).

```html
<ol class="layers" aria-live="polite">
  <li>
    <div class="layer on"><span class="layer-no">1</span>          <!-- "on" = highlighted row; layer-no.hollow = outline badge -->
      <div class="layer-body">
        <div class="layer-top"><span class="layer-name">Valkey</span><span class="layer-nums">300 µs · $9.8</span></div>
        <div class="layer-sub">A copy of the hottest rows</div>
      </div></div>
    <div class="glue"><span class="glue-line"></span><span>Cache-aside, and invalidation on every update</span></div>
    <!-- glue default = red dashed (you write and get paged for it); .glue.vendor = grey solid; .glue.ours = accent solid -->
  </li>
</ol>
<dl class="facts">
  <dt>A write is safe after</dt><dd>1 ms, on one volume in one zone</dd>
  <dt class="ours">Ours, set up the same way</dt><dd class="ours">One sentence in accent.</dd>
</dl>
```

## Knob rows (setting → number line → verdict)

```html
<div class="knob-grid">
  <div class="knob-head"><span>Setting</span><span><span class="k-ours"></span> Ours<span class="k-target"></span> S3<span class="k-reach"></span> reachable with settings</span><span style="text-align:right">vs. S3</span></div>
  <div class="knob-row">
    <div class="knob-control"><span class="control-label">Where <code>fsync</code> returns</span><div class="seg">…</div></div>
    <div style="min-width:0"><div class="knob-axis"><span class="v">w</span> Write latency</div><div id="k-w"></div></div>
    <div class="knob-verdict"><span class="good">16× faster</span></div>
  </div>
</div>
```

Mount `Folio.numberLine(document.getElementById("k-w"), {...})` in each row; update with `setOurs`, `setTarget`, `setReach`.

## Tables

```html
<div class="prose"><h3>Table 1. The products</h3></div>
<div class="figure" style="margin-top:24px">
  <div class="table-wrap"><table class="table">
    <thead><tr><th scope="col">Product</th><th scope="col"><span class="v">w</span> write</th></tr></thead>
    <tbody>
      <tr><th scope="colgroup" colspan="2" class="group-row">Group name</th></tr>
      <tr><td class="name">EBS gp3</td><td class="num">1 ms<span class="sub">list, per GB provisioned</span></td></tr>
      <tr class="ours"><td class="name">Ours</td><td class="num good">2.0× faster</td></tr>
    </tbody></table></div>
  <p class="caption">Method: what "same" means, how estimates were made.</p>
</div>
```

Compact in-panel version: `<table class="readout">` (mono cells, `td.ours` for our row).

## End card + buttons

```html
<div class="end-card">
  <p class="ec-title">Try the settings on a real disk.</p>
  <p class="ec-body">One sentence on what they get.</p>
  <div class="ec-actions">
    <a class="button" href="…">Create a disk <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
    <a class="button-quiet" href="…">Read the docs</a>
  </div>
</div>
```

## Tooltip content

`Folio.scatter` points accept `tip: "<b>Name</b><br><span class='mono'>1 ms · $0.08 · 3 nines</span>"`. Keep it to a bold name + one mono line of all the item's numbers.
