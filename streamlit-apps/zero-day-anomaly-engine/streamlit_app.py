"""Zero-Day Anomaly Engine - REAL DATA, lightweight pre-trained version.
Dataset: UNSW-NB15 (UNSW Canberra), bundled sample of the official testing
partition. Fuzzers + Worms held out completely as zero-day families.
Models trained offline, exported to model.json; pure-Python inference only
(no sklearn/pandas/numpy) so it starts instantly. No synthetic telemetry.
"""
import json, math
from pathlib import Path
import streamlit as st

HERE = Path(__file__).resolve().parent
M = json.loads((HERE / "model.json").read_text())
st.set_page_config(page_title="Zero-Day Anomaly Engine", page_icon="🛡️", layout="wide")

def anomaly(z):
    maha = sum((v - mu) ** 2 / var for v, mu, var in zip(z, M["mu"], M["var"])) / len(z)
    dists = sorted(math.sqrt(sum((a - b) ** 2 for a, b in zip(p, z))) for p in M["protos"])
    knn = sum(dists[:5]) / 5
    s = M["stats"]
    return (.5 * (maha - s["maha_mean"]) / s["maha_std"]
            + .5 * (knn - s["knn_mean"]) / s["knn_std"])

def supervised(z):
    lg = M["logistic"]
    x = sum(c * v for c, v in zip(lg["coef"], z)) + lg["intercept"]
    return 1 / (1 + math.exp(-max(-60, min(60, x))))

st.title("🛡️ Zero-Day Anomaly Detection Engine")
st.success(f"REAL DATA: {M['n']:,} real network flows from UNSW-NB15 (UNSW Canberra). "
           "No synthetic data.")
st.markdown("""
### In simple words
This AI learns what **normal internet traffic** looks like, and flags traffic that looks strange.
Two attack types (**Fuzzers** and **Worms**) were **never shown during training** -
that simulates a **zero-day attack**: a brand-new attack nobody has seen before.
""")
st.subheader("Honest results on real held-out traffic")
st.dataframe(M["table"], hide_index=True)
st.caption("Anomaly model (distance from normal traffic) trained on normal traffic only. "
           "Threshold set for about 1% false alarms on validation normal traffic. "
           "Supervised model trained on known attacks only - watch its score change on the "
           "zero-day families. Hybrid = alarm if either model flags it. "
           "Models pre-trained offline; this page runs lightweight inference.")
st.subheader("Try it: pick a real traffic flow")
preset = st.selectbox("Real flow type",
                      ["Normal", "Generic", "DoS", "Fuzzers (zero-day)", "Worms (zero-day)"])
cat = preset.split(" ")[0]
idx = st.slider("Which sample flow", 1, len(M["presets"][cat]), 1) - 1
row = M["presets"][cat][idx]
st.dataframe([row["display"]], hide_index=True)
if st.button("Score this flow", type="primary"):
    a, r = anomaly(row["z"]), supervised(row["z"])
    c1, c2 = st.columns(2)
    c1.metric("Anomaly score", f"{a:.3f}", f"alarm above {M['thr']:.3f}")
    c2.metric("Supervised attack probability", f"{r * 100:.1f}%")
    if (a >= M["thr"]) or (r >= .5):
        st.error("🚨 ALARM: suspicious traffic")
    else:
        st.success("✅ Looks normal")
st.caption("Source: UNSW-NB15 dataset, Cyber Range Lab, UNSW Canberra (Moustafa & Slay). "
           "Bundled sample from the official testing partition; academic use.")
