"""Build the standalone Colab notebook from engine.py + narrative cells.

The notebook is self-contained: engine source is embedded in sections,
so it runs in Colab with no other files. Execute it after building:
  jupyter nbconvert --to notebook --execute --inplace <nb>
"""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
engine_src = (HERE / "engine.py").read_text()
# Strip the __main__ block: in a notebook __name__ == "__main__".
engine_src = engine_src.split('\nif __name__ == "__main__":')[0]

# Split engine into readable sections at banner comments.
markers = ["# ---------------------------------------------------------------------------\n# Synthetic telemetry generator",
           "# ---------------------------------------------------------------------------\n# Feature transform",
           "# ---------------------------------------------------------------------------\n# Evaluation",
           "# ---------------------------------------------------------------------------\n# Plots + main",
           "# ---------------------------------------------------------------------------\n# Model persistence"]
sections, rest = [], engine_src
for m in markers:
    head, _, tail = rest.partition(m)
    sections.append(head.strip())
    rest = m + tail
sections.append(rest.strip())


def md(text):
    return {"cell_type": "markdown", "metadata": {},
            "source": text.strip().splitlines(keepends=True)}


def code(text):
    return {"cell_type": "code", "metadata": {}, "execution_count": None,
            "outputs": [], "source": text.strip().splitlines(keepends=True)}


cells = [
    md("""# 🛡️ Applied ML Network Intrusion & Zero-Day Anomaly Detection Engine

**Final-year project - in-depth rebuild.**

### The research question
Signature and supervised detectors memorise attacks they have seen.
What happens on an attack family they have **never** seen - a zero-day?

### The protocol (this is the contribution, not just the models)
1. Anomaly detectors train on **normal traffic only**.
2. Four attack families - **DNS Tunneling, Slowloris, Crypto-Mining C2,
   Data Exfiltration** - are held out of training, validation and
   threshold tuning. They are touched once, at final test.
3. The alert threshold is frozen from validation normal traffic at a
   **1% false-positive rate**, before any test attack is scored.
4. A supervised **Random Forest** trained on known attacks is the honest
   baseline: expect it to win on known attacks and collapse on zero-day.

> ⚠️ **Honesty:** all telemetry here is **synthetic**, generated in this
> notebook with deliberate overlap (stealth/mimicry flows, flash-crowd
> hard negatives). Scores describe this generator, **not** real-world
> performance. Perfect scores on synthetic data would prove nothing;
> these are deliberately not perfect. Real validation needs
> CICIDS2017 / UNSW-NB15 / site captures."""),
    code("""# Colab already ships scikit-learn; this is a no-op there.
try:
    import sklearn
    print("scikit-learn", sklearn.__version__)
except ImportError:
    %pip install -q "scikit-learn==1.5.2\""""),
    md("## 1 · Core engine - configuration & synthetic telemetry generator\n"
       "Correlated factor-model noise, 4 normal usage profiles, 20% stealth "
       "(mimicry) attack flows, 6% flash-crowd hard negatives."),
    code(sections[0] + "\n\n" + sections[1]),
    md("## 2 · Feature transform & the five detectors\n"
       "Isolation Forest · Autoencoder · Mahalanobis · LOF · PCA - each sees "
       "a different failure mode. Rank calibration puts every score on one "
       "scale: *percentile vs normal traffic*. Tail emphasis "
       "`-log10(1-p)` rewards extreme confidence."),
    code(sections[2]),
    md("## 3 · Evaluation, robustness, explainability"),
    code(sections[3]),
    md("## 4 · Plots, persistence & production scoring"),
    code(sections[4] + "\n\n" + sections[5]),
    md("""## 5 · Run the experiment
Dataset: 12k train normal · 4k validation normal · 6k test normal ·
4 known families · 4 held-out zero-day families (1k test flows each)."""),
    code("""data = make_dataset()
print({k: len(v) for k, v in data.items()})
assert not set(data['train_known']['family']) & set(ZERO_DAY_FAMILIES)
print('Protocol check: zero-day families absent from training ✔')
data['test_zero_day'].groupby('family').size()"""),
    code("""pipe = build_pipeline(data)
print(f'Frozen threshold {pipe.threshold:.3f} '
      f'(validation normal, {TARGET_FPR:.0%} target FPR)')"""),
    code("""results, scored = evaluate(pipe, data)
results['robustness'] = robustness(pipe, data, scored)
results['alert_cards'] = explain_alerts(pipe, data, scored)
print_summary(results)"""),
    md("### Per-family results with 95% bootstrap confidence intervals"),
    code("""fam = pd.DataFrame(results['families']).T
fam.style.format({'ensemble_detection': '{:.1%}', 'rf_detection': '{:.1%}'})"""),
    md("### Alert burden - precision at realistic attack prevalence\n"
       "At 0.1% prevalence a 1% FPR still floods a SOC queue. The operating "
       "point is a business decision, not only an ML metric."),
    code("pd.DataFrame(results['alert_burden']).T"),
    md("### Robustness: noise, missing features, drift, attacker mimicry"),
    code("results['robustness']"),
    md("### Explainability - SOC alert cards (top alerts + the worst miss)"),
    code("""for card in results['alert_cards']:
    print(card['family'], '| alert:', card['alert'],
          '| score:', round(card['ensemble_score'], 3))
    print('  votes:', {k: round(v, 3) for k, v in card['detector_percentiles'].items()})
    print('  top features:', [(f['feature'], round(f['robust_z'], 1))
                              for f in card['top_deviating_features']])"""),
    md("### Plots"),
    code("""from pathlib import Path
from IPython.display import Image, display
make_plots(pipe, data, scored, results, Path('plots'))
for name in ['roc.png', 'per_family.png', 'scores.png',
             'robustness.png', 'pca_map.png']:
    display(Image(f'plots/{name}'))"""),
    md("""## 6 · What the results mean (viva summary)

- **Supervised collapse:** Random Forest detection falls from known
  attacks to near-zero on most held-out families - it memorised
  signatures, it did not learn "attackness".
- **Anomaly stability:** the ensemble keeps roughly the same detection
  rate on zero-day families as on known ones, because it models
  *normality*, not attacks.
- **Weak families are informative:** Crypto-Mining and Data
  Exfiltration overlap legitimate backup/IoT profiles, so detection is
  genuinely harder - the honest fix is richer features (TLS/DNS
  semantics, host context), not threshold gaming.
- **Mimicry is the open problem:** blending attack flows 25% toward
  normal cuts detection sharply. Adversarial robustness is future work.
- **Synthetic limit:** none of this transfers numerically to real
  traffic. The transferable claim is the *protocol and the gap*,
  to be re-measured on CICIDS2017/UNSW-NB15.

Production version (Streamlit frontend + FastAPI backend + tests +
Docker) lives beside this notebook: `streamlit_app.py`, `app.py`,
`tests/`, `README_DEPLOYMENT.md`."""),
]

nb = {"cells": cells,
      "metadata": {"kernelspec": {"display_name": "Python 3",
                                  "language": "python", "name": "python3"},
                   "language_info": {"name": "python", "version": "3.12"}},
      "nbformat": 4, "nbformat_minor": 5}
out = HERE / "ZeroDay_Anomaly_Engine.ipynb"
out.write_text(json.dumps(nb, indent=1))
print(out, len(cells), "cells")
