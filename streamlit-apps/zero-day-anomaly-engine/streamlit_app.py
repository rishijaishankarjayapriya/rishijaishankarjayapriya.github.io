"""Zero-Day Anomaly Engine - REAL DATA version.
Dataset: UNSW-NB15 (UNSW Canberra Cyber Range Lab), bundled sample of the
official testing partition. Fuzzers + Worms are held out completely as
simulated zero-day families. No synthetic telemetry.
"""
from pathlib import Path
import numpy as np, pandas as pd, streamlit as st
from sklearn.covariance import LedoitWolf
from sklearn.decomposition import PCA
from sklearn.ensemble import IsolationForest, RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.neighbors import NearestNeighbors
from sklearn.preprocessing import StandardScaler
from sklearn.svm import OneClassSVM

HERE=Path(__file__).resolve().parent
ZERO=["Fuzzers","Worms"]
KNOWN=["Generic","Exploits","DoS","Reconnaissance","Analysis","Backdoor","Shellcode"]
st.set_page_config(page_title="Zero-Day Anomaly Engine",page_icon="🛡️",layout="wide")

@st.cache_resource(show_spinner="Training on real UNSW-NB15 traffic...")
def train():
    df=pd.read_csv(HERE/"unsw_nb15_sample.csv")
    feats=[c for c in df.columns if c not in ("attack_cat","label","proto","service","state")]
    cats=pd.get_dummies(df[["proto","service","state"]],dtype=float)
    X=pd.concat([np.log1p(df[feats].clip(lower=0)).reset_index(drop=True),
                 cats.reset_index(drop=True)],axis=1)
    def sp(sub):
        a,b=train_test_split(sub,test_size=.4,random_state=42)
        v,t=train_test_split(b,test_size=.5,random_state=42); return a,v,t
    ntr,nva,nte=sp(df[df.attack_cat=="Normal"])
    ktr,kva,kte=sp(df[df.attack_cat.isin(KNOWN)])
    zte=df[df.attack_cat.isin(ZERO)]
    sc=StandardScaler().fit(X.loc[ntr.index])
    def T(x): return sc.transform(X.loc[x.index])
    iso=IsolationForest(n_estimators=200,random_state=42,n_jobs=-1).fit(T(ntr))
    lw=LedoitWolf().fit(T(ntr)); pca=PCA(n_components=15,random_state=42).fit(T(ntr))
    knn=NearestNeighbors(n_neighbors=5).fit(T(ntr))
    ocsvm=OneClassSVM(nu=.01,gamma="scale").fit(T(ntr.sample(2000,random_state=42)))
    def raw(Z):
        rec=pca.inverse_transform(pca.transform(Z))
        return {"iso":-iso.score_samples(Z),"maha":lw.mahalanobis(Z),
                "pca":((Z-rec)**2).mean(1),
                "knn":knn.kneighbors(Z)[0].mean(1),
                "ocsvm":-ocsvm.score_samples(Z)}
    va=raw(T(nva))
    def pct(v,r): return np.searchsorted(np.sort(r),v)/len(r)
    def anomaly(x):
        r=raw(T(x)); return (.2*pct(r["iso"],va["iso"])+.2*pct(r["maha"],va["maha"])+.1*pct(r["pca"],va["pca"])+.25*pct(r["knn"],va["knn"])+.25*pct(r["ocsvm"],va["ocsvm"]))
    thr=float(np.quantile(anomaly(nva),.99))  # 1% false-alarm target
    rf=RandomForestClassifier(n_estimators=150,random_state=42,n_jobs=-1)
    rf.fit(T(pd.concat([ntr,ktr])),pd.concat([ntr,ktr]).label)
    def rates(x):
        a=anomaly(x)>=thr; r=rf.predict(T(x))==1
        return {"Anomaly only %":round(float(a.mean())*100,1),
                "Supervised RF %":round(float(r.mean())*100,1),
                "Hybrid (either) %":round(float((a|r).mean())*100,1),"Flows":len(x)}
    table=[{"Group":"Normal (false alarms)",**rates(nte)},
           {"Group":"Known attacks",**rates(kte)},
           {"Group":"ZERO-DAY held-out (Fuzzers+Worms)",**rates(zte)}]
    for c in ZERO:
        table.append({"Group":f"  zero-day: {c}",**rates(zte[zte.attack_cat==c])})
    return df,feats,X,sc,anomaly,rf,thr,table

df,feats,X,sc,anomaly,rf,thr,table=train()
st.title("🛡️ Zero-Day Anomaly Detection Engine")
st.success(f"REAL DATA: {len(df):,} real network flows from UNSW-NB15 (UNSW Canberra). No synthetic data.")
st.markdown("""
### In simple words
This AI learns what **normal internet traffic** looks like, and flags traffic that looks strange.
Two attack types (**Fuzzers** and **Worms**) were **never shown during training** -
that simulates a **zero-day attack**: a brand-new attack nobody has seen before.
""")
st.subheader("Honest results on real held-out traffic")
st.dataframe(table,hide_index=True)
st.caption("Anomaly model trained on normal traffic only. Threshold set for about 1% false alarms "
           "on validation normal traffic. Supervised Random Forest trained on known attacks only - "
           "watch its score fall on the zero-day families. Hybrid = alarm if either model flags it.")
st.subheader("Try it: pick a real traffic flow")
preset=st.selectbox("Real flow type",["Normal","Generic","DoS","Fuzzers (zero-day)","Worms (zero-day)"])
cat=preset.split(" ")[0]
row=df[df.attack_cat==cat].iloc[[0]]
st.dataframe(row[["attack_cat","proto","service","state","dur","spkts","dpkts","sbytes","dbytes","rate"]],hide_index=True)
if st.button("Score this flow",type="primary"):
    a=float(anomaly(row)[0]); r=float(rf.predict_proba(sc.transform(X.loc[row.index]))[0,1])
    c1,c2=st.columns(2)
    c1.metric("Anomaly score",f"{a:.3f}",f"alarm above {thr:.3f}")
    c2.metric("Supervised attack probability",f"{r*100:.1f}%")
    alarm=(a>=thr) or (r>=.5)
    st.error("🚨 ALARM: suspicious traffic") if alarm else st.success("✅ Looks normal")
st.caption("Source: UNSW-NB15 dataset, Cyber Range Lab, UNSW Canberra (Moustafa & Slay). "
           "Bundled sample from the official testing partition; academic use.")
