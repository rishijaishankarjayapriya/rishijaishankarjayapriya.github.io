"""NeuroGenesis AI - REAL DATA version.
Dataset: Breast Cancer Wisconsin (Diagnostic), UCI / sklearn copy.
569 real patient tumour measurements. Not synthetic. Not a medical device.
"""
import json
from pathlib import Path
import numpy as np, pandas as pd, streamlit as st
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, f1_score, recall_score, precision_score
from sklearn.model_selection import train_test_split
from sklearn.neural_network import MLPClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

HERE=Path(__file__).resolve().parent
st.set_page_config(page_title="NeuroGenesis AI",page_icon="🧬",layout="wide")

@st.cache_resource(show_spinner="Training on real patient data...")
def train():
    df=pd.read_csv(HERE/"breast_cancer_wisconsin.csv")
    feats=[c for c in df.columns if c!="malignant"]; X,y=df[feats],df["malignant"]
    Xtr,Xte,ytr,yte=train_test_split(X,y,test_size=.2,random_state=42,stratify=y)
    Xtr,Xva,ytr,yva=train_test_split(Xtr,ytr,test_size=.25,random_state=42,stratify=ytr)
    sc=StandardScaler().fit(Xtr); A,B,C=sc.transform(Xtr),sc.transform(Xva),sc.transform(Xte)
    # Genetic-style search: try network sizes, keep best on validation
    trials=[]; best=None
    for h in [8,16,32,64]:
        for alpha in [.01,.1,1.0]:
            m=MLPClassifier(hidden_layer_sizes=(h,),alpha=alpha,max_iter=800,random_state=42).fit(A,ytr)
            f=f1_score(yva,m.predict(B)); trials.append({"hidden":h,"alpha":alpha,"val_f1":round(float(f),3)})
            if best is None or f>best[0]: best=(f,h,alpha,m)
    agents={
      "Logistic agent":LogisticRegression(max_iter=1000).fit(A,ytr),
      "Forest agent":RandomForestClassifier(n_estimators=200,random_state=42).fit(A,ytr),
      "Evolved network agent":best[3],
      "SVM agent":SVC(probability=True).fit(A,ytr)}
    weights=np.array([.2,.3,.3,.2])
    def ens_prob(Z): return np.average([m.predict_proba(Z)[:,1] for m in agents.values()],axis=0,weights=weights)
    rows=[]
    for name,m in [("Logistic regression",agents["Logistic agent"]),
                   ("Evolved MLP (best of 12)",best[3])]:
        p=m.predict(C); rows.append({"Model":name,"Accuracy %":round(accuracy_score(yte,p)*100,1),
          "Precision":round(precision_score(yte,p),3),"Recall":round(recall_score(yte,p),3),"F1":round(f1_score(yte,p),3)})
    p=(ens_prob(C)>=.5).astype(int)
    rows.append({"Model":"Agent debate ensemble","Accuracy %":round(accuracy_score(yte,p)*100,1),
      "Precision":round(precision_score(yte,p),3),"Recall":round(recall_score(yte,p),3),"F1":round(f1_score(yte,p),3)})
    return df,feats,sc,agents,weights,rows,trials,best,(len(Xtr),len(Xva),len(Xte))

df,feats,sc,agents,weights,rows,trials,best,split=train()
st.title("🧬 NeuroGenesis AI")
st.success("REAL DATA: 569 real patient tumour measurements (Breast Cancer Wisconsin, UCI). No synthetic data.")
st.markdown("""
### In simple words
Doctors measured 10 features of a tumour (size, shape, smoothness...).
This AI learns from **real past patients** and predicts: **malignant (dangerous) or benign (safe)**.
Four AI agents vote together. A genetic search evolved the best neural network.
**This is a student project demo, not a medical diagnosis.**
""")
c1,c2,c3=st.columns(3)
c1.metric("Real patients",len(df)); c2.metric("Malignant cases",int(df.malignant.sum()))
c3.metric("Best evolved network",f"hidden={best[1]}, alpha={best[2]}")
st.subheader("Try it: move the sliders, then press Predict")
vals={}
cols=st.columns(2)
for i,f in enumerate(feats):
    with cols[i%2]:
        vals[f]=st.slider(f,float(df[f].min()),float(df[f].max()),float(df[f].median()))
if st.button("Predict with agent debate",type="primary"):
    Z=sc.transform(pd.DataFrame([vals])[feats])
    votes={k:float(m.predict_proba(Z)[0,1]) for k,m in agents.items()}
    prob=float(np.average(list(votes.values()),weights=weights))
    st.metric("Malignant probability",f"{prob*100:.1f}%")
    st.progress(prob)
    st.write("**Verdict:**","⚠️ Likely malignant - doctor must check" if prob>=.5 else "✅ Likely benign")
    st.dataframe([{"Agent":k,"Vote malignant %":round(v*100,1)} for k,v in votes.items()],hide_index=True)
st.subheader("Honest test results (patients the model never saw)")
st.dataframe(rows,hide_index=True)
st.caption(f"Train/validation/test = {split[0]}/{split[1]}/{split[2]} patients, seed 42. "
           "Genetic search tried 12 network designs on validation data only.")
with st.expander("Genetic search trials"):
    st.dataframe(trials,hide_index=True)
st.caption("Source: UCI Machine Learning Repository - Breast Cancer Wisconsin (Diagnostic), "
           "via scikit-learn. Features are the 10 mean tumour measurements.")
