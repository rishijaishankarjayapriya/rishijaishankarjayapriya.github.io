"""NeuroGenesis AI — Streamlit production app (Pavish Kumar).

Run locally:   streamlit run streamlit_app.py
Deploy:        Streamlit Community Cloud / Docker (see README) —
               entrypoint streamlit_app.py, requirements.txt at repo root.
Secrets:       set NEUROGENESIS_API_KEY in the platform secrets/env;
               it gates the Retrain button. Never hard-code keys here.

Honest limits: synthetic-data demo model. Scores demonstrate the
evolution + agent-debate loop; they do not prove real-world performance.
Not a medical device.
"""
from __future__ import annotations

import hmac
import os

import streamlit as st

from app.config import Config
from app.ml import FEATURES, FEATURE_LABELS, ModelBundle, train_bundle
from app.store import Store

st.set_page_config(page_title="NeuroGenesis AI — Pavish Kumar",
                   page_icon="🧬", layout="wide")


@st.cache_resource(show_spinner="Loading NeuroGenesis model…")
def load_bundle() -> ModelBundle:
    if os.path.exists(Config.model_path):
        return ModelBundle.load(Config.model_path)
    bundle = train_bundle(fast=True)
    bundle.save(Config.model_path)
    return bundle


@st.cache_resource
def load_store() -> Store:
    return Store(Config.db_path)


bundle = load_bundle()
report = bundle.report
store = load_store()

# ---------------------------------------------------------------- header
st.title("🧬 NeuroGenesis AI")
st.caption("Self-evolving multi-agent ML system · Final-year project by "
           "**Pavish Kumar** · genetic algorithm evolves the network, "
           "four specialist agents debate every decision.")
st.warning("**Honest limits:** trained on documented **synthetic** data "
           "(2,400 samples, nonlinear rule + 4% label noise). Scores prove "
           "the evolution + debate loop works — they do **not** prove "
           "real-world or medical performance. Not a medical device.",
           icon="⚠️")

# ---------------------------------------------------------------- sidebar
with st.sidebar:
    st.header("Profile input")
    st.caption("Standardized feature values (−2 … +2).")
    features = {}
    for name in FEATURES:
        features[name] = st.slider(FEATURE_LABELS[name], -2.0, 2.0, 0.0, 0.1,
                                   key=f"f_{name}")
    run = st.button("Run agent debate →", type="primary", width="stretch")
    st.divider()
    counts = store.counts()
    st.metric("Predictions logged", counts["predictions"])
    st.metric("Training runs", counts["training_runs"])
    genome = report.get("champion_genome", {})
    st.caption(f"Artifact: {os.path.basename(Config.model_path)} · "
               f"champion hidden={genome.get('hidden')}, "
               f"lr={genome.get('lr')}, mask={genome.get('mask')}")

# ---------------------------------------------------------------- result
left, right = st.columns([1, 1])
result = None
if run:
    result = bundle.predict(features)
    store.log_prediction(features, result)

with left:
    st.subheader("Agent debate result")
    if result is None:
        st.info("Set the profile in the sidebar and press **Run agent debate**.")
    else:
        c1, c2, c3 = st.columns(3)
        c1.metric("Risk probability", f"{result['probability'] * 100:.0f}%")
        c2.metric("Verdict", result["label"].replace("_", " ").title())
        c3.metric("Confidence", f"{result['confidence'] * 100:.0f}%")
        st.progress(result["probability"])
        st.dataframe(
            [{"Agent": a["agent"], "Vote %": round(a["probability"] * 100),
              "Weight": a["weight"]} for a in result["agents"]],
            width="stretch", hide_index=True)
        st.caption("Top factors: " + " · ".join(
            f"{f['label']} ({f['contribution']:+.2f})"
            for f in result["top_factors"]))
        st.caption(result["disclaimer"])

with right:
    st.subheader("Held-out test metrics (real run)")
    names = {"logistic_regression": "Logistic regression",
             "mlp_baseline": "MLP baseline",
             "evolved_mlp": "Evolved MLP (champion)",
             "agent_debate_ensemble": "★ Agent-debate ensemble"}
    st.dataframe(
        [{"Model": names.get(k, k),
          "Accuracy %": round(v["accuracy"] * 100, 1),
          "Precision": v["precision"], "Recall": v["recall"], "F1": v["f1"]}
         for k, v in report.get("test_results", {}).items()],
        width="stretch", hide_index=True)
    split = report.get("split", {})
    st.caption(f"{report.get('samples')} synthetic samples · "
               f"train/val/test {split.get('train')}/{split.get('val')}/"
               f"{split.get('test')} · seed {report.get('seed')}. "
               "Champion alone does not beat the MLP baseline — the "
               "ensemble gain is the real finding, shown openly.")

# ---------------------------------------------------------------- evolution
st.subheader("Evolution — fitness per generation")
history = report.get("evolution_history") or []
if history:
    st.line_chart({"mean fitness": [h["mean_fitness"] for h in history],
                   "best fitness": [h["best_fitness"] for h in history]})
    st.caption(f"Mean fitness {history[0]['mean_fitness']:.3f} → "
               f"{history[-1]['mean_fitness']:.3f} over "
               f"{len(history)} generations (two-way validation F1 − "
               "complexity penalty).")
else:
    st.info("Fast bundle loaded — run full training below for the "
            "evolution chart.")

# ---------------------------------------------------------------- admin
with st.expander("Admin — retrain pipeline (API key required if configured)"):
    api_key = os.environ.get("NEUROGENESIS_API_KEY", "")
    entered = st.text_input("Admin API key", type="password",
                            help="Matches NEUROGENESIS_API_KEY in the "
                                 "deployment environment / Streamlit secrets.")
    generations = st.slider("Evolution generations", 1, 30, 14)
    if st.button("Retrain full pipeline"):
        if api_key and not hmac.compare_digest(entered, api_key):
            st.error("Invalid API key.")
        else:
            with st.spinner("Training: data → baselines → evolution → "
                            "debate ensemble… (~1 minute)"):
                fresh = train_bundle(generations=generations)
                fresh.save(Config.model_path)
                store.log_training(fresh.report)
            st.cache_resource.clear()
            st.success("Retrained and model artifact swapped atomically. "
                       "Reloading…")
            st.rerun()

st.divider()
st.caption("NeuroGenesis AI · Pavish Kumar · Backend API also available: "
           "`python3 -m app.server` (see README / docs/API.md).")
