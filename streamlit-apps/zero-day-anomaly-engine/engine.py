"""
Applied ML Network Intrusion & Zero-Day Anomaly Detection Engine
================================================================
Final-year project core engine.

Design contract (the part that makes this a *zero-day* experiment, not a
memorisation exercise):

1. The anomaly detectors are trained on NORMAL traffic only.
2. Four attack families (DNS Tunneling, Slowloris, Crypto-Mining C2,
   Data Exfiltration) are held out completely: they never appear in
   training, validation, threshold selection, or weight tuning.
   They are touched exactly once, at final test time.
3. The alert threshold is fixed from validation NORMAL traffic at a
   target false-positive rate, before any test attack is seen.
4. A supervised Random Forest trained on known attacks is included as
   the honest baseline: it should win on known attacks and degrade on
   zero-day families. That gap is the research question.
5. All telemetry here is SYNTHETIC. Scores describe behaviour on this
   generator, not real-world detection performance. See VIVA_AND_REPORT.md.
"""

from __future__ import annotations

import json
import time
from dataclasses import dataclass, field
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.covariance import LedoitWolf
from sklearn.decomposition import PCA
from sklearn.ensemble import IsolationForest, RandomForestClassifier
from sklearn.inspection import permutation_importance
from sklearn.metrics import average_precision_score, roc_auc_score, roc_curve
from sklearn.neighbors import LocalOutlierFactor
from sklearn.neural_network import MLPRegressor
from sklearn.preprocessing import StandardScaler

RNG_SEED = 20261226
TARGET_FPR = 0.01  # operating point chosen on validation normal traffic

FEATURES = [
    "duration_s", "fwd_packets", "bwd_packets", "fwd_bytes", "bwd_bytes",
    "pkt_len_mean", "pkt_len_std", "iat_mean_ms", "iat_std_ms",
    "syn_ratio", "ack_ratio", "rst_ratio", "unique_dst_ports",
    "payload_entropy", "dns_query_len", "burstiness",
    "bytes_per_packet", "packets_per_sec",
]
# Features with heavy right tails get log1p before scaling.
LOG_FEATURES = {
    "duration_s", "fwd_packets", "bwd_packets", "fwd_bytes", "bwd_bytes",
    "pkt_len_mean", "pkt_len_std", "iat_mean_ms", "iat_std_ms",
    "unique_dst_ports", "dns_query_len", "bytes_per_packet", "packets_per_sec",
}

KNOWN_FAMILIES = ["DoS", "PortScan", "BruteForce", "BotnetC2"]
ZERO_DAY_FAMILIES = ["DNSTunneling", "Slowloris", "CryptoMining", "DataExfiltration"]

# ---------------------------------------------------------------------------
# Synthetic telemetry generator
# ---------------------------------------------------------------------------
# Each family is a mean-shift vector in an 18-dim latent space, sampled with
# a correlated factor model so features move together the way real flow
# statistics do (bytes ~ packets x packet length, rate ~ packets / duration).
# Deliberate difficulty, so scores are NOT a trivial 100%:
#   * 25% of attack flows are "stealth" - shift scaled to 35% (mimicry).
#   * 8% of normal flows are "flash crowd" bursts that partially resemble DoS.
#   * Normal traffic itself is a mixture of 4 usage profiles.
# Latent order follows FEATURES.

_FAMILY_SHIFT = {
    #            dur  fpk  bpk  fby  bby  plm  pls  iat  iats syn  ack  rst  port entr dns  burst bpp  pps
    "DoS":          [ -1.2, 2.6, 0.4, 2.4, 0.2, -0.8, -0.6, -2.2, -1.4, 1.8, -1.2, 0.8, -0.4, -0.9, -0.5, 1.6, -0.9, 2.8],
    "PortScan":     [ -1.6, 0.8, 0.2, 0.2, -0.4, -1.4, -0.8, -1.2, -0.6, 2.6, -1.8, 1.6, 3.0, -1.2, -0.6, 0.8, -1.5, 1.4],
    "BruteForce":   [ 0.6, 1.2, 1.0, 0.6, 0.5, -1.0, -0.7, -0.4, 0.9, 0.7, 0.2, 0.5, -0.9, -0.6, -0.4, -0.3, -1.1, 0.5],
    "BotnetC2":     [ 1.8, 0.3, 0.3, 0.1, 0.1, -0.9, -0.5, 1.6, -1.8, -0.3, 0.4, -0.6, -0.7, 0.7, 0.2, -1.6, -1.0, -1.2],
    # --- held-out zero-day families: never used for training/tuning ---
    "DNSTunneling": [ 1.2, 1.4, 1.3, 1.6, 1.5, 0.9, 0.4, 0.3, 0.2, -0.8, -0.9, -0.5, -0.6, 2.2, 3.0, -0.4, 0.8, 0.2],
    "Slowloris":    [ 3.0, 0.5, -0.8, -0.6, -1.2, -1.3, -0.9, 2.4, 1.8, 0.4, -0.6, -0.8, -0.5, -1.0, -0.6, -1.2, -1.4, -2.2],
    "CryptoMining": [ 2.2, 1.0, 1.0, 0.9, 0.9, -0.4, -1.1, -0.9, -2.0, -0.4, 0.6, -0.7, -0.8, 1.1, -0.3, -1.8, -0.5, 0.8],
    "DataExfiltration": [1.5, 1.8, 0.1, 3.0, -0.9, 1.5, 0.3, -0.6, 0.4, -0.5, -0.2, -0.4, -0.7, 1.6, -0.2, 0.5, 1.4, 0.9],
}

