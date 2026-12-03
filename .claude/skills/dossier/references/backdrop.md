# The 3D worlds

The 3D is drawn by hand on a plain 2D canvas, with no WebGL and no libraries. It looks like a printed axonometric drawing: flat faces in the key colour's values, ink outlines, engraved hatching on the dark sides, fog that warms towards the horizon and a little smoke. One renderer serves two places:

- **The hero** (`canvas.dz-backdrop`). The camera follows the scroll through keyframes, from a wide establishing shot down to the subject.
- **A world stage** (`canvas.dz-world` inside a `.dz-stage`). The camera flies to a **shot** for each card, places light up as the story reaches them, and HTML labels follow them on screen.

## Contents
1. Choosing the world
2. Tags: naming what the story points at
3. Hero keyframes
4. Shots in a world stage
5. Scene options
6. Wrapping a scene, or writing your own
7. How it draws
8. Motion and cost
9. Checking it

---

## 1. Choosing the world

Ask what the case moves through, and what the camera should end on.

| Scene | What it shows | Tagged for you | Good for |
|---|---|---|---|
| `city` | a town from the air: blocks, buildings (some with rooftop plant), squares with trees, dashed streets | `subject`, one wide, low building with a ring; `places` add more | an address, a shop, a delivery, a decision about a neighbourhood |
| `network` | people or accounts in a few linked communities | `subject` (point 0, linked across every group); `group1`, `group2` … (each group's hub) | social graphs, rumours, fraud rings, recommendations |
| `terrain` | hills drawn as ridge curtains, with an accent route across them | `start`, `middle` and `subject` (the route's end) | journeys over land, supply chains, borders, rivers |
| `stacks` | rows of things on a floor. `kind: "racks"` (servers), `"containers"` (a port or warehouse), `"shelves"` (a shop or library) or `"files"` (piles in an archive) | `subject`, one unit with a ring; `places` add more | data centres, logistics, retail, records |
| `globe` | a shaded globe with a graticule, dotted land and arcs from places to the subject | `subject` (a latitude and longitude); `place1` … or your own `places` | anything that crosses borders: a letter, a payment, a flight, a rumour |
| your own | anything made of boxes, slabs, lines, points, ridges, routes, spheres and rings | your own tags | a harbour, a ward, a farm, a courtroom |
| none | the hero is paper and type | | a quiet or personal story |

Choose by meaning, then frame by seed. A different `seed` gives a different town, network or range of hills, and seeds are cheap, so try several. `assets/gallery.html` draws every world in several palettes side by side.

```js
Dossier.init({ hero: { scene: "city", seed: 7, target: [8, 7] } });
Dossier.init({ hero: { scene: "stacks", kind: "containers", seed: 3 } });
Dossier.init({ hero: { scene: "globe", subject: [51.5, -0.1], places: [{ at: [40.7, -74], tag: "newyork" }] } });
Dossier.init({ hero: { scene: myBuilder, seed: 2 } });   // a function: see section 6
```

The scene and seed can also go on the canvas as `data-scene` and `data-seed`.

---

## 2. Tags: naming what the story points at

A tag names something the story can point at. Boxes, points, stops, lines and rings can carry `tag: "name"`. The engine keeps the centre of everything with each tag, so a camera can look at it and a label can follow it. `scene.tags` adds named points by hand (`S.tags.all = [x, y, z]`), which is how you aim at the middle of a route or of several places at once.

`subject` always exists and is the default focus. While a tag is **marked**, its things light up: outlines and lines turn the accent, its ring appears and its stop gets a marker. In the hero only `subject` is marked. In a world stage each shot says which tags are marked. A mark fades in or out with a time constant of about a quarter of a second.

`mark` in a keyframe or shot (0 to 1) scales the whole accent. Keep it at 1 in world stages, and above about 0.45 in the hero, so the subject is always findable.

---

## 3. Hero keyframes

The hero's camera runs through keyframes as the reader scrolls through the hero. Every scene has defaults. Pass `keys` to replace them:

```js
hero: {
  scene: "city", seed: 7,
  keys: [
    { at: 0,   yaw: -38, pitch: 56, dist: 1450, fov: 32, drop: 0.24, mark: 0.9, smoke: 0.45 },
    { at: 0.7, yaw: 6,   pitch: 33, dist: 560,  fov: 34, ty: 6, drop: 0.22, mark: 0.6, smoke: 0.3 },
    { at: 1,   yaw: 24,  pitch: 24, dist: 320,  fov: 38, ty: 8, drop: 0.25, mark: 1, smoke: 0.6, fade: 0.45 },
  ],
}
```

Built-in scenes aim their default keys at the subject. Your own keys look at `tx, ty, tz`, which default to the origin, so give them whenever the subject isn't there.

| Key | Meaning | Typical |
|---|---|---|
| `at` | where in the hero's scroll this frame applies | 0 … 1 |
| `yaw` | the orbit round the point looked at, in degrees | changes by 40–70° across the hero |
| `pitch` | the height angle, in degrees (90 looks straight down) | 56 wide → 24 close |
| `dist` | the camera's distance from that point | 1450 → 320 in the city |
| `fov` | the vertical field of view, in degrees | 32 → 38 |
| `tx, ty, tz` | the point looked at | |
| `drop` | how far below the middle of the screen that point sits, as a fraction of the height. Negative lifts it. | **0.2–0.25** in the hero, so the subject clears the centred text |
| `shift` | the same, sideways (0.18 puts it right of centre). Ignored under 760px wide. | 0 in the hero |
| `mark` | the strength of the accent | ≥ 0.45 |
| `smoke` | haze over the world, 0 to 0.6 (more is drawn as 0.6) | 0.3 in the middle, 0.6 at the end |
| `fade` | a wash of `--paper` over everything | 0.4–0.5 on the last frame, so the title reads |

Between keyframes the values are smoothstepped. On load the camera also makes an **establishing move**: it starts 32% farther out and settles in over 2.8 s. Reduced motion skips it.

**The shape of a good hero move.** Start high and wide, with the subject marked and small below the hook. Descend and orbit through the context steps. End low and close as the title lands, washed out a little. More than about 70° of yaw feels like spinning.

---

## 4. Shots in a world stage

A world stage puts a `canvas.dz-world` in the pin. Each card can carry a `data-shot`. When the card becomes current the camera flies there, and it holds that shot until a later card sets another. Scroll back and it flies back.

```html
<section class="dz-stage" id="route" data-frame="bare" data-shot-start="wide">
  <div class="dz-pin"><div class="dz-device"><div class="dz-screen">
    <canvas class="dz-world" role="img" aria-label="Describe the world and how the camera moves."></canvas>
    <div class="dz-label" data-pin="depot"><span>Depot</span></div>
    <div class="dz-label" data-pin="hub"><span data-when="3-">Sorting hub</span></div>
  </div></div></div>
  <div class="dz-steps">
    <div class="dz-step" data-layout="left" data-shot="depot">…card…</div>
    <div class="dz-step" data-layout="left" data-shot="focus=hub dist=340 yaw=12">…card…</div>
  </div>
</section>
```

A shot can be written three ways:
- **a name** from the stage's `shots` option. This is best: the shots live together in the script, where they are easy to tune.
- **inline**: `focus=hub dist=340 yaw=12 marks=hub,leg1`
- **JSON**: `{"focus": "hub", "dist": 340}`

A shot takes any keyframe value from section 3, plus two more:
- `focus`: a tag to look at. It sets `tx, ty, tz` to the tag's centre.
- `marks`: the tags to light. By default that is the focus, or `subject`. `marks: []` lights nothing.

Anything a shot leaves out keeps the previous shot's value, so a close-up only needs to say what changes. `data-shot-start` on the stage is the shot before the first card.

```js
const base = { mark: 1, smoke: 0.3, drop: -0.06, shift: 0.17, fov: 34 };
const SHOTS = {
  wide:  { ...base, focus: "all", drop: -0.13, shift: 0.22, yaw: -28, pitch: 60, dist: 1700, marks: [] },
  depot: { ...base, focus: "depot", yaw: -40, pitch: 42, dist: 560, marks: ["depot"] },
  hub:   { ...base, focus: "hub", yaw: -6, pitch: 40, dist: 540, marks: ["hub"] },
};
Dossier.init({ stages: { route: { world: { scene: "city", seed: 7, places: [...] }, shots: SHOTS } } });
```

**Framing against the cards.** On desktop, put the cards on the left (`data-layout="left"`) and give shots a `shift` of about 0.17, so the place sits to the right of the card. Wide shots that span several places want about 0.22. On phones `shift` is ignored and cards sit at the bottom, so keep the focus in the upper half with a negative `drop`: about −0.06 for one place and −0.13 for a wide shot. Keep labelled places more than about 80px below the top of a phone screen, where the chapter nav sits.

**Labels.** A `.dz-label[data-pin="tag"]` follows its tag on screen every frame. It turns the accent while its tag is marked (`.is-mark`). It fades out (`.is-away`) while its place is behind the camera, on the far side of a globe, off the canvas, or too near the top for the label to fit. To show a label only from a certain step, put `data-when` on its inner `<span>`, never on the `.dz-label` itself, whose transform is set every frame.

**Composing a flight.** Alternate close and wide: a place, the leg to the next place, the next place, closer, and finally everything at once. Each shot should change one or two values that the reader can feel (distance, yaw), not all of them. A yaw change of 20–40° between neighbouring shots reads as moving round the world; much more feels like a cut.

---

## 5. Scene options

| Scene | Option | Default | Meaning |
|---|---|---|---|
| city | `blocks` | 11 | the grid is blocks × blocks |
| city | `target` | the centre | `[i, j]`, the subject's block |
| city | `places` | none | `[{at: [i, j], tag}]`, more low buildings to point at |
| network | `groups`, `perGroup` | 4, 26 | the number of communities, and people in each |
| terrain | `cols`, `rows` | 44, 44 | the resolution of the ridges |
| stacks | `kind` | `"racks"` | `racks`, `containers`, `shelves` or `files` |
| stacks | `target`, `places` | the middle | `[row, col]` of the subject, and more units to point at |
| globe | `subject` | `[24, 18]` | `[latitude, longitude]` |
| globe | `places` | four arcs | `[{at: [lat, lon], tag}]`, each with an arc to the subject |
| globe | `land` | 0.64 | the threshold for land; lower gives more land |
| any | `seed` | 11 | the layout |

In the city, blocks next to a tagged place are kept low so that places are never hidden, and buildings get taller towards the centre.

---

## 6. Wrapping a scene, or writing your own

**Wrap** a built-in scene when the story needs one more thing in a known world: a route, another ring, or a tag for the middle of several places. `example-world.html` wraps the city to draw the parcel's route along the streets:

```js
function parcelCity(rnd, o, kit) {
  const S = Dossier.scenes.city(rnd, o, kit);
  S.tags = S.tags || {};
  S.lines.push({ a: [x0, 0.8, z0], b: [x1, 0.8, z1], tag: "leg1" });   // one piece of the route
  S.tags.leg1 = [(x0 + x1) / 2, 0, (z0 + z1) / 2];                      // where to aim at it
  return S;
}
```

**Write** a scene when nothing built in fits. A builder is `(rnd, opts, kit) => scene`, where `rnd()` is a seeded random number in [0, 1). Use world units with **y up** and **the ground at y = 0**.

```js
Dossier.scenes.harbour = (rnd, o, kit) => {
  const boxes = [], slabs = [{ x0: -420, x1: 420, z0: -70, z1: 70, y1: 2 }];   // the quay
  for (let i = 0; i < 40; i++) {                                              // containers in stacks
    const x = -360 + (i % 10) * 72, z = -40 + Math.floor(i / 10) * 26;
    for (let l = 0, n = 1 + Math.floor(rnd() * 3); l < n; l++) boxes.push(kit.box(x, z, 60, 22, 11, { y: 2 + l * 12 }));
  }
  boxes.push(kit.box(70, 81, 60, 22, 11, { y: 2, tag: "subject" }));           // the one the story follows
  return {
    ground: 1600, boxes, slabs, lines: kit.grid(480, 40),
    rings: [{ c: [70, 0.6, 81], r: 50, tag: "subject" }],
    keys: [
      { at: 0, yaw: -30, pitch: 50, dist: 1300, tx: 70, tz: 81, drop: 0.22, mark: 0.8, smoke: 0.4 },
      { at: 1, yaw: 20, pitch: 22, dist: 300, tx: 70, tz: 81, drop: 0.24, mark: 1, smoke: 0.6, fade: 0.45 },
    ],
  };
};
Dossier.init({ hero: { scene: "harbour", seed: 3 } });
```

| Primitive | Shape | Notes |
|---|---|---|
| `boxes` | `{x0, x1, y0, y1, z0, z1, tag?, tree?}` | shaded, outlined and hatched on the dark side. `tree` makes one softer, with no hatch. |
| `slabs` | `{x0, x1, z0, z1, y1}` | flat plates on the ground: blocks, quays, floors |
| `lines` | `{a, b, dash?, tag?, n?, alpha?}` | Cut long lines into short pieces so the fog can fade the far ends. `n`, an outward normal, hides a line facing away, as on a globe. |
| `points` | `{p, r, tag?, n?}` | round nodes |
| `edges` | `[i, j, marked?]` | links between points |
| `ridges` | one `[[x, y, z], …]` per row | terrain, drawn as filled curtains |
| `route` | `[[x, y, z], …]` | an accent path |
| `stops` | `{p, tag}` | markers that appear while their tag is marked |
| `spheres` | `{c, r}` | shaded discs. Places behind one count as hidden. |
| `rings` | `{c, r, tag}` | dashed accent circles on the ground |
| `tags` | `{name: [x, y, z]}` | named points to aim at |
| `ground` | a number | the half-size of the ground plane, or 0 for none |
| `keys` | an array | the default hero keyframes |

The `kit` helpers:
- `kit.box(x, z, w, d, h, {y, tag})`: a box standing on `y`, centred on `x, z`
- `kit.grid(half, step)`: a faint floor grid, already cut into short pieces
- `kit.latlon(c, r, lat, lon)`: a point on a sphere
- `kit.arc(c, r, a, b, lift, steps, tag)`: a great-circle arc over a sphere, with normals
- `kit.rng(seed)` and `kit.noise(rnd)`: more randomness, and smooth noise for terrain.

Keep a scene to **a few thousand faces at most**. Every face is projected and sorted on every frame.

---

## 7. How it draws

Every frame, on a 2D canvas:
1. The sky is a gradient from `--scene-sky` through `--scene-glow` to `--scene-haze`, and the ground fades from the glow far away to `--scene-ground` near the camera.
2. Every box projects its eight corners once. Boxes wholly off screen or behind the camera are skipped, back faces are culled, and faces crossing the near plane are clipped.
3. Faces are sorted far to near (the painter's algorithm).
4. Each face is filled by how much it faces the light, and fogged towards the horizon's colour by distance. Tall walls get a soft gradient from base to top.
5. Dark faces get the hatch, in screen space, so it reads like an engraving at any distance.
6. Edges are outlined in `--scene-ink`, fading with the fog. Marked things are outlined in `--scene-mark`, thicker.
7. Lines, rings, the route, stops and points are drawn.
8. On top go a glow at the top of the sky, the smoke, a fade to paper at the bottom of the hero (so it melts into the page) and the `fade` wash.

Every colour comes from the tokens, so a palette change re-tints the world. After changing tokens at runtime, call `backdrop.refresh()`.

---

## 8. Motion and cost

**Motion.**
- **Hero:** the camera follows the scroll through a critically damped spring, so a flick of the wheel glides instead of jumping. Keyframes are smoothstepped.
- **World stage:** every camera value rides its own critically damped spring towards the current shot and lands in about 1.1 s, with no overshoot. Distance springs on a log scale, so a zoom from far to near feels even. A new shot keeps the current velocity, so scrolling quickly through several cards gives one continuous flight instead of a string of restarts.
- **Nothing moves on its own.** There is no idle drift, no pointer parallax and no pulsing marker. When the camera and the marks are still, no frame is drawn.
- **Reduced motion:** the camera cuts to each shot and follows the scroll directly.

**Cost.** A frame takes a few milliseconds on a laptop: about 5 ms for the city's widest shot and 3 ms close up. That comes from four rules. Keep them when changing the engine:
- **A pixel budget, not a fixed 2×.** The canvas draws at most about 2.1 million pixels and scales up, so a large screen doesn't quadruple the work.
- **Smoke is baked.** Sixteen soft blobs are painted once for each size and palette, then copied each frame.
- **Colours are worked out once.** Fogged colours are cached by colour and fog level, and each box projects its corners once rather than once for each face.
- **Draw only while something moves.** Frames stop when the camera and marks settle, when the canvas scrolls off screen and when the tab is hidden.

A long gap between frames (a throttled tab) is clamped to 250 ms, so the camera catches up in one step instead of jumping.

---

## 9. Checking it

- **Inspect the camera:** `Dossier.instances.heroes[0].backdrop.camera` and `.progress` for the hero; `Dossier.instances.stages[0].world.camera` for a world stage.
- **Find a place on screen:** `world.project("hub")` returns `{x, y, hidden}` in CSS pixels. Compare it with the card's `getBoundingClientRect()` to prove the card doesn't cover it.
- **Jump to a shot:** `world.shot(SHOTS.hub, true)` cuts there. Wait two animation frames before measuring.
- **A frozen camera in a screenshot** usually means the browser pane is hidden. A hidden page runs no animation frames, so nothing moves and screenshots are stale. Check `document.visibilityState` before judging.

Tuning checklist:
- [ ] At scroll 0 the subject is visible, marked, and **below** the hook lines, not behind them (`drop`).
- [ ] At the title step the subject fills a good part of the lower half, with the mark at 1 and its ring visible.
- [ ] Nothing tall stands between the camera and the subject on the way down. Change the seed or the `yaw` if something does.
- [ ] At 375px wide the subject is still in frame. The engine widens the view on portrait screens, but check it.
- [ ] The last hero frame washes out enough for the title to read crisply (`fade` 0.4–0.5).
- [ ] In a world stage, no card covers the place it talks about, at 1300px and at 375px.
- [ ] Every canvas has an `aria-label` describing the shot and the move.
