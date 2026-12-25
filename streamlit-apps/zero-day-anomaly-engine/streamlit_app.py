"""
Streamlit production frontend - Zero-Day Anomaly Detection Engine.

Run:  streamlit run streamlit_app.py --server.port 8501
Backend: scores in-process via engine.py, or through the FastAPI service
when ZD_API_URL is set (e.g. http://localhost:8000).

Honesty: model trained on SYNTHETIC telemetry. The banner below is part
of the product, not fine print.
"""
from __future__ import annotations

import json
import os
from pathlib import Path

import pandas as pd
import streamlit as st

import engine

HERE = Path(__file__).resolve().parent
API_URL = os.getenv("ZD_API_URL", "").rstrip("/")
API_KEY = os.getenv("ZD_API_KEY", "")

st.set_page_config(page_title="Zero-Day Anomaly Engine", page_icon="🛡️",
                   layout="wide", initial_sidebar_state="expanded")

st.markdown("""
<style>
  .stApp { background: #0b1220; }
  h1, h2, h3 { color: #e8eef7 !important; }
  .honesty { background:#3b2f10; border:1px solid #e8b34b; color:#fde68a;
             padding:.7rem 1rem; border-radius:.6rem; font-size:.92rem; }
  .alert-card { background:#3b1111; border:1px solid #f87171; color:#fecaca;
                padding:1rem; border-radius:.6rem; }
  .ok-card { background:#0c2b26; border:1px solid #2dd4bf; color:#99f6e4;
             padding:1rem; border-radius:.6rem; }
</style>""", unsafe_allow_html=True)


@st.cache_resource(show_spinner="Loading anomaly ensemble…")
def load_bundle():
    model = HERE / "model.pkl"
    if model.exists():
        return engine.load_bundle(model)
    scale = float(os.getenv("ZD_TRAIN_SCALE", "1.0"))
    data = engine.make_dataset(scale=scale)
    pipe = engine.build_pipeline(data)
    engine.save_bundle(pipe, data, model)
    return engine.load_bundle(model)


@st.cache_data
def load_results() -> dict:
    path = HERE / "results.json"
    return json.loads(path.read_text()) if path.exists() else {}


@st.cache_data
def sample_flows() -> dict[str, dict]:
    """One representative flow per group, drawn from the generator."""
    data = engine.make_dataset(seed=engine.RNG_SEED + 7, scale=0.05)
    picks = {}
    for name, split in [("Normal web flow", "test_normal"),
                        ("Known attack - PortScan", "test_known"),
                        ("ZERO-DAY - DNS Tunneling", "test_zero_day")]:
        df = data[split]
        if "PortScan" in name:
            df = df[df.family == "PortScan"]
        if "DNS" in name:
            df = df[df.family == "DNSTunneling"]
        picks[name] = df[engine.FEATURES].median().to_dict()
    return picks


def score(flow: dict) -> dict:
    if API_URL:  # production split: Streamlit frontend -> FastAPI backend
        import httpx
        headers = {"X-API-Key": API_KEY} if API_KEY else {}
        resp = httpx.post(f"{API_URL}/score", json=flow, headers=headers,
                          timeout=30)
        resp.raise_for_status()
        return resp.json()
    return engine.score_one(load_bundle(), flow)


bundle = load_bundle()
results = load_results()
pipe = bundle["pipeline"]

st.title("🛡️ Zero-Day Anomaly Detection Engine")
st.markdown(
    '<div class="honesty"><b>Honest scope:</b> this model is trained and '
    'evaluated on <b>synthetic telemetry</b>. Four attack families were '
    'held out completely to simulate zero-day conditions. Scores prove '
    'the method works on this generator - they are <b>not</b> real-world '
    'detection guarantees. Retrain on real captures (CICIDS2017 / '
    'UNSW-NB15 / site traffic) before operational use.</div>',
    unsafe_allow_html=True)
st.caption(f"Scoring mode: {'FastAPI backend ' + API_URL if API_URL else 'in-process engine'}"
           f" · Alert threshold {pipe.threshold:.3f} @ 1% target FPR")

tab_overview, tab_scorer, tab_families, tab_robust, tab_model = st.tabs(
    ["📊 Overview", "🔎 Live Scorer", "🧬 Attack Families",
     "🧪 Robustness", "⚙️ Model & API"])

with tab_overview:
    if results:
        kn, zd = results["known"], results["zero_day"]
        c1, c2, c3, c4 = st.columns(4)
        c1.metric("Zero-day detection (ensemble)",
                  f"{zd['ensemble']['detection_rate']:.1%}",
                  f"RF baseline {zd['random_forest']['detection_rate']:.1%}")
        c2.metric("Known-attack detection",
                  f"{kn['ensemble']['detection_rate']:.1%}",
                  f"RF baseline {kn['random_forest']['detection_rate']:.1%}")
        c3.metric("Test normal FPR",
                  f"{results['operating_point']['test_normal_fpr']:.2%}",
                  "target 1.00%")
        c4.metric("Scoring latency",
                  f"{results['latency']['ms_per_flow']:.2f} ms/flow",
                  f"{results['latency']['flows_per_second']:,.0f} flows/s")
        st.subheader("The research finding")
        st.write(
            "The supervised Random Forest wins on attacks it has seen, then "
            "collapses on held-out zero-day families. The anomaly ensemble - "
            "trained on normal traffic only - keeps most of its detection "
            "power on attacks it has never seen. That gap is the project.")
        for img, cap in [("roc.png", "ROC curves - ensemble vs supervised"),
                         ("scores.png", "Score separation at the frozen threshold"),
                         ("pca_map.png", "Traffic map (PCA on normal only)")]:
            path = HERE / "plots" / img
            if path.exists():
                st.image(str(path), caption=cap, use_container_width=True)
        st.subheader("Alert burden at realistic prevalence")
        burden = pd.DataFrame(results["alert_burden"]).T
        burden.index = [f"{float(i):.1%} attacks" for i in burden.index]
        st.dataframe(burden.style.format({
            "precision": "{:.1%}", "alerts_per_100k_flows": "{:,.0f}",
            "true_alerts_per_100k": "{:,.0f}",
            "false_alerts_per_100k": "{:,.0f}"}), use_container_width=True)
        st.caption("Precision is what a SOC analyst feels: at 0.1% attack "
                   "prevalence even a 1% FPR floods the queue. This is why "
                   "the operating point is a business decision, not just ML.")