# Normal usage profiles (web browsing, streaming, IoT telemetry, backup sync)
_NORMAL_PROFILES = np.array([
    [ 0.0, 0.0, 0.0, 0.0, 0.0,  0.0, 0.0,  0.0, 0.0,  0.0, 0.0, 0.0,  0.0, 0.0, 0.0,  0.0, 0.0, 0.0],
    [ 1.4, 0.6, 1.8, 0.4, 2.2,  1.2, 0.5, -0.5, 0.2, -0.4, 0.5, -0.5, -0.4, 0.8, -0.5, -0.6, 1.1, 0.4],
    [ 1.6, -0.7, -0.7, -0.9, -0.9, -1.1, -0.8, 1.3, -1.2, -0.5, 0.2, -0.6, -0.6, -0.4, -0.4, -1.4, -1.2, -1.0],
    [ 1.2, 1.7, 0.5, 2.4, 0.6, 1.3, 0.2, -0.7, 0.0, -0.4, 0.3, -0.5, -0.5, 0.9, -0.5, 0.2, 1.2, 0.9],
])
_PROFILE_W = [0.55, 0.20, 0.15, 0.10]


def _factor_noise(rng: np.random.Generator, n: int, d: int = 18) -> np.ndarray:
    """Correlated noise: 5 latent factors + idiosyncratic noise."""
    loadings = rng.normal(0, 0.35, size=(5, d))
    factors = rng.normal(0, 1, size=(n, 5))
    return factors @ loadings + rng.normal(0, 0.70, size=(n, d))


def _latent_to_raw(z: np.ndarray) -> np.ndarray:
    """Map latent space to plausible raw flow-statistic units."""
    x = np.empty_like(z, dtype=float)
    # log-normal style positive quantities: exp(a + b*z)
    spec = {
        0: (0.5, 0.9),    # duration_s
        1: (2.6, 0.8),    # fwd_packets
        2: (2.5, 0.8),    # bwd_packets
        3: (8.0, 0.9),    # fwd_bytes
        4: (8.2, 0.9),    # bwd_bytes
        5: (6.2, 0.55),   # pkt_len_mean
        6: (5.0, 0.6),    # pkt_len_std
        7: (3.4, 0.9),    # iat_mean_ms
        8: (3.2, 0.9),    # iat_std_ms
        12: (0.4, 0.7),   # unique_dst_ports
        14: (3.2, 0.55),  # dns_query_len
        16: (6.2, 0.5),   # bytes_per_packet
        17: (2.2, 0.9),   # packets_per_sec
    }
    for j, (a, b) in spec.items():
        x[:, j] = np.exp(a + b * z[:, j])
    # bounded ratios / entropy / burstiness via sigmoid-style maps
    x[:, 9] = 1 / (1 + np.exp(-(-1.6 + 0.9 * z[:, 9])))    # syn_ratio
    x[:, 10] = 1 / (1 + np.exp(-(0.9 + 0.8 * z[:, 10])))   # ack_ratio
    x[:, 11] = 1 / (1 + np.exp(-(-2.4 + 0.9 * z[:, 11])))  # rst_ratio
    x[:, 13] = np.clip(4.6 + 1.1 * z[:, 13], 0.5, 8.0)     # payload_entropy (bits/byte)
    x[:, 15] = np.clip(0.45 + 0.22 * z[:, 15], 0.0, 1.0)   # burstiness
    return x


def _sample_family(rng, family: str, n: int) -> np.ndarray:
    shift = np.array(_FAMILY_SHIFT[family], dtype=float) * 1.65
    z = _factor_noise(rng, n) + shift
    stealth = rng.random(n) < 0.20  # mimicry: attacker blends toward normal
    z[stealth] = _factor_noise(rng, stealth.sum()) + shift * 0.45
    return _latent_to_raw(z)


def _sample_normal(rng, n: int) -> np.ndarray:
    profiles = rng.choice(len(_NORMAL_PROFILES), size=n, p=_PROFILE_W)
    z = _factor_noise(rng, n) + _NORMAL_PROFILES[profiles]
    burst = rng.random(n) < 0.06  # flash-crowd hard negatives
    if burst.any():
        z[burst] += np.array(_FAMILY_SHIFT["DoS"]) * 0.35
    return _latent_to_raw(z)


