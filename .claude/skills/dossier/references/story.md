# The storyline

A dossier story makes something invisible feel real by putting one case through it and letting the reader watch. What the reader should come away with depends on the plot. A chain story leaves them thinking "every step looked reasonable, and the answer was still wrong". A journey leaves them thinking "so that is what happened while I slept". Choose the plot shape first; everything visual follows from it.

## Contents
1. Plot shapes, and inventing a concept
2. Map the story first
3. Beats: what a card is
4. Planting and payoff
5. Explainer notes
6. The frame around the middle
7. The chain, in detail
8. The outline worksheet
9. Titles, hooks and chapter names
10. The two examples

---

## 1. Plot shapes, and inventing a concept

### The shapes

| Shape | The middle is… | The turn is… | A natural picture | Example |
|---|---|---|---|---|
| **Chain** | the stages of a system, each failing a little | the system's verdict, then a counter-record from outside, then the cascade | a device screen per stage, or a world with one place per stage | a loan refused by five small errors (`template.html`) |
| **Journey** | the stops and handovers of one thing moving | the arrival, and what the trip cost or needed | a world: city, terrain or globe, with the route lit leg by leg | a parcel crossing a city overnight (`example-world.html`) |
| **Mystery** | clues found in the order an investigator found them | the answer, and how it was missed | a world or a stack of documents; places light up as clues | why one street floods when its neighbours don't |
| **Day in the life** | the hours of one person or machine, by the clock | what the day adds up to (a total, a cost, a pattern) | a world from one viewpoint, or a phone | a night-shift nurse's twelve hours of software |
| **Before and after** | the same place or system, then the change, then again | the difference, shown side by side | one world shot twice with different marks, or two screens | a high street before and after its bank closes |
| **Tour** | the parts of a system, nearest first | how the parts depend on each other | a world with labelled places, or a cutaway | what happens inside a data centre when you press send |
| **Countdown** | the steps that must happen before a deadline | whether they did | any picture, with a clock in the corner | the last hour before a ship leaves port |

A shape is a middle, not a whole piece. Every shape keeps the same frame around it: cold open, orientation, zoom out and close (§6).

### Inventing a concept

Concepts come from the story, not from the components. For each one, decide five things and write one sentence of reason for each:

1. **Plot shape.** Which of the shapes above fits what actually happened? If the case moves, it's a journey. If it is judged, it's a chain. If something is found out, it's a mystery.
2. **World.** Where does the case physically happen? A street means the city. People and links mean the network. A route over land means the terrain. Racks, containers, shelves or paper piles mean stacks. Borders and oceans mean the globe. Anything else means your own scene (`backdrop.md` §1). Something in it must be *the subject*.
3. **Picture.** What sits behind the cards while the middle plays out?
   - the world itself, with a camera that flies between places
   - a device screen, only if the people in the story look at one
   - a phone, for a story lived in messages and apps
   - a sheet of paper, for a story about a document
   - nothing, for a simple piece
4. **Palette.** A key colour from the story's place, material or mood, a time of day from when it happens, and an accent that contrasts (`design-system.md` §1).
5. **Fanciness.** Simple, standard or cinematic (`SKILL.md`). Match the topic's weight and length.

Offer 2–3 concepts that differ in **plot shape or picture**, not just colour. For a story about a delayed ambulance, for example:
- **A. Countdown, world:** the city at dusk, the clock in the corner, the camera following the ambulance from call to door. Standard.
- **B. Chain, screens:** the dispatcher's console, the triage software, the routing map, the hospital's bed board. Cinematic.
- **C. Day in the life, phone:** the caller's phone, from the first call to the last message. Simple.

Then recommend one, and say why.

---

## 2. Map the story first

Before writing a sentence, fill in the table for the shape you chose. It *is* the story.

**Chain**

| Stage | What the system sees | What it does | Where it's known to fail (source) | Detail planted here | Picture |
|---|---|---|---|---|---|
| Documents | three payslips | OCR + field labels | unfamiliar layouts misread (src) | the second job | scanned payslip, one field flagged |

Use 4–6 stages. Each stage fails a little and plausibly, in a way a source documents. No stage fails a lot: if one step is the obvious culprit, the story is about that step.

**Journey**

| Stop or leg | Clock time | Who or what handles it | What could go wrong here (source) | Place tag | Shot |
|---|---|---|---|---|---|
| Depot | 9:40 pm | a picker, a label printer | missed scans (src) | `depot` | close on the depot |
| Trailer | 11:15 pm | a driver | — | `leg1` | wide, route lit |

Use 4–7 stops. Give every stop a time; the clock is the spine. One small trouble on the way is worth more than none or five.

