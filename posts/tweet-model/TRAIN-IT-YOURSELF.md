# Train the tweet model yourself

A working plan for re-running the experiment from the post, recording it, and turning your own run into your own version of the post. This file is not published; the site only publishes `index.dist.html`.

Everything here is read from the project's published scripts (`train_human_detector_v5.py`, `train_writer_v5.py`, `polish_writer_v5_rest.py`, `voice_gate_v5.py`). Where the scripts depend on something that was never published, it says so.

---

## 0. What you need

| Thing | Why | Notes |
|---|---|---|
| A **Tinker** account and API key | Runs the LoRA training and sampling of Inkling 2 Mini on their GPUs | Sign up at thinkingmachines.ai. Check the current free credit and pricing on their site before you start. |
| **Python 3.11+** | All scripts | Use a fresh virtual environment. |
| A Mac with Apple silicon, or an NVIDIA GPU | Trains the three detector models locally | The detector script picks `mps`, then `cuda`, then CPU. CPU works, but slowly. |
| A **Hugging Face** account | Downloads the scripts, data and the three detector base models | Free. |
| An **LLM API** (Claude via Anthropic or Amazon Bedrock) | Only if you build your own data: writes the "AI" side of each pair | The project spent about $14 on this. |

```
python -m venv .venv
.venv\Scripts\activate            # Windows
pip install -U huggingface_hub torch transformers scikit-learn
pip install tinker
pip install git+https://github.com/thinking-machines-lab/tinker-cookbook
```

Set your Tinker key the way Tinker's docs say (an environment variable, `TINKER_API_KEY`).

## 1. Get their code and data

```
hf download poseljacob/Inkling-2-Mini-tweet-v5 --local-dir tweet-v5
hf download poseljacob/tweet-human-vs-ai-v5 --repo-type dataset --local-dir tweet-v5/data
```

The scripts expect this layout (they read `data/` next to themselves and write to `runs/`):

```
tweet-v5/
  train_human_detector_v5.py
  train_writer_v5.py
  polish_writer_v5_rest.py
  voice_gate_v5.py   (+ voice_gate_v3.py, voice_gate_v4.py)
  data/
    writer_train_v5.jsonl        619 spark -> real tweet pairs
    writer_eval_v5.jsonl         71 held-out pairs
    human_vs_ai_train_v5.jsonl   2,526 detector rows
    human_vs_ai_eval_v5.jsonl    327 detector rows
```

## 2. Fill the three gaps

The writer scripts import things that are **not in the repository**:

1. `train_writer_v4.py`, for `FREE_MINI` (the base model's name on Tinker), `HIT_PRED_CKPT` (their private hit-predictor checkpoint) and `score_pair_hit` (asks the hit predictor which of two tweets is better).
2. `predictor_grader.py`, for `extract_json_object`.
3. The hit predictor itself, a private Tinker checkpoint you can't load.

Create these two stand-ins next to the scripts. They drop the hit predictor, so winners are picked by the detector alone. That is a small, honest change; say so in your post.

`train_writer_v4.py`
```python
FREE_MINI = "PASTE_INKLING_2_MINI_MODEL_NAME"   # copy the exact name from Tinker's model list
HIT_PRED_CKPT = None

async def score_pair_hit(sampler, renderer, post_type, tweet_a, tweet_b):
    return 0.5   # no hit predictor: every comparison is a tie
```

`predictor_grader.py`
```python
import json, re

def extract_json_object(text):
    m = re.search(r"\{.*\}", text or "", re.S)
    if not m:
        return None
    try:
        return json.loads(m.group(0))
    except json.JSONDecodeError:
        return None
```

Then in **both** `train_writer_v5.py` and `polish_writer_v5_rest.py`, find the line that creates `pred_sampler` from the predictor checkpoint and replace it with `pred_sampler = None`. `polish_writer_v5_rest.py` also hard-codes `SFT_V5_CKPT`, their stage-1 checkpoint; replace it with the `tinker://…` path your own stage-1 run prints.

## 3. Run it, in order

| Step | Command | What it does | What to record |
|---|---|---|---|
| 1. Detector | `python train_human_detector_v5.py` | Fine-tunes ModernBERT-base, RoBERTa-base and DeBERTa-v3-large on the matched pairs, then scores the 327 held-out rows. Writes `runs/human_detector_v5/summary.json`. | Overall AUC, worst-group AUC, human pass rate at 0.5. Theirs: 92.6, 89.5, 64.8%. |
| 2. Writer, stage 1 + mining | `python train_writer_v5.py` | SFT on the 619 real tweets (3 epochs, batch 16, lr 9e-5 decaying), evaluates, then writes 8 drafts for 260 sparks and filters them (voice gate → detector ≥ 0.55 → logic gate). | The SFT eval (theirs: 36.0% mean human score) and the funnel counts (theirs: 2,080 → 1,512 → 375 → 149). |
| 3. Writer, joint SFT | `python polish_writer_v5_rest.py` | A fresh rank-32 LoRA on the real tweets plus the winners counted twice (theirs: 917 rows, 3 epochs, batch 24, lr 9e-5), then the 71-row eval. | Mean human score (theirs: 40.5%), pass rate at 0.5 (39.4%), voice-clean, faithful, fact-grounded. |

If the detector script fails loading `desklib/ai-text-detector-v1.01` with `'DesklibAIDetectionModel' object has no attribute 'all_tied_weights_keys'` (the same error appears in their own benchmark trace), it is very likely a `transformers` version mismatch. Try an older 4.x release.

To try their finished writer without training, sample it on Tinker from the path in their README: `tinker://480f3ca7-0631-533b-9ae8-adc357c500ed:train:0/sampler_weights/unbiased_writer_v5-rest-final`.

## 4. Make it your experiment

Re-running their numbers is a replication. These turn it into something new, and most of them fix a weakness the post points out.

1. **Your own voice.** Export your X archive (Settings → Your account → Download an archive of your data; the posts are in `data/tweets.js`). Write a spark for each tweet: a dry 8 to 18 word note of what it says. The project doesn't publish how its sparks were written; an LLM prompted to "summarise this tweet as a terse note, no style" works. Then ask: does it sound like *you*, not just like *a person*?
2. **A fair arena.** Give Opus (or any big model) the same N drafts and the same gates and picker as your LoRA. The original compared best-of-6-to-10 against one draft.
3. **A judge it never trained against.** Score the final arena with a detector that played no part in training or selection: hold one of the three models out, or use a zero-shot method like Binoculars.
4. **Real people, blind.** Put 20 pairs (your real tweet vs. the model's) in a form and ask friends which one a person wrote. This is the number readers trust most.
5. **RL done carefully.** Their GRPO run collapsed without a KL penalty. Run it with one and compare it against rejection sampling.

## 5. Recording it

- Screen-record the terminal for each step; the training logs print the epoch, learning rate and seconds per epoch.
- Keep every `runs/*/summary.json` and `eval-*.json`. Those files *are* the post's data.
- Write a short lab log as you go: what you changed, what broke, what it cost, how long each step took. The best sections of the original post came from its failure log.
- Save three or four example tweets per stage (good, funny, broken). The Ironman draft in the post shows how much one example can carry.

## 6. Turning your run into your post

The post keeps every number in one place, the data block at the top of its `<script>` (`SRC`, `AUTHORS`, `DET`, `V5_PH`, `ARENA`, `FUNNEL`). Swap in your numbers there and the figures, notes and tables update together. Then rewrite the prose around what you did differently, rebuild with the folio skill, and run `npm run build`.