def _frame(X: np.ndarray, family: str, group: str) -> pd.DataFrame:
    df = pd.DataFrame(X, columns=FEATURES)
    df["family"] = family
    df["group"] = group  # normal | known | zero_day
    df["label"] = 0 if group == "normal" else 1
    return df


def make_dataset(seed: int = RNG_SEED, scale: float = 1.0) -> dict[str, pd.DataFrame]:
    """Build all splits. Zero-day families exist ONLY in `test_zero_day`."""
    rng = np.random.default_rng(seed)
    data = {
        "train_normal": _frame(_sample_normal(rng, max(500,int(12000*scale))), "Normal", "normal"),
        "val_normal": _frame(_sample_normal(rng, max(300,int(4000*scale))), "Normal", "normal"),
        "test_normal": _frame(_sample_normal(rng, max(300,int(6000*scale))), "Normal", "normal"),
    }
    known_train, known_test = [], []
    for fam in KNOWN_FAMILIES:
        known_train.append(_frame(_sample_family(rng, fam, max(200,int(1500*scale))), fam, "known"))
        known_test.append(_frame(_sample_family(rng, fam, max(200,int(1000*scale))), fam, "known"))
    data["train_known"] = pd.concat(known_train, ignore_index=True)
    data["test_known"] = pd.concat(known_test, ignore_index=True)
    data["test_zero_day"] = pd.concat(
        [_frame(_sample_family(rng, fam, max(200,int(1000*scale))), fam, "zero_day")
         for fam in ZERO_DAY_FAMILIES], ignore_index=True)
    return data


# ---------------------------------------------------------------------------
# Feature transform + detectors (all fitted on normal traffic only)
# ---------------------------------------------------------------------------

class FeatureTransform:
    """log1p heavy-tailed features, then standardise using normal traffic."""

    def fit(self, df: pd.DataFrame) -> "FeatureTransform":
        self.scaler_ = StandardScaler().fit(self._log(df))
        return self

    def _log(self, df: pd.DataFrame) -> np.ndarray:
        X = df[FEATURES].to_numpy(dtype=float).copy()
        for j, name in enumerate(FEATURES):
            if name in LOG_FEATURES:
                X[:, j] = np.log1p(np.clip(X[:, j], 0, None))
        return X

    def transform(self, df: pd.DataFrame) -> np.ndarray:
        return self.scaler_.transform(self._log(df))


@dataclass
class DetectorSuite:
    """Five complementary anomaly detectors + supervised baseline.

    Why five? Each sees a different failure mode:
      IsolationForest - global isolation in feature space
      Autoencoder     - manifold reconstruction error (nonlinear)
      Mahalanobis     - elliptical density with robust covariance
      LOF             - local density vs neighbours
      PCA             - linear subspace reconstruction error
    A zero-day family that evades one view rarely evades all five.
    """
    isolation_forest: IsolationForest
    autoencoder: MLPRegressor
    mahalanobis: LedoitWolf
    lof: LocalOutlierFactor
    pca: PCA
    random_forest: RandomForestClassifier
    weights: dict = field(default_factory=lambda: {
        "isolation_forest": 0.25, "autoencoder": 0.25, "mahalanobis": 0.20,
        "lof": 0.15, "pca": 0.15})


def fit_detectors(X_train_normal: np.ndarray, X_rf: np.ndarray,
                  y_rf: np.ndarray, seed: int = RNG_SEED) -> DetectorSuite:
    iso = IsolationForest(n_estimators=300, contamination="auto",
                          random_state=seed, n_jobs=-1).fit(X_train_normal)
    ae = MLPRegressor(hidden_layer_sizes=(32, 8, 32), activation="relu",
                      solver="adam", alpha=1e-4, batch_size=256,
                      learning_rate_init=1e-3, max_iter=50,
                      early_stopping=True, random_state=seed)
    ae.fit(X_train_normal, X_train_normal)
    maha = LedoitWolf().fit(X_train_normal)
    rng = np.random.default_rng(seed)
    lof_idx = rng.choice(len(X_train_normal), size=min(6000,len(X_train_normal)), replace=False)
    lof = LocalOutlierFactor(n_neighbors=35, novelty=True).fit(X_train_normal[lof_idx])
    pca = PCA(n_components=8, random_state=seed).fit(X_train_normal)
    rf = RandomForestClassifier(n_estimators=300, min_samples_leaf=2,
                                class_weight="balanced_subsample",
                                random_state=seed, n_jobs=-1).fit(X_rf, y_rf)
    return DetectorSuite(iso, ae, maha, lof, pca, rf)


def detector_scores(suite: DetectorSuite, X: np.ndarray) -> dict[str, np.ndarray]:
    """Raw anomaly scores; higher = more anomalous, for every detector."""
    recon_ae = suite.autoencoder.predict(X)
    recon_pca = suite.pca.inverse_transform(suite.pca.transform(X))
    return {
        "isolation_forest": -suite.isolation_forest.score_samples(X),
        "autoencoder": np.mean((X - recon_ae) ** 2, axis=1),
        "mahalanobis": suite.mahalanobis.mahalanobis(X),
        "lof": -suite.lof.score_samples(X),
        "pca": np.mean((X - recon_pca) ** 2, axis=1),
        "random_forest": suite.random_forest.predict_proba(X)[:, 1],
    }