**Mystery**

| Clue | Where it was found | What it seemed to mean | What it meant | Place or document | Shot |
|---|---|---|---|---|---|

**Day in the life, Tour, Before and after, Countdown:** list the hours, parts, states or steps in order, with what the picture shows for each and one sourced fact per row.

---

## 3. Beats: what a card is

A card is one beat: one thing happens, and the picture shows it.

- **1–3 sentences, at most about 45 words.** Short declaratives. Choose one tense and keep it.
- **Concrete nouns and numbers**: 41 applications, four minutes, 96 stops, 6:52 am. Numbers in a fictional case can be invented but must be plausible. Numbers about the world must be sourced.
- **Name people by first name** once introduced. Give their role once, and gloss it with `.dz-term` if it's jargon ("underwriter").
- **No adjectives doing the arguing.** Write "She agrees with the model and moves on", not "She hastily rubber-stamps the flawed output".
- **Short cards for weight.** The most important beats are often the shortest. Give them `data-gap="short"` so they arrive quickly after the one before.
- **A card's `<h3>`** is only for naming a technique the picture is showing ("Link analysis").
- **The picture does the showing and the card does the telling.** Don't describe what the reader can see. Say what it means.

Every card answers "what changes in the picture?" If the answer is nothing, merge it with its neighbour.

---

## 4. Planting and payoff

Any plot with a turn (a chain's counter-record, a mystery's answer, an after) only lands if the reader has already seen what it overturns, without knowing it mattered.

- **Plant in passing**, in the picture: an amber label on a payslip line, a place lit for a moment, a detail of someone's life on a card.
- **Plant 2–4 details,** one per stage or stop at most.
- **Pay off each one in the turn**, in the same order they were planted.
- **The reader may suspect early.** That's fine, and the reveal still works.

A journey or a tour may have no reveal. Then skip planting, and let one small trouble on the way carry the tension (the folded label in `example-world.html`).

---

## 5. Explainer notes

Yellow notes (`.dz-note`) explain the technology or the rule. Cards tell the story; notes teach.

- **No label by default.** The yellow already says "this is an explanation". Add a run-in `.lbl` only when a note needs to say what kind it is, such as "Why it matters" on a note about law.
- **Body: 2–3 sentences.** Say what the tool does, then where it's known to fail. Gloss the term in brackets the first time: "optical character recognition (OCR)".
- **"More" block (`.dz-note-more`)**: the note grows into a sheet that holds it. Give it an `<h4>` title and 2–3 short paragraphs, each with an `<h5>` run-in head: the mechanism, the trade-off, and who chooses the setting. End with a `p.src` source line when the note leans on one source.
- **About one note per stage or stop.** Put it on the card where the reader first meets the thing. A simple piece may have one or two notes in total.
- **Every factual claim in a note has a source** in the credits.
- A note sits **inside** `.dz-card-wrap`, right after `.dz-card`.

---

## 6. The frame around the middle

### Cold open (hero)
Two short lines in white-on-ink boxes over the 3D world, a beat apart:
- **Line one** states the outcome or the promise concretely, ideally pointing at the scene: "An algorithm refused the loan for this bakery." / "Ordered at 9 pm".
- **Line two** is the turn, at most five or six words: "Its reasons were wrong." / "On the doorstep before 7". It lands late (`.is-late`).

Then one or two hero steps of plain context (one sentence each, two at most), then the title with the byline. The camera descends towards the subject and ends close on it. Don't open on the title: it arrives once the reader already cares.

### Orientation (paper)
Short paragraphs, in this order:
1. **The common picture, corrected**: "usually described as one trip… It is really a relay."
2. **The contract**: what is real and what is invented.
3. **The map**: the chapters, as numbered inline pills (`a.dz-chap`).
4. **The tool** (optional): how to read the notes, in an aside note.

End on a **pivot line** (`.dz-pivot`) that opens the middle: "It starts on a shelf at the edge of town."

### Zoom out (charcoal paper)
Leave the picture. On charcoal paper, in 2–6 short paragraphs (fewer for simple pieces):
1. Why cases like this are rarely seen, or how common they are.
2. What is ordinary about every step, naming the real kinds of tool or job, with sources.
3. What rules or safeguards exist, and how they work in practice.
4. **The strongest case for the other side**, stated fairly, then one sentence that complicates it.

Every factual claim here links to a primary source in the credits.

### Close
One line (`.dz-last`): concrete, quiet, and back on the case. "The shoes were worn for the first time that evening." It has no moral, no rhetorical question and no call to action. Then the credits: who wrote it, what is invented, **Where it's soft**, and Sources.

