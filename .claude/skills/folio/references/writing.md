# Writing a Folio post

The design only works because the writing is disciplined. A Folio post makes **one claim**, builds a **small vocabulary** (named dimensions), shows the claim with **figures the reader operates**, admits **where it fails**, and ends **quietly**.

## The shape of a post

| Part | Length | Job | Pattern from the reference |
|---|---|---|---|
| Eyebrow | optional, **omit by default** | Category | Leave it out unless the user asks for one. The author removed "Research explainer" from the first post. |
| Title | 4–9 words | The claim or the "how", in plain words | **Offer 3–4 variants and let the user pick.** The author prefers plain "How …" titles: they chose "How a small AI learned to sound human". |
| Dek | 2 sentences, 25–40 words | Sentence 1 restates the claim concretely; sentence 2 promises what the reader will get | "…are all the same thing with different knobs turned. Here's a map of seventeen of them, and what it looks like when the knobs are yours." |
| Byline | 3 items | Author · date · "N min read · N interactive figures" | Counting the figures is a promise; keep it. |
| Hero figure | 1 | The whole argument in one picture, before any prose, in a form chosen to fit it (figures.md → "Choosing the hero") | A cube of items on three numbers; a sieve of drafts falling through filters; a stack of layers |
| Lede | 1 paragraph, drop cap | Why the author is writing this, in first person; link to prior work | "I made a claim that I haven't stopped thinking about… This one is my attempt to show it." |
| Setup | 2–3 paragraphs | Reduce the topic to one job and a few numbers | "Every storage system does one job. It takes bytes now and hands them back later." |
| Vocabulary | bulleted list + display equation | Name each dimension with an italic letter, bold name, plain definition | *w*, **write latency**: how long a small write takes to be acknowledged… |
| Numbered sections | 4–7, each 2–6 paragraphs | One idea each, usually one figure each | 1 The axes are wide · 2 The frontier · 3 Why every product is a point · 4 Turn the point into settings … |
| Honest losses | 1 section or list | Where the thesis (or the product) does **not** win, and why each loss is "the price of something real" | Builds more trust than any win |
| Close | 2–3 short paragraphs | Re-frame the claim in one new sentence; a personal, low-key invitation | "If you have a workload that you think doesn't fit, my DMs are always open." |
| End card | title + 1 line + 2 buttons | The only call to action, after the argument is finished | Primary pill button + quiet text link |
| Appendix | tables | Every number used, with sources and estimates marked | "The numbers" |

Read time ≈ words / 230 + 1 minute per interactive figure.

## Language: who is reading, and which words to use

- **Write for a smart reader outside the field.** Assume they're curious and can read a chart, but don't know the jargon. Define each technical term in one plain clause the first time it appears: "a LoRA, a small set of extra weights trained on top of a frozen model". After that, use the term without the gloss.
- **Prefer the everyday word.** Write "judge" before "discriminator", "drafts" before "samples", and "how often it's right" before "accuracy@k". Keep the technical name in a sidenote or the appendix for the experts.
- **One name per thing.** Once something is "the detector", it stays "the detector". Synonyms make readers think there are two things.
- **Translate every number into a comparison** the reader can hold, for example "two-thirds of the way to a real tweet" or "about 1 in 14 survived".
- **Explain the source, don't advertise it.** Name the project, its author and its links in a sentence and a sidenote. No "Research explainer" labels and no promotional framing.

## Scope: stay on the one claim