class RankCalibrator:
    """Map each detector score to its empirical CDF on validation normal.

    Raw scores live on incomparable scales (reconstruction MSE vs
    Mahalanobis distance). After calibration every detector speaks the
    same language: "this flow is more anomalous than p% of normal
    validation traffic." The ensemble is then a weighted mean of
    calibrated scores - simple, monotone, and explainable in viva.
    """

    def fit(self, val_scores: dict[str, np.ndarray]) -> "RankCalibrator":
        self.sorted_ = {k: np.sort(v) for k, v in val_scores.items()}
        return self

    def transform(self, scores: dict[str, np.ndarray]) -> dict[str, np.ndarray]:
        out = {}
        for k, v in scores.items():
            ref = self.sorted_[k]
            out[k] = np.searchsorted(ref, v, side="left") / len(ref)
        return out


def ensemble_score(calibrated: dict[str, np.ndarray],
                   weights: dict[str, float]) -> np.ndarray:
    # Tail emphasis: -log10(1-p) rewards detectors that are *extremely*
    # confident (p=0.999 -> 3) far more than mildly suspicious (p=0.9 -> 1).
    # A plain mean of CDFs washes out exactly the signal a 1% FPR
    # operating point needs.
    total_w = sum(weights.values())
    return sum(w * -np.log10(1.0 - np.clip(calibrated[k], 0, 0.99995))
               for k, w in weights.items()) / total_w


# ---------------------------------------------------------------------------
# Evaluation
# ---------------------------------------------------------------------------

def _auc(y: np.ndarray, s: np.ndarray) -> dict:
    return {"roc_auc": float(roc_auc_score(y, s)),
            "pr_auc": float(average_precision_score(y, s))}


def _bootstrap_ci(flags: np.ndarray, rng, n_boot: int = 1000) -> list[float]:
    n = len(flags)
    means = [flags[rng.integers(0, n, n)].mean() for _ in range(n_boot)]
    return [float(np.percentile(means, 2.5)), float(np.percentile(means, 97.5))]


@dataclass
class Pipeline:
    transform: FeatureTransform
    suite: DetectorSuite
    calibrator: RankCalibrator
    threshold: float            # ensemble threshold at TARGET_FPR on val normal
    rf_threshold: float         # same FPR budget for the supervised baseline
    val_ensemble: np.ndarray

    def score_frame(self, df: pd.DataFrame) -> dict:
        X = self.transform.transform(df)
        raw = detector_scores(self.suite, X)
        cal = self.calibrator.transform(raw)
        return {"X": X, "raw": raw, "calibrated": cal,
                "ensemble": ensemble_score(cal, self.suite.weights),
                "random_forest": raw["random_forest"]}

    def score_matrix(self, X: np.ndarray) -> np.ndarray:
        raw = detector_scores(self.suite, X)
        cal = self.calibrator.transform(raw)
        return ensemble_score(cal, self.suite.weights)


def build_pipeline(data: dict[str, pd.DataFrame], seed: int = RNG_SEED) -> Pipeline:
    transform = FeatureTransform().fit(data["train_normal"])
    X_train = transform.transform(data["train_normal"])
    rf_frame = pd.concat([data["train_normal"], data["train_known"]],
                         ignore_index=True)
    suite = fit_detectors(X_train, transform.transform(rf_frame),
                          rf_frame["label"].to_numpy(), seed=seed)
    val_raw = detector_scores(suite, transform.transform(data["val_normal"]))
    calibrator = RankCalibrator().fit(val_raw)
    val_ens = ensemble_score(calibrator.transform(val_raw), suite.weights)
    # Thresholds are frozen HERE, from validation normal only - before any
    # known or zero-day test attack is scored.
    threshold = float(np.quantile(val_ens, 1 - TARGET_FPR))
    rf_threshold = float(np.quantile(val_raw["random_forest"], 1 - TARGET_FPR))
    return Pipeline(transform, suite, calibrator, threshold, rf_threshold, val_ens)