---

## 7. The chain, in detail

The chain is the shape the reference story used, and the template's.

- **Walk-through.** One chapter per stage, 2–4 cards each. The first card of a chapter says what the stage is for, in the case's terms. The middle cards show it working on the case and plant a detail. The last card gives the stage's result, which becomes the next stage's input.
- **The system's verdict.** End the walk-through on the system's own account of itself in its own confident colours: green ticks, "valid", "correct decline", a confidence percentage. Report it flatly, without irony.
- **The counter-record.** After a paper pivot ("That is the lender's record. Maya kept one of her own."), a second stage opens on evidence from **outside** the system: the protagonist's messages, a news story, a review or court filing, a person who was there. The planted details pay off here, highlighted, one per card.
- **The cascade.** Name each link in order and say how small each error was. A document with highlighted findings works well, ending on the real finding ("No reviewer was asked to check the chain as a whole."). It is never a villain reveal.

When a chain isn't about harm, the counter-record is the **view from the other end**: the user, the recipient, the listener.

---

## 8. The outline worksheet

Save as `posts/<slug>/OUTLINE.md` and show it to the author before building.

```
# <working title>
Titles (pick one): 1. How … 2. … 3. … 4. …
Case: <who/what>, real | composite | fictional (say which, and why)
Audience: curious non-expert

## Concept
Plot shape: <chain | journey | mystery | day | before-after | tour | countdown>, because …
World: <city | network | terrain | stacks:<kind> | globe | custom: …>, subject = <what is marked>, places = <tags>
Picture: <world stage | device | phone | paper | none>, because …
Palette: key <#hex> (<why: place, material, mood>), time <day|dawn|dusk|overcast|night> (<why>), accent <auto | #hex>
Fanciness: <simple | standard | cinematic>

## 0 Cold open
Hook 1: <outcome or promise, pointing at the scene>
Hook 2: <turn, ≤ 6 words>
Context: <one or two sentences>

## 1 Orientation
Common picture, corrected: …
Contract (what's real / invented): …
Chapters: 1 <Noun> · 2 <Noun> · …
Pivot line: …

## 2 Middle (stage "<id>", picture <…>)
### Chapter 1 <Noun>
- Beat 1. Card: "…"  Picture: <shot / marks / panel / click>
- Beat 2. Card: "…"  Picture: …  Note: <2–3 sentences> [src]
- Beat 3. Card: "…"  Picture: …  PLANT: <detail>
### Chapter 2 …

## 3 Turn
<verdict + counter-record + cascade | arrival | answer | after>
- Beat: "…"  Picture: …  PAYOFF: <detail>

## 4 Zoom out (each with [src])
- …
- Strongest case for the other side: …  Complication: …

## 5 Close
Last line: …
Where it's soft: …
Sources: 1. … 2. …
```

---

## 9. Titles, hooks and chapter names

**Titles.** Offer 3–4 plain variants and let the author pick. This author likes "How …" titles: "How a payslip became a refusal", "How a parcel crosses a city overnight". The title names the process or the outcome, never the moral. Avoid colons and puns.

**Hook lines.** Line one is the outcome or promise. Line two is the turn, short. Together they should read as two sentences of a news story, not as a tagline.

**Chapter names.** One noun each, from the story's own stages or stops: Documents, Records, Score; Depot, Hub, Van, Door. They appear in the chapter pills, so keep each one to a word.

**Byline.** The third span is "N min read · N chapters".

---

## 10. The two examples

| | `template.html` | `example-world.html` |
|---|---|---|
| Shape | chain | journey |
| Fanciness | cinematic | standard |
| Picture | a device: console with panels, a map camera, a cursor; then a browser with mail, news and a review | the 3D city itself; cards fly the camera between tagged places and light the route leg by leg |
| Palette | `data-theme="signal"` (hand-tuned blue, day) | `data-key="#4e8f8a" data-time="night"` (generated teal night) |
| Cold open | "An algorithm refused the loan for this bakery" / "Its reasons were wrong" | "Ordered at 9 pm" / "On the doorstep before 7" |
| Middle | Documents, Records, Score, Review: OCR flags the agency line, broker files link strangers, a 7.4 score, a four-minute review | Depot, Hub, Van, Door: a scan at 9:40 pm, the trailer, a folded label at the hub, 96 ordered stops |
| Turn | verdict "CORRECT DECLINE", then her emails, the local paper and the internal review's highlighted findings | the final wide shot with every place lit: nine hours, five scans, two vehicles, one person who stepped in |
| Close | "Maya got her loan eleven months later, from a credit union, after a person read her payslips." | "The shoes were worn for the first time that evening." |
