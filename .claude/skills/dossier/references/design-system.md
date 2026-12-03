# Design system

The look rests on four decisions:
- **One key colour makes the world.** The paper, the 3D scene and every gradient come from one colour and a time of day, both chosen from the story.
- **Surfaces play roles.** Each background stands for a place in the story, in the same order every time.
- **Colour means one thing.** The accent marks the subject. Yellow explains. Inside a screen, green, amber and red carry the system's mood.
- **The craft is quiet.** A light serif for reading, a grotesk for structure, a mono for the machine. Tight tracking, one small shadow, and motion that is short and lands. Nothing decorative.

Every value below is a token in `assets/dossier.css` or a rule in `assets/dossier.js`. Change the token, not the component.

## Contents
1. Choosing the palette
2. What the generator makes
3. Surfaces are roles
4. Colour meanings
5. Fixed colours and presets
6. Type
7. Shape and depth
8. Motion
9. What not to add
10. Accessibility

---

## 1. Choosing the palette

Set up to three attributes on `.dossier`:

```html
<div class="dossier" data-key="#4e8f8a" data-time="night">
```

- **`data-key`**: the key colour. Take it from the story's place, material or mood, not from taste: the teal of streetlight on wet roads, the ochre of a dry riverbed, the grey-green of a hospital corridor. The generator holds it to a readable lightness, so any hue works. A greyish key gives a quiet, almost monochrome piece.
- **`data-time`**: `day` (the default), `dawn`, `dusk`, `night` or `overcast`. Take it from when the story happens. Night turns the world into a blueprint: dark volumes, light lines and light labels.
- **`data-accent`**: the mark colour. Leave it out to get the opposite temperature to the key: cool keys get orange, warm keys get a deep blue and greens get a red-orange. Give one only when the story owns a colour, such as a warning sign's yellow.

| Story | Key | Time | Why |
|---|---|---|---|
| A parcel crosses a city overnight (`example-world.html`) | `#4e8f8a` teal | night | the city between midnight and dawn, under streetlight |
| A loan is refused in an office (`template.html`) | the `signal` preset, blue | day | an ordinary weekday at an institution |
| A harvest travels from a farm to a port | a straw yellow | dawn | the hour the lorries leave |
| A town is evacuated ahead of a fire | a rust orange | dusk | sun through smoke |
| A record is traced through an archive | a grey-blue | overcast | dust, paper, no weather |

To choose by looking, open `assets/gallery.html` (launch config `dossier-demo`, then `/gallery.html`). It draws every world in six generated palettes and has a box to try any key and time.

Rules of thumb:
- **One key per piece.** A second colour for a chapter breaks the meaning of colour.
- If two keys seem right, take the one belonging to the place where the turn happens.
- Check the accent against the paper in the hero's first frame. The subject must be findable at a glance.

---

## 2. What the generator makes

`Dossier.palette({ key, time, accent })` returns every token, and `init` writes them onto `.dossier`. It works in OKLCH, so lightness steps look even across hues. A colour outside the screen's range loses saturation, never lightness.

| Token | Made from the key | Used for |
|---|---|---|
| `--paper` | the key held to lightness 0.60–0.78 (0.30–0.40 at night), saturation capped | the bottom of the hero, paper sections |
| `--paper-low` | a little darker, turned about 12° round the colour wheel | the bottom of every paper gradient |
| `--paper-deep` | darker again | deeper paper accents |
| `--paper-ink` | near-black by day, near-white at night | text on paper |
| `--mist`, `--ice` | very light tints of the key | labels at night, bylines, links on dark |
| `--navy` | a very dark version of the key | card text |
| `--scene-sky` | lighter than the paper; leans violet at dusk and pink at dawn | the top of the 3D sky |
| `--scene-haze` | much lighter and greyer | fog |
| `--scene-glow` | the horizon: the haze by day, peach at dawn, amber at dusk, dim at night | far fog and the lower sky |
| `--scene-ground`, `--scene-lit`, `--scene-shade`, `--scene-dark` | the key at four values. Lit faces take the light of the time of day (warm at dawn and dusk), and shadows turn cooler. | 3D faces |
| `--scene-ink` | a very dark key (light at night) | 3D outlines and hatching |
| `--scene-smoke` | near-white with a trace of the glow | the haze drifting over the world |
| `--scene-mark` | the accent | the subject, marked places, rings and routes |
| `--char-glow`, `--char-low` | charcoal tinted towards the key | the light behind a pinned stage; the end of the charcoal gradient |

Gradients are built from these tokens, never from new colours:
- **Hero:** `--scene-sky` → `--scene-glow` → `--paper`, so the 3D melts into the page.
- **Paper:** `--paper` → `--paper-low`. Paper that leads into a framed stage runs on into `--char`, so the cut is a fade.
- **Stage surround:** a soft radial `--char-glow` on `--char`.
- **Dark paper and credits:** `--char` → `--char-low`.