def evaluate(pipe: Pipeline, data: dict[str, pd.DataFrame]) -> tuple[dict, dict]:
    rng = np.random.default_rng(RNG_SEED)
    scored = {name: pipe.score_frame(data[name])
              for name in ["test_normal", "test_known", "test_zero_day"]}
    ens_n = scored["test_normal"]["ensemble"]
    rf_n = scored["test_normal"]["random_forest"]
    results: dict = {
        "operating_point": {
            "target_fpr": TARGET_FPR,
            "ensemble_threshold": pipe.threshold,
            "test_normal_fpr": float((ens_n >= pipe.threshold).mean()),
            "rf_test_normal_fpr": float((rf_n >= pipe.rf_threshold).mean()),
        },
        "families": {},
        "detectors": {},
    }
    for split, group in [("test_known", "known"), ("test_zero_day", "zero_day")]:
        df = data[split]
        ens, rf = scored[split]["ensemble"], scored[split]["random_forest"]
        y = np.r_[np.zeros(len(ens_n)), np.ones(len(ens))]
        results[group] = {
            "ensemble": {**_auc(y, np.r_[ens_n, ens]),
                         "detection_rate": float((ens >= pipe.threshold).mean())},
            "random_forest": {**_auc(y, np.r_[rf_n, rf]),
                              "detection_rate": float((rf >= pipe.rf_threshold).mean())},
        }
        for fam, idx in df.groupby("family").groups.items():
            pos = df.index.get_indexer(idx)
            flags = ens[pos] >= pipe.threshold
            results["families"][fam] = {
                "group": group, "n": int(len(pos)),
                "ensemble_detection": float(flags.mean()),
                "ensemble_ci95": _bootstrap_ci(flags, rng),
                "rf_detection": float((rf[pos] >= pipe.rf_threshold).mean()),
            }
    # Per-detector zero-day strength (each at its own 1% FPR threshold).
    val_cal = pipe.calibrator.transform(
        detector_scores(pipe.suite, pipe.transform.transform(data["val_normal"])))
    for name in pipe.suite.weights:
        thr = float(np.quantile(val_cal[name], 1 - TARGET_FPR))
        zd = scored["test_zero_day"]["calibrated"][name]
        kn = scored["test_known"]["calibrated"][name]
        results["detectors"][name] = {
            "weight": pipe.suite.weights[name],
            "known_detection": float((kn >= thr).mean()),
            "zero_day_detection": float((zd >= thr).mean()),
        }
    # Ablation: drop one detector, renormalise, re-derive threshold on val.
    results["ablation"] = {}
    for drop in pipe.suite.weights:
        w = {k: v for k, v in pipe.suite.weights.items() if k != drop}
        thr = float(np.quantile(ensemble_score(val_cal, w), 1 - TARGET_FPR))
        zd = ensemble_score(scored["test_zero_day"]["calibrated"], w)
        results["ablation"][f"without_{drop}"] = float((zd >= thr).mean())
    # Alert burden at realistic prevalence: precision is what the SOC feels.
    tpr = results["zero_day"]["ensemble"]["detection_rate"]
    fpr = results["operating_point"]["test_normal_fpr"]
    results["alert_burden"] = {}
    for prev in [0.001, 0.01, 0.05]:
        tp, fp = prev * tpr, (1 - prev) * fpr
        results["alert_burden"][str(prev)] = {
            "precision": float(tp / (tp + fp)) if tp + fp else 0.0,
            "alerts_per_100k_flows": float((tp + fp) * 100_000),
            "true_alerts_per_100k": float(tp * 100_000),
            "false_alerts_per_100k": float(fp * 100_000),
        }
    # Latency: score the full test-normal set, report per-flow cost.
    X = scored["test_normal"]["X"]
    t0 = time.perf_counter()
    pipe.score_matrix(X)
    elapsed = time.perf_counter() - t0
    results["latency"] = {"flows": int(len(X)), "seconds": float(elapsed),
                          "ms_per_flow": float(elapsed / len(X) * 1000),
                          "flows_per_second": float(len(X) / elapsed)}
    return results, scored


def robustness(pipe: Pipeline, data: dict[str, pd.DataFrame],
               scored: dict) -> dict:
    """Stress tests an examiner will ask about: noise, missing features,
    normal-traffic drift, and attacker mimicry (blending toward normal)."""
    rng = np.random.default_rng(RNG_SEED + 1)
    # Stratified random subsample (first-N would be only 2 of 4 families,
    # because families are concatenated in order - a silent bias).
    zd_idx = rng.choice(len(scored["test_zero_day"]["X"]), 2000, replace=False)
    n_idx = rng.choice(len(scored["test_normal"]["X"]), 2000, replace=False)
    X_zd = scored["test_zero_day"]["X"][zd_idx]
    X_n = scored["test_normal"]["X"][n_idx]
    out: dict = {"noise": {}, "feature_dropout": {}, "drift_fpr": {},
                 "mimicry": {}}
    for sigma in [0.1, 0.25, 0.5]:
        noisy = X_zd + rng.normal(0, sigma, X_zd.shape)
        out["noise"][str(sigma)] = float(
            (pipe.score_matrix(noisy) >= pipe.threshold).mean())
    for frac in [0.1, 0.25, 0.5]:
        dropped = X_zd.copy()
        mask = rng.random(dropped.shape) < frac
        dropped[mask] = 0.0  # impute with normal mean in scaled space
        out["feature_dropout"][str(frac)] = float(
            (pipe.score_matrix(dropped) >= pipe.threshold).mean())
    for shift in [0.1, 0.25, 0.5]:
        drifted = X_n + shift  # whole normal population drifts
        out["drift_fpr"][str(shift)] = float(
            (pipe.score_matrix(drifted) >= pipe.threshold).mean())
    centroid = np.zeros(X_zd.shape[1])  # normal centroid in scaled space
    for alpha in [0.0, 0.25, 0.5, 0.75]:
        blended = (1 - alpha) * X_zd + alpha * centroid
        out["mimicry"][str(alpha)] = float(
            (pipe.score_matrix(blended) >= pipe.threshold).mean())
    # Population Stability Index per feature: train normal vs drifted normal.
    X_train = pipe.transform.transform(data["train_normal"])
    psi = {}
    for j, name in enumerate(FEATURES):
        edges = np.quantile(X_train[:, j], np.linspace(0, 1, 11))
        edges[0], edges[-1] = -np.inf, np.inf
        expected = np.histogram(X_train[:, j], edges)[0] / len(X_train)
        actual = np.histogram(X_n[:, j] + 0.25, edges)[0] / len(X_n)
        expected, actual = np.clip(expected, 1e-4, None), np.clip(actual, 1e-4, None)
        psi[name] = float(np.sum((actual - expected) * np.log(actual / expected)))
    out["psi_drift_0.25_top"] = dict(
        sorted(psi.items(), key=lambda kv: -kv[1])[:5])
    return out