with tab_scorer:
    st.subheader("Score a flow")
    preset_name = st.selectbox("Preset flow", list(sample_flows()))
    preset = sample_flows()[preset_name]
    with st.expander("Edit flow features", expanded=False):
        cols = st.columns(3)
        flow = {}
        for i, feat in enumerate(engine.FEATURES):
            flow[feat] = cols[i % 3].number_input(
                feat, value=float(preset[feat]), format="%.4f", key=f"f_{feat}")
    if st.button("Score this flow", type="primary"):
        result = score(flow)
        if result["alert"]:
            st.markdown(f'<div class="alert-card"><b>🚨 ALERT - severity '
                        f'{result["severity"]}</b><br>Anomaly score '
                        f'{result["anomaly_score"]:.3f} ≥ threshold '
                        f'{result["threshold"]:.3f}</div>',
                        unsafe_allow_html=True)
        else:
            st.markdown(f'<div class="ok-card"><b>✅ No alert - severity '
                        f'{result["severity"]}</b><br>Anomaly score '
                        f'{result["anomaly_score"]:.3f} &lt; threshold '
                        f'{result["threshold"]:.3f}</div>',
                        unsafe_allow_html=True)
        left, right = st.columns(2)
        with left:
            st.write("**Detector votes** (percentile vs normal traffic)")
            votes = pd.Series(result["detector_percentiles"],
                              name="percentile").sort_values(ascending=False)
            st.bar_chart(votes)
        with right:
            st.write("**Why flagged - top deviating features**")
            st.dataframe(pd.DataFrame(result["top_deviating_features"]),
                         use_container_width=True, hide_index=True)

with tab_families:
    if results:
        fam = pd.DataFrame(results["families"]).T
        fam["ensemble_ci95"] = fam["ensemble_ci95"].apply(
            lambda ci: f"[{ci[0]:.1%}, {ci[1]:.1%}]")
        st.dataframe(fam.style.format({
            "ensemble_detection": "{:.1%}", "rf_detection": "{:.1%}"}),
            use_container_width=True)
        path = HERE / "plots" / "per_family.png"
        if path.exists():
            st.image(str(path), caption="Per-family detection @ 1% FPR",
                     use_container_width=True)
        st.write("**Detector ablation** (zero-day detection when one "
                 "detector is removed):")
        st.dataframe(pd.Series(results["ablation"], name="zero-day detection")
                     .to_frame().style.format("{:.1%}"),
                     use_container_width=True)
        st.write("**Each detector alone** (own 1% FPR threshold):")
        st.dataframe(pd.DataFrame(results["detectors"]).T.style.format({
            "weight": "{:.0%}", "known_detection": "{:.1%}",
            "zero_day_detection": "{:.1%}"}), use_container_width=True)
        st.subheader("Example alert cards")
        for card in results.get("alert_cards", []):
            icon = "🚨" if card["alert"] else "⚠️ missed"
            with st.expander(f"{icon} {card['family']} - score "
                             f"{card['ensemble_score']:.3f}"):
                st.json(card)

with tab_robust:
    if results:
        rob = results["robustness"]
        path = HERE / "plots" / "robustness.png"
        if path.exists():
            st.image(str(path), caption="Stress tests", use_container_width=True)
        for key in ["noise", "feature_dropout", "mimicry", "drift_fpr"]:
            st.write(f"**{key.replace('_', ' ').title()}**")
            st.dataframe(pd.Series(rob[key], name="rate").to_frame()
                         .style.format("{:.1%}"), use_container_width=True)
        st.write("**Drift monitor (PSI, top features at +0.25σ shift)** - "
                 "PSI > 0.25 conventionally means retrain:")
        st.dataframe(pd.Series(rob["psi_drift_0.25_top"], name="PSI")
                     .to_frame().style.format("{:.3f}"),
                     use_container_width=True)

with tab_model:
    st.subheader("Model card")
    st.json({"features": bundle["features"],
             "threshold": pipe.threshold,
             "target_fpr": engine.TARGET_FPR,
             "detector_weights": pipe.suite.weights,
             "provenance": bundle["provenance"]})
    st.subheader("Production topology")
    st.code("Streamlit frontend (this app, :8501)\n"
            "        │  ZD_API_URL set → POST /score\n"
            "        ▼\n"
            "FastAPI backend (app.py, :8000)  /health /score /score/batch\n"
            "                                  /metrics /model/info /docs\n"
            "        │\n"
            "        ▼\n"
            "engine.py ensemble + model.pkl (trained by train.py)",
            language="text")
    st.write("Retrain: `python train.py` · API: `uvicorn app:app --port 8000`"
             " · Tests: `pytest -q` · Docker: `docker compose up --build`")