- **No tangents.** Don't add related research, other labs' work or "see also" sections unless they directly test the claim. If something seems worth adding, ask the user first. The author cut a section on MIT's SEAL from the first post because it felt unrelated.
- **Every number comes from a primary source** (the project's JSON, logs, paper or README). Read the file and check it before writing the sentence. Where sources disagree, or a table mislabels a metric, say so in a sidenote; don't quietly pick one.
- **Separate "they measured" from "I infer".** Inference goes in first person, with the reasoning.
- **Have an honest-losses section** ("Where the headline is soft"). Put every weak spot there: a single judge, small samples, unfair comparisons, missing files.

## Voice

- **First person singular for judgement, "we" for the company.** "I think that comes down to four numbers." "We don't reach the other seven."
- **Plain words, concrete nouns.** Name real things (products, places, tools) instead of categories. Replace every adjective you can with a number: not "very slow" but "tens of milliseconds"; not "huge range" but "more than eight orders of magnitude".
- **Short declaratives, then one longer sentence that carries the nuance.** "Every storage system does one job. It takes bytes now and hands them back later. Valkey, EBS, Postgres and S3 all do it, and so does whatever robot is finding your object in Glacier right now."
- **One dry image per section, max.** The Glacier robot. Never jokes, never memes, never exclamation marks.
- **Contractions are fine** (it's, doesn't, you'll). They keep the serif text from sounding academic.
- **No hype vocabulary:** never "revolutionary, game-changing, seamless, blazing, unlock, leverage, robust, cutting-edge, delve, in today's fast-paced world, it's worth noting". No rhetorical questions as section openers. No "In this post, we will…".
- **Hedge with precision, not with weasel words.** "about a millisecond", "roughly", "in our estimate (Table 2)" — and say where the estimate comes from in a sidenote.
- **Talk to the figure.** Prose tells the reader what to do and what they'll see: "Click through Figure 1 and you'll see it." "Now ask for writes acknowledged within 10 ms and press Show Archil." Every figure is referred to by number in the text *before* it appears.
- **Admit losses specifically.** A bolded lead phrase per loss, then the mechanism and the number: "**Hard drives.** st1 and sc1 read any byte in 8 ms to 15 ms… caching everything on SSD costs far more than a hard drive."

## Sentences and paragraphs

- Paragraphs are 2–5 sentences. One idea each. A one-sentence paragraph is allowed once or twice per post, for the turn of the argument.
- Lead with the claim, then the evidence. Topic sentence first, always.
- Use colons to deliver a payoff ("What separates them is how well they do it, and I think that comes down to four numbers:"). Use semicolons rarely. Use parentheses for asides the reader can skip.
- Numbers: digits for anything measured (`3 ms`, `$0.023`, `30%`), words for small counts in prose ("seventeen of them", "four numbers"). Units after a space. Ranges with "to" in prose ("8 ms to 15 ms"), en dash in tables.
- Use the italic variable letters in prose once defined (*w*, *r*), but always pair them with the word the first time in each section.

## Section headings

- Short noun phrases or imperative fragments, 2–6 words, sentence case, no punctuation: "The frontier", "Why every product is a point", "Turn the point into settings", "Durability, counted two ways", "Data moves".
- Numbered with the small grey `section-no` above the heading. The appendix uses "Appendix" in place of a number.
- Read in order, the headings alone should tell the argument.

## Figure captions

Three moves, in this order, in 1–3 sentences:
1. **What is plotted** ("Read latency against cost, both on log scales").
2. **How to read it** ("better to the left on each"; "squares are products you pay for by the GB you provision").
3. **What to notice** — the insight, stated flatly ("A product that was the best at everything would be a straight line down the left edge. None of them are.").

The caption starts with **Figure N.** in bold ink. Tables use "Table N." as an `<h3>` above and a caption below for the method.

## Sidenotes (footnotes in the margin)

Use them for: sources and the date checked, method and assumptions, caveats that would break the paragraph's rhythm, a link to a deeper post. Never for jokes or for content the argument needs. 1–3 sentences. Numbered in order with the orange superscript. Target 3–6 per post.

## Live figure notes (`fig-note`)

A sentence the figure rewrites as the reader changes controls, generated from the data: "**17 of 17** products qualify. The fastest to read is Local NVMe at 100 µs, for $0.33 a GB-month; the cheapest is Deep Archive…". When "ours" is shown, append one accent sentence with our numbers. Template: *count qualified* → *best on axis A* → *best on axis B* → *(ours)*.

## Checklist before handing the draft over

- [ ] Title is plain and specific (a claim or a "how"); the user picked it from 3–4 variants. Dek promises something specific (a map, N items, a method).
- [ ] No eyebrow unless asked. No tangents: every section serves the one claim.
- [ ] Every number was checked against its primary source file.
- [ ] Each technical term is glossed once, in plain words, the first time it appears.
- [ ] The vocabulary (dimensions) is defined once, early, with letters, and used consistently.
- [ ] Every section has one idea; headings read as an argument on their own.
- [ ] Every figure is referenced in the text before it appears and tells the reader what to try.
- [ ] Every number has a unit and a source (in-text, sidenote or appendix). Estimates are marked.
- [ ] There is an honest-losses passage.
- [ ] No hype words, no exclamation marks, no "In this post".
- [ ] The close is short and personal; the only CTA is the end card.