def explain_alerts(pipe: Pipeline, data: dict[str, pd.DataFrame],
                   scored: dict, k: int = 3) -> list[dict]:
    """Human-readable alert cards: which features deviated, which detectors
    voted. This is the SOC-analyst view, not just a score."""
    normal = data["train_normal"][FEATURES]
    median, mad = normal.median(), (normal - normal.median()).abs().median()
    zd = data["test_zero_day"].reset_index(drop=True)
    ens = scored["test_zero_day"]["ensemble"]
    cal = scored["test_zero_day"]["calibrated"]
    order = np.argsort(-ens)
    cards = []
    for i in list(order[:k]) + [int(np.argmin(ens))]:  # top alerts + worst miss
        row = zd.iloc[i]
        z = ((row[FEATURES] - median) / (1.4826 * mad.replace(0, np.nan))).abs()
        top = z.sort_values(ascending=False).head(4)
        cards.append({
            "family": row["family"],
            "ensemble_score": float(ens[i]),
            "alert": bool(ens[i] >= pipe.threshold),
            "detector_percentiles": {d: float(cal[d][i]) for d in pipe.suite.weights},
            "top_deviating_features": [
                {"feature": f, "value": float(row[f]),
                 "normal_median": float(median[f]),
                 "robust_z": float(top[f])} for f in top.index],
        })
    return cards


def supervised_importance(pipe: Pipeline, data: dict[str, pd.DataFrame]) -> dict:
    X = pipe.transform.transform(data["test_known"].head(2000))
    y = data["test_known"].head(2000)["label"].to_numpy()
    # RF was trained normal+known; importance measured on known vs normal mix.
    Xn = pipe.transform.transform(data["test_normal"].head(2000))
    Xall = np.vstack([Xn, X]); yall = np.r_[np.zeros(len(Xn)), y]
    imp = permutation_importance(pipe.suite.random_forest, Xall, yall,
                                 n_repeats=2, random_state=RNG_SEED, n_jobs=-1)
    order = np.argsort(-imp.importances_mean)
    return {FEATURES[j]: float(imp.importances_mean[j]) for j in order[:8]}


# ---------------------------------------------------------------------------
# Plots + main
# ---------------------------------------------------------------------------

