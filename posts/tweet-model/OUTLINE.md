# Post outline: tweet-writer LoRA (resume here)

Folder: `E:\projects\Blogs\posts\tweet-model\` (folio.css/js copied; `data.json` = style features computed from the published eval split + v5 drafts).
Build: `python -I C:/Users/DELL/.claude/skills/folio/scripts/build.py index.html -o index.dist.html`

- Eyebrow: Research explainer
- Title: Sounding human is a target you can train for
- Dek: A 3.4B-active open model, 619 real tweets and a three-model detector produced tweets a detector rates human far more often than Opus 5.5's. How every stage works, what MIT's SEAL has to do with it, and where the numbers are softer than the headline.
- Hero: 3D cube. Axes: c = avg characters, m = % multiline, l = % lowercase start. Points: 10 held-out human authors (navy), Opus std/casual (mid blue), v3/v4 (light blue); toggle shows v5 (accent). Dashed box = human region.

1. **The recipe in one picture**: flow figure. Spark → LoRA writer (Inkling 2 Mini, rank 32, Tinker) → voice gate → detector ensemble → logic gate → best pick.
2. **Data**: 619 spark→tweet pairs, 64 authors (21% one author), held-out 71 from 10 authors; detector set 2,526 / 327.
3. **The judge**: ensemble AUC 92.6 vs off-the-shelf detectors (16.6–87.8); per-model AUCs; only 64.8% of real humans pass at 0.5.
4. **Training**: SFT (36.0% vs v4 19.8%) → ReST funnel 2,080 → 1,512 → 375 → 149 → joint SFT on 917 rows. Why not GRPO: v2 zero-KL collapse at step 8.
5. **How good**: unseen eval 40.5% mean p_human (humans ~0.607), 39.4% pass; Arena 68.0% vs 13.9%, 10/10, but best-of-6–10 picked by the same detector vs one Opus draft; hit predictor preferred Opus 5–3–2.
6. **Related research**: MIT SEAL (self-edits, ReST-EM; SQuAD 47.0% vs GPT-4.1 data 46.3%; ARC 72.5%); LoRA Without Regret; Gao et al. overoptimization (BoN KL = log n − (n−1)/n); ReST/ReST-EM; GRPO; Antislop (arXiv 2510.15061, ICLR 2026).
7. **Honest losses** + close + appendix tables.

Note to user: "Soul/Astra model" was read as MIT's SEAL.