---

## 3. Surfaces are roles

| Surface | Token | Role in the story | Used for |
|---|---|---|---|
| Paper | `--paper` | **the world as the reader knows it**, before going inside | hero, orientation, pivots |
| Ink boxes | `--ink` | **the narrator's voice** over the world | hook lines, title words, byline, chapter nav, world labels |
| The picture | a world, a device, a phone or a sheet | **where the case happens** | stages |
| White cards | `#fff`, text `--navy` | **the story**, one beat at a time | `.dz-card` |
| Yellow notes | `--note` `#fff3b6`, text `--note-ink` `#382200` | **the explainer**, who steps outside the story to teach | `.dz-note` and the note sheet |
| Charcoal | `--char` `#29292c` | **the real world**, after the case | zoom-out, credits, stage surround |

The piece moves through them in order: paper, picture, sometimes a paper pivot and a second picture, then charcoal. **Don't add surfaces.** If something new needs a place, give it one of these roles.

---

## 4. Colour meanings

- **The accent** (`--scene-mark`) marks the subject and whatever the current card is about: a place lights up and its label turns the accent. Nothing else uses it.
- **Yellow** is explanation. Only notes and the note sheet are yellow.
- **Inside device screens**, hue is information, and it means the same in every story:

| Colour | Token | Means |
|---|---|---|
| Green | `--ok` `#0dd178` | the system's own confidence: read, matched, valid, complete |
| Amber | `--amber` `#ffc504` | people, and caution. Also the focus ring. |
| Orange | `--target` `#ff892e` | the subject, once the system has singled it out |
| Red | `--alert` `#ff4a4a` | danger, time pressure and the wrong outcome |
| Ice, lilac, slate | `--ice`, `--lilac`, `--slate` | links and accents; secondary and tertiary text |

Green → amber → red is a chain's escalation drawn in UI. A wrong verdict shown in green carries the irony. Don't use red for emphasis anywhere else.

---

## 5. Fixed colours and presets

These never change with the key, because a system looks the same whatever the story: `--ink`, `--char`, the device (`--screen`, `--panel`, `--panel-2`, `--panel-3`, `--line`, `--line-2`), the notes, the semantic colours and the map tokens.

Three hand-tuned presets remain for a quick start: `data-theme="signal"` (the default tokens: blue paper and an orange mark), `ember` (rust paper and a blue mark) and `moss` (sage paper and an orange mark). A `data-key` overrides them.

---

## 6. Type

| Role | Face | Where | Size and tracking |
|---|---|---|---|
| Reading | **Source Serif 4** Light (300) | prose | 19–26px / 1.5, −.017em |
| | | cards | 19px / 1.3, −.017em (16px under 900px) |
| | | notes | 16px / 1.38, −.01em (14px under 900px) |
| | | note sheet | 17px / 1.5 (16px under 900px) |
| | | credits | 16px / 1.55 |
| Structure | **Geist** 300–600 | hook lines | Light, 26–42px, −.032em |
| | | context lines | Light, 21–32px / 1.34, −.028em |
| | | title | Regular, 40–92px / 1.08, −.04em |
| | | card and sheet headings | Medium, 17px and 19px, −.015em |
| | | world labels, top bar, chapter nav | Medium 13px, Regular 15px, Medium 12.5px |
| Machine | **IBM Plex Mono** 400/500 | UI keys, codes, timers, chapter numbers, "Read more", source lines | 7–12px, uppercase where it is a label |