def make_plots(pipe: Pipeline, data: dict, scored: dict, results: dict,
               outdir: Path) -> list[str]:
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt

    outdir.mkdir(parents=True, exist_ok=True)
    plt.rcParams.update({"figure.facecolor": "#0b1220", "axes.facecolor": "#0b1220",
                         "text.color": "#e8eef7", "axes.labelcolor": "#e8eef7",
                         "xtick.color": "#9fb3c8", "ytick.color": "#9fb3c8",
                         "axes.edgecolor": "#334155", "font.size": 10})
    gold, teal, red, grey = "#e8b34b", "#2dd4bf", "#f87171", "#94a3b8"
    saved = []

    def save(fig, name):
        fig.tight_layout(); fig.savefig(outdir / name, dpi=160)
        plt.close(fig); saved.append(name)

    # 1. ROC: ensemble vs supervised, known vs zero-day
    fig, ax = plt.subplots(figsize=(7, 5))
    ens_n, rf_n = scored["test_normal"]["ensemble"], scored["test_normal"]["random_forest"]
    for split, label, colour, style in [
            ("test_known", "Ensemble - known attacks", gold, "-"),
            ("test_zero_day", "Ensemble - ZERO-DAY (held out)", teal, "-"),
            ("test_known", "Random Forest - known", grey, "--"),
            ("test_zero_day", "Random Forest - ZERO-DAY", red, "--")]:
        s = scored[split]["ensemble" if "Ensemble" in label else "random_forest"]
        base = ens_n if "Ensemble" in label else rf_n
        fpr, tpr, _ = roc_curve(np.r_[np.zeros(len(base)), np.ones(len(s))],
                                np.r_[base, s])
        ax.plot(fpr, tpr, colour, ls=style, lw=2, label=label)
    ax.plot([0, 1], [0, 1], color="#475569", lw=1)
    ax.axvline(TARGET_FPR, color=gold, lw=1, ls=":")
    ax.set(xlabel="False positive rate", ylabel="Detection rate",
           title="ROC - the zero-day gap (dotted line = 1% FPR operating point)",
           xlim=(0, 0.2), ylim=(0, 1.02))
    ax.legend(frameon=False, fontsize=8); save(fig, "roc.png")

    # 2. Per-family detection with bootstrap CI
    fams = list(results["families"].items())
    fig, ax = plt.subplots(figsize=(9, 4.6))
    x = np.arange(len(fams))
    ens_v = [v["ensemble_detection"] * 100 for _, v in fams]
    rf_v = [v["rf_detection"] * 100 for _, v in fams]
    err = [[(v["ensemble_detection"] - v["ensemble_ci95"][0]) * 100 for _, v in fams],
           [(v["ci95_hi"] if "ci95_hi" in v else v["ensemble_ci95"][1] - v["ensemble_detection"]) * 100
            for _, v in fams]]
    colours = [gold if v["group"] == "known" else teal for _, v in fams]
    ax.bar(x - 0.2, ens_v, 0.4, color=colours, label="Anomaly ensemble")
    ax.errorbar(x - 0.2, ens_v, yerr=err, fmt="none", ecolor="#e8eef7", capsize=3, lw=1)
    ax.bar(x + 0.2, rf_v, 0.4, color="#475569", label="Supervised Random Forest")
    ax.set_xticks(x, [f"{k}\n({'known' if v['group']=='known' else 'ZERO-DAY'})"
                      for k, v in fams], fontsize=8)
    ax.set(ylabel="Detection rate % @ 1% FPR", ylim=(0, 108),
           title="Per-family detection (whiskers = 95% bootstrap CI)")
    ax.legend(frameon=False); save(fig, "per_family.png")

    # 3. Score distributions
    fig, ax = plt.subplots(figsize=(8, 4.4))
    for split, label, colour in [("test_normal", "Normal", grey),
                                 ("test_known", "Known attacks", gold),
                                 ("test_zero_day", "Zero-day attacks", teal)]:
        ax.hist(scored[split]["ensemble"], bins=50, alpha=0.55,
                label=label, color=colour, density=True)
    ax.axvline(pipe.threshold, color=red, lw=2,
               label=f"Alert threshold ({pipe.threshold:.3f})")
    ax.set(xlabel="Ensemble tail score (-log10(1-p), higher = more anomalous)", ylabel="Density",
           title="Score separation at the frozen threshold")
    ax.legend(frameon=False); save(fig, "scores.png")

    # 4. Robustness curves
    rob = results["robustness"]
    fig, axes = plt.subplots(1, 3, figsize=(11, 3.8), sharey=True)
    for ax, key, title in zip(axes, ["noise", "feature_dropout", "mimicry"],
                              ["Gaussian noise sigma", "Features dropped",
                               "Mimicry blend toward normal"]):
        xs = [float(k) for k in rob[key]]; ys = [v * 100 for v in rob[key].values()]
        ax.plot(xs, ys, "o-", color=teal, lw=2)
        ax.set(title=title, xlabel="Severity", ylim=(0, 105))
    axes[0].set_ylabel("Zero-day detection %")
    fig.suptitle("Robustness stress tests", color="#e8eef7")
    save(fig, "robustness.png")

    # 5. PCA map of traffic groups
    rng = np.random.default_rng(RNG_SEED)
    fig, ax = plt.subplots(figsize=(7, 5))
    for split, label, colour in [("test_normal", "Normal", grey),
                                 ("test_known", "Known attacks", gold),
                                 ("test_zero_day", "Zero-day (held out)", teal)]:
        X = scored[split]["X"]
        idx = rng.choice(len(X), size=min(1500, len(X)), replace=False)
        pts = pipe.suite.pca.transform(X[idx])[:, :2]
        ax.scatter(pts[:, 0], pts[:, 1], s=4, alpha=0.45, label=label, color=colour)
    ax.set(xlabel="PC1", ylabel="PC2",
           title="Traffic map (PCA fitted on normal only)")
    ax.legend(frameon=False, markerscale=3); save(fig, "pca_map.png")
    return saved


