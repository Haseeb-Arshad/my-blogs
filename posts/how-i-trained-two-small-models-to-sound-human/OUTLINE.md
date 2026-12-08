# Post outline: free fine-tunes of Inkling 2 Mini (resume here)

Folder: `posts/how-i-trained-two-small-models-to-sound-human/`. Source project: `E:\human-model` (public repo github.com/Haseeb-Arshad/human-model; private files beside it).
Build: `python .claude/skills/folio/scripts/build.py posts/how-i-trained-two-small-models-to-sound-human/index.html`
Status: `<meta name="draft" content="true">` until the author picks a title and decides whether to name the books.

## Title variants (author to pick)
1. How far a free fine-tune gets you
2. How I trained two writing models on free GPUs
3. How my copy of the human-sounding tweet model scored
4. How I turned two free fine-tunes into a private assistant

Chosen by the author (Dec 8): "How I trained two small models to sound human, and how well it worked".

## Claim
Nine minutes of free training on 619 tweets gives Inkling 2 Mini a voice, not the published detector score. The published model's score came from the parts a free run skips (more passes, many drafts, filters, training on survivors). The adapters still make a usable private assistant for cents per answer.

## Hero
Sieve (`Folio.sieve`, unit 1): the 120 six-draft candidates (rerun) → voice gate 108 → key words kept 105 → detector ≥ 0.55 10 → one pick per spark 6. Fits: the post is about a selection step that a free fine-tune can't skip.

## Sections and figures
1. What I built: Figure 1 flow (data → Kaggle 2×T4 → two adapters → evaluation / Modal → desktop app).
2. Two training runs: Figure 2 tweet-adapter loss curve, 30 steps (notebook HTML log). Book data from manifest.json; longer book run config not recorded.
3. The same judge: Figure 3 dot rows, segmented (detector mean / share ≥ 0.5 / voice gate). Full held-out sets from evaluation report; published v5 references from the earlier post.
4. Draft six, keep one: Figure 4 funnel, segmented book / tweet, from six_draft_logic_rerun/inkling-rerun-scored.jsonl.
5. Following instructions: Figure 5 IFEval 20-prompt grid, from inkling-public-ifeval-scored.json.
6. A private assistant for cents: Figure 6 wall time split into generation and the rest, from SPEED-PDF-TEST-RESULTS-20261206.md.
7. Everyday checks (prose).
8. Where my numbers are thin (list). 9. Close. Appendix tables 1–4.

## Flags found while reading
- Six-draft: Dec 4 report says book 4/10 (0.593), tweet 3/10 (0.769); its drafts were lost. The Dec 5 rerun (raw rows kept) gives 2/10 (0.580) and 4/10 (0.670). Post uses the rerun, sidenote explains.
- Real held-out tweets: this run's detector gives 0.595; the earlier post used 0.607 from the project's own files.
- The ensemble weights in the published script are 0.40 ModernBERT, 0.35 DeBERTa, 0.25 RoBERTa.