Load all three in one request:

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@300..600&family=IBM+Plex+Mono:wght@400;500&family=Source+Serif+4:ital,opsz,wght@0,8..60,300..600;1,8..60,300..500&display=swap">
```

Rules:
- **Light weights for reading.** The serif at 300 makes the cards read like testimony, not UI.
- **Tracking tightens as size grows.** Display type is set tight (−.03 to −.04em) and reading type a little tight. **Uppercase is never spaced out**: −.03em at 12px, and at most .05em at the 7–9px map labels, where legibility needs it. Widely tracked capitals are the commonest generated-looking detail.
- **Mono means the machine is speaking.** Never use it for the narrator or for headings.
- **No bold in prose.** Emphasis comes from the short sentence. `strong` is 500 at most.
- **Sentence case** everywhere outside the device: labels, buttons and headings.
- **Title words become ink boxes**, alternating a pill and a rounded square. Keep titles under about six words, so the boxes still read as a phrase.

The grotesk on the story this look was learned from is a commercial face (Atlas Grotesk, from Commercial Type). Never copy font files from another site. Geist is the open stand-in. If the author licenses a grotesk, change `--sans` and the font link; nothing else needs to change.

---

## 7. Shape and depth

- **Radii:** cards 12px; notes and the sheet 10px; title words alternate 100px and .14em; byline spans alternate 100px and 6px; world labels and chips 100px; the device bezel 30px around an 18px screen (22px and 17px on phones); UI panels 10–12px.
- **Shadows:** one small shadow for each floating thing, never a glow. Cards `0 3px 7px rgba(0,0,0,.3)`. Notes get a hairline ring plus `0 2px 7px`, both in the note-ink colour. Labels `0 2px 6px`. Only cards, notes, labels and the device float. Everything on paper is flat.
- **The 3D:** flat shaded faces, ink outlines that fade with the fog, a screen-space hatch on dark faces like an engraving, and a soft gradient from base to top on tall walls. The subject's outline is the accent, and thicker.

---

## 8. Motion

| What | Timing | Easing |
|---|---|---|
| A hero step leaves | .25s fade in place | `--ease-out` |
| A hero step arrives | .5s fade and .6s rise of 10px, children 90ms apart; `.is-late` waits 540ms | `--ease-out` `cubic-bezier(.2,.8,.2,1)` |
| Title words land | .45s fade and .55s rise, 55ms apart | `--ease-out` |
| Hero camera | follows the scroll through a critically damped spring that settles in about 0.6s | |
| Establishing move | on load the camera starts 32% farther out and settles over 2.8s | ease-out |
| World-stage shots | every camera value springs to the new shot and lands in about 1.1s. Scrolling through several cards gives one continuous flight. | critically damped: no overshoot |
| Places lighting up | an exponential fade with a 260ms time constant | |
| `data-when` layers | .4s fade, .5s slide of 8–10px (or from 97% scale) | `--ease-out` |
| Map camera (`data-cam`) | 1.4s | cubic in-out |
| Cursor | .8s glide, a press at .8s, a .5s ripple | `--ease` |
| Typing | 24ms a character, capped so any line finishes within 2.2s | |
| Counting | 1.2s | ease-out cubic |
| A note grows into the sheet | 560ms spring morph; the text cross-fades in over 230ms; the shield fades in over 320ms | a damped spring, sampled |
| The sheet shrinks back into its note | 480ms; the shield fades out over 420ms | a critically damped spring, sampled |
| A note's "Read more" chip | .2–.25s | `--ease-out` |
| Chapter nav | .5s fade and a 10px drop | `--ease-out` |

Rules:
- **Scroll is the clock.** Everything big is tied to the scroll position and reverses with it. Small effects tied to a step (typing, counting, a click) run on their own once the step turns on.
- **Arrive fast, settle softly.** Short ease-out curves and critically damped springs. Nothing bounces or overshoots.
- **One thing moves at a time** in each step: a layer, the camera or the cursor. Two may move together only when they tell the same beat.
- **Nothing loops, drifts or pulses.** No idle sway, no pointer parallax, no breathing rings, no bobbing scroll cue. A running countdown is the one exception. When nothing moves, nothing is drawn.
- **Text never stretches.** When something grows, like a note into the sheet, its content is counter-scaled and cross-faded.

---

## 9. What not to add

These read as generated rather than made. Leave them out unless the author asks for one:
- film grain, noise or scanline overlays
- frosted glass (`backdrop-filter: blur`), glows, and coloured or stacked shadows
- gradient text, gradient borders and neon accents
- tracked-out uppercase labels and eyebrows ("HOW IT WORKS", "CHAPTER ONE")
- bobbing, pulsing or breathing indicators; idle camera drift; parallax that follows the pointer
- tilted sticky notes, tape and curled-paper shadows
- emoji, or an icon beside every heading
- a fourth typeface, or a second weight where one would do
- springy overshoot, long fades (over about .6s for UI), and staggered fades on body text.

---

## 10. Accessibility

- A device screen is `aria-hidden`. **The cards carry the whole story as text**, so a screen-reader user loses the pictures but not the plot. A world canvas has `role="img"` and an `aria-label` describing the shot and the move.
- Focus is always visible: an amber outline, or note-ink inside notes. Notes, terms and chapter pills all work by keyboard.
- The note sheet is a real `<dialog>`, labelled by its title. Escape, the close button and a click on the shade behind it all close it. Focus returns to the note without scrolling the page.
- `prefers-reduced-motion`: the camera cuts, the sheet opens and closes in place, text appears whole, counters land on their value and layers swap without sliding.
- Without JavaScript every layer is visible and the hero steps stack, so the page still reads.
- Contrast: white on ink, navy on white, note-ink on yellow and white on the screen all exceed 7:1. Ice on charcoal is for links and accents only.