def run_all(outdir: Path | None = None) -> dict:
    data = make_dataset()
    pipe = build_pipeline(data)
    results, scored = evaluate(pipe, data)
    results["robustness"] = robustness(pipe, data, scored)
    results["alert_cards"] = explain_alerts(pipe, data, scored)
    results["rf_permutation_importance"] = supervised_importance(pipe, data)
    results["dataset"] = {k: int(len(v)) for k, v in data.items()}
    results["honesty"] = {
        "data": "Synthetic telemetry generated in engine.py; not real traffic.",
        "zero_day_protocol": "4 families held out of train/val/threshold tuning.",
        "warning": "Perfect or near-perfect scores on synthetic data are not "
                   "evidence of real-world performance.",
    }
    if outdir is not None:
        outdir.mkdir(parents=True, exist_ok=True)
        results["plots"] = make_plots(pipe, data, scored, results, outdir / "plots")
        (outdir / "results.json").write_text(json.dumps(results, indent=2))
    return results


def print_summary(results: dict) -> None:
    op, kn, zd = results["operating_point"], results["known"], results["zero_day"]
    print("=" * 72)
    print("ZERO-DAY ANOMALY ENGINE - SUMMARY (synthetic telemetry)")
    print("=" * 72)
    print(f"Operating point: target FPR {op['target_fpr']:.0%}, "
          f"test normal FPR {op['test_normal_fpr']:.2%}")
    print(f"Known attacks : ensemble det {kn['ensemble']['detection_rate']:.1%} "
          f"(ROC-AUC {kn['ensemble']['roc_auc']:.3f}) | RF det "
          f"{kn['random_forest']['detection_rate']:.1%} "
          f"(ROC-AUC {kn['random_forest']['roc_auc']:.3f})")
    print(f"ZERO-DAY      : ensemble det {zd['ensemble']['detection_rate']:.1%} "
          f"(ROC-AUC {zd['ensemble']['roc_auc']:.3f}) | RF det "
          f"{zd['random_forest']['detection_rate']:.1%} "
          f"(ROC-AUC {zd['random_forest']['roc_auc']:.3f})")
    for fam, v in results["families"].items():
        print(f"  {fam:<18} {v['group']:<8} ensemble {v['ensemble_detection']:.1%} "
              f"CI[{v['ensemble_ci95'][0]:.1%},{v['ensemble_ci95'][1]:.1%}] "
              f"RF {v['rf_detection']:.1%}")
    print(f"Latency: {results['latency']['ms_per_flow']:.3f} ms/flow, "
          f"{results['latency']['flows_per_second']:,.0f} flows/s")
    print("Honesty: synthetic data - not real-world proof.")


if __name__ == "__main__":
    here = Path(__file__).resolve().parent
    print_summary(run_all(here))


# ---------------------------------------------------------------------------
# Model persistence (production serving)
# ---------------------------------------------------------------------------

def save_bundle(pipe: Pipeline, data: dict, path: str | Path) -> Path:
    """Persist pipeline + explanation reference stats + provenance.

    WARNING: pickle files must only be loaded from trusted sources.
    The bundle records that training data was synthetic so a deployed
    model can never silently claim real-traffic provenance.
    """
    import pickle
    normal = data["train_normal"][FEATURES]
    bundle = {
        "pipeline": pipe,
        "normal_median": normal.median(),
        "normal_mad": (normal - normal.median()).abs().median(),
        "features": FEATURES,
        "provenance": {
            "training_data": "synthetic telemetry (engine.make_dataset)",
            "zero_day_families_held_out": ZERO_DAY_FAMILIES,
            "target_fpr": TARGET_FPR,
            "seed": RNG_SEED,
        },
    }
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "wb") as fh:
        pickle.dump(bundle, fh)
    return path


def load_bundle(path: str | Path) -> dict:
    import pickle
    with open(path, "rb") as fh:  # trusted local artefact only
        return pickle.load(fh)


def score_one(bundle: dict, flow: dict) -> dict:
    """Score a single flow dict -> alert decision + explanation."""
    pipe: Pipeline = bundle["pipeline"]
    df = pd.DataFrame([{f: float(flow[f]) for f in FEATURES}])
    scored = pipe.score_frame(df)
    score = float(scored["ensemble"][0])
    median, mad = bundle["normal_median"], bundle["normal_mad"]
    z = ((df[FEATURES].iloc[0] - median) /
         (1.4826 * mad.replace(0, np.nan))).abs().sort_values(ascending=False)
    return {
        "anomaly_score": score,
        "threshold": pipe.threshold,
        "alert": bool(score >= pipe.threshold),
        "severity": ("critical" if score >= pipe.threshold * 1.5 else
                     "high" if score >= pipe.threshold else
                     "medium" if score >= pipe.threshold * 0.75 else "low"),
        "detector_percentiles": {k: float(scored["calibrated"][k][0])
                                 for k in pipe.suite.weights},
        "top_deviating_features": [
            {"feature": f, "value": float(df[f].iloc[0]),
             "normal_median": float(median[f]), "robust_z": float(z[f])}
            for f in z.head(4).index],
        "provenance": bundle["provenance"],
    }
