"""NeuroGenesis AI - REAL DATA, lightweight pre-trained version.
Dataset: Breast Cancer Wisconsin (Diagnostic), UCI. 569 real patients.
Model trained offline, exported to model.json; this app does pure-Python
inference only (no sklearn/pandas/numpy) so it starts instantly.
Not a medical device.
"""
import json, math
from pathlib import Path
import streamlit as st

HERE = Path(__file__).resolve().parent
M = json.loads((HERE / "model.json").read_text())
st.set_page_config(page_title="NeuroGenesis AI", page_icon="🧬", layout="wide")

def sigmoid(x):
    return 1 / (1 + math.exp(-max(-60, min(60, x))))

def predict(vals):
    z = [(vals[f] - M["mean"][i]) / M["scale"][i] for i, f in enumerate(M["feats"])]
    votes = {}
    lg = M["logistic"]
    votes["Logistic agent"] = sigmoid(sum(c * v for c, v in zip(lg["coef"], z)) + lg["intercept"])
    # Gaussian naive Bayes
    logp = []
    for cls in (0, 1):
        lp = math.log(M["gnb"]["prior"][cls])
        for i, v in enumerate(z):
            var = M["gnb"]["var"][cls][i]
            lp += -0.5 * (math.log(2 * math.pi * var) + (v - M["gnb"]["theta"][cls][i]) ** 2 / var)
        logp.append(lp)
    votes["Naive Bayes agent"] = sigmoid(logp[1] - logp[0])
    mlp = M["mlp"]
    hidden = [max(0.0, sum(w * v for w, v in zip(col, z)) + mlp["b1"][j])
              for j, col in enumerate(zip(*mlp["W1"]))]
    votes["Evolved network agent"] = sigmoid(
        sum(w * h for w, h in zip(mlp["W2"], hidden)) + mlp["b2"])
    dists = sorted((sum((a - b) ** 2 for a, b in zip(p, z)), lab)
                   for p, lab in zip(M["knn"]["points"], M["knn"]["labels"]))
    votes["kNN agent"] = sum(lab for _, lab in dists[:M["knn"]["k"]]) / M["knn"]["k"]
    prob = sum(w * v for w, v in zip(M["weights"], votes.values()))
    return prob, votes

st.title("🧬 NeuroGenesis AI")
st.success(f"REAL DATA: {M['n']} real patient tumour measurements "
           "(Breast Cancer Wisconsin, UCI). No synthetic data.")
st.markdown("""
### In simple words
Doctors measured 10 features of a tumour (size, shape, smoothness...).
This AI learned from **real past patients** and predicts: **malignant (dangerous) or benign (safe)**.
Four AI agents vote together. A genetic search evolved the best neural network.
**This is a student project demo, not a medical diagnosis.**
""")
c1, c2, c3 = st.columns(3)
c1.metric("Real patients", M["n"])
c2.metric("Malignant cases", M["malignant"])
c3.metric("Best evolved network", f"hidden={M['mlp']['hidden']}, alpha={M['mlp']['alpha']}")
st.subheader("Try it: move the sliders, then press Predict")
vals, cols = {}, st.columns(2)
for i, f in enumerate(M["feats"]):
    with cols[i % 2]:
        vals[f] = st.slider(f, float(M["min"][f]), float(M["max"][f]), float(M["median"][f]))
if st.button("Predict with agent debate", type="primary"):
    prob, votes = predict(vals)
    st.metric("Malignant probability", f"{prob * 100:.1f}%")
    st.progress(prob)
    st.write("**Verdict:**",
             "⚠️ Likely malignant - doctor must check" if prob >= .5 else "✅ Likely benign")
    st.dataframe([{"Agent": k, "Vote malignant %": round(v * 100, 1)}
                  for k, v in votes.items()], hide_index=True)
st.subheader("Honest test results (patients the model never saw)")
st.dataframe(M["rows"], hide_index=True)
s = M["split"]
st.caption(f"Train/validation/test = {s[0]}/{s[1]}/{s[2]} patients, seed 42. "
           "Genetic search tried 12 network designs on validation data only. "
           "Model pre-trained offline; this page runs lightweight inference.")
with st.expander("Genetic search trials"):
    st.dataframe(M["trials"], hide_index=True)
st.caption("Source: UCI Machine Learning Repository - Breast Cancer Wisconsin (Diagnostic), "
           "via scikit-learn. Features are the 10 mean tumour measurements.")
