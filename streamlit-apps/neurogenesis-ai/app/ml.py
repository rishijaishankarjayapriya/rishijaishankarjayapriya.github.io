"""NeuroGenesis ML pipeline — real training, honest limits.

Synthetic tabular risk data (documented nonlinear generative rule + 4% label
noise). Models are trained from scratch with NumPy: logistic regression,
MLPs, a genetic algorithm over MLP hyperparameters/feature masks, and a
weighted 4-agent debate ensemble.

IMPORTANT: synthetic-data scores demonstrate the evolution+debate loop.
They do NOT prove real-world or medical performance.
"""
from __future__ import annotations

import json
import os
import time
from dataclasses import dataclass, field

import numpy as np

SEED = 42
FEATURES = ["age_band", "stress", "sleep_deficit", "activity", "diet_score",
            "history", "screen_time", "support"]
FEATURE_LABELS = {
    "age_band": "Age band", "stress": "Stress", "sleep_deficit": "Sleep deficit",
    "activity": "Activity", "diet_score": "Diet score", "history": "History",
    "screen_time": "Screen time", "support": "Support",
}
MODEL_VERSION = "1.0.0"


def make_data(n: int = 2400, seed: int = SEED):
    rng = np.random.default_rng(seed)
    X = rng.normal(0, 1, (n, len(FEATURES)))
    X[:, 2] += 0.55 * X[:, 1]
    X[:, 3] -= 0.40 * X[:, 1]
    X[:, 7] -= 0.30 * X[:, 1]
    logit = (0.55 * X[:, 1] + 0.5 * X[:, 2] - 0.45 * X[:, 3] - 0.35 * X[:, 4]
             + 0.55 * X[:, 5] + 0.3 * X[:, 6] - 0.4 * X[:, 7]
             + 1.15 * X[:, 1] * X[:, 2] - 0.95 * X[:, 3] * X[:, 7]
             + 0.85 * np.maximum(X[:, 5] - 0.4, 0) ** 2
             + 0.70 * np.sin(1.6 * X[:, 6]) - 0.55)
    p = 1 / (1 + np.exp(-logit))
    y = (rng.random(n) < p).astype(int)
    flip = rng.random(n) < 0.04
    return X, np.where(flip, 1 - y, y)


def split(X, y, seed: int = SEED):
    rng = np.random.default_rng(seed)
    idx = rng.permutation(len(y)); n = len(y)
    tr, va, te = idx[:int(.6 * n)], idx[int(.6 * n):int(.8 * n)], idx[int(.8 * n):]
    mu, sd = X[tr].mean(0), X[tr].std(0) + 1e-9
    norm = lambda A: (A - mu) / sd  # noqa: E731
    return (norm(X[tr]), y[tr]), (norm(X[va]), y[va]), (norm(X[te]), y[te]), mu, sd


def metrics(y, pred) -> dict:
    tp = int(((pred == 1) & (y == 1)).sum()); tn = int(((pred == 0) & (y == 0)).sum())
    fp = int(((pred == 1) & (y == 0)).sum()); fn = int(((pred == 0) & (y == 1)).sum())
    acc = (tp + tn) / len(y)
    prec = tp / max(tp + fp, 1); rec = tp / max(tp + fn, 1)
    f1 = 2 * prec * rec / max(prec + rec, 1e-9)
    return {"accuracy": round(acc, 4), "precision": round(prec, 4),
            "recall": round(rec, 4), "f1": round(f1, 4),
            "confusion": [[tn, fp], [fn, tp]]}


def sigmoid(z):
    return 1 / (1 + np.exp(-np.clip(z, -30, 30)))


class Logistic:
    def fit(self, X, y, lr=0.1, epochs=300):
        rng = np.random.default_rng(SEED)
        self.w = rng.normal(0, .1, X.shape[1]); self.b = 0.0
        for _ in range(epochs):
            g = sigmoid(X @ self.w + self.b) - y
            self.w -= lr * (X.T @ g / len(y) + 0.001 * self.w)
            self.b -= lr * g.mean()
        return self

    def proba(self, X):
        return sigmoid(X @ self.w + self.b)

    def to_dict(self):
        return {"w": self.w.tolist(), "b": float(self.b)}

    @classmethod
    def from_dict(cls, d):
        m = cls(); m.w = np.array(d["w"]); m.b = float(d["b"]); return m


class MLP:
    """One hidden layer, tanh, Adam mini-batch training (from scratch)."""

    def __init__(self, hidden=16, lr=0.01, epochs=120, mask=None, seed=SEED):
        self.hidden, self.lr, self.epochs, self.seed = hidden, lr, epochs, seed
        self.mask = np.ones(8) if mask is None else np.asarray(mask, float)

    def fit(self, X, y):
        X = X * self.mask
        rng = np.random.default_rng(self.seed); d = X.shape[1]
        params = [rng.normal(0, np.sqrt(1 / d), (d, self.hidden)), np.zeros(self.hidden),
                  rng.normal(0, np.sqrt(1 / self.hidden), self.hidden), np.array(0.0)]
        m = [np.zeros_like(x) for x in params]; v = [np.zeros_like(x) for x in params]
        rng2 = np.random.default_rng(self.seed + 99); bs = 128; step = 0
        for _ in range(self.epochs):
            order = rng2.permutation(len(y))
            for i in range(0, len(y), bs):
                idx = order[i:i + bs]; Xb, yb = X[idx], y[idx]; step += 1
                W1, b1, W2, b2 = params
                h = np.tanh(Xb @ W1 + b1); g = (sigmoid(h @ W2 + b2) - yb) / len(yb)
                dh = np.outer(g, W2) * (1 - h ** 2)
                grads = [Xb.T @ dh + 0.0005 * W1, dh.sum(0), h.T @ g + 0.0005 * W2,
                         np.array(g.sum())]
                for j in range(4):
                    m[j] = 0.9 * m[j] + 0.1 * grads[j]
                    v[j] = 0.999 * v[j] + 0.001 * grads[j] ** 2
                    params[j] = params[j] - self.lr * (m[j] / (1 - 0.9 ** step)) / \
                        (np.sqrt(v[j] / (1 - 0.999 ** step)) + 1e-8)
        self.W1, self.b1, self.W2, self.b2 = params[0], params[1], params[2], float(params[3])
        return self

    def proba(self, X):
        return sigmoid(np.tanh((X * self.mask) @ self.W1 + self.b1) @ self.W2 + self.b2)

    def to_dict(self):
        return {"hidden": self.hidden, "mask": self.mask.tolist(),
                "W1": self.W1.tolist(), "b1": self.b1.tolist(),
                "W2": self.W2.tolist(), "b2": float(self.b2)}

    @classmethod
    def from_dict(cls, d):
        m = cls(hidden=d["hidden"], mask=d["mask"])
        m.W1 = np.array(d["W1"]); m.b1 = np.array(d["b1"])
        m.W2 = np.array(d["W2"]); m.b2 = float(d["b2"]); return m


def evolve(train, val, generations=14, pop_size=18, seed=SEED):
    (Xtr, ytr), (Xva, yva) = train, val
    rng = np.random.default_rng(seed)

    def random_genome():
        return {"hidden": int(rng.choice([6, 10, 16, 24, 32])),
                "lr": float(rng.choice([0.003, 0.006, 0.01, 0.02])),
                "mask": (rng.random(8) < 0.8).astype(int).tolist()}

    def fitness(g):
        if sum(g["mask"]) < 3:
            return -1.0
        m1 = MLP(g["hidden"], g["lr"], epochs=60, mask=g["mask"]).fit(Xtr, ytr)
        f1a = metrics(yva, (m1.proba(Xva) >= .5).astype(int))["f1"]
        m2 = MLP(g["hidden"], g["lr"], epochs=60, mask=g["mask"], seed=SEED + 5).fit(Xva, yva)
        f1b = metrics(ytr, (m2.proba(Xtr) >= .5).astype(int))["f1"]
        return 0.5 * (f1a + f1b) - 0.0006 * g["hidden"] - 0.001 * sum(g["mask"])

    pop = [random_genome() for _ in range(pop_size)]; history = []
    for gen in range(generations):
        scored = sorted(((fitness(g), g) for g in pop), key=lambda t: -t[0])
        history.append({"generation": gen + 1, "best_fitness": round(scored[0][0], 4),
                        "mean_fitness": round(float(np.mean([s for s, _ in scored])), 4)})
        elites = [g for _, g in scored[:4]]; children = list(elites)
        while len(children) < pop_size:
            a, b = elites[rng.integers(4)], elites[rng.integers(4)]
            child = {"hidden": a["hidden"] if rng.random() < .5 else b["hidden"],
                     "lr": a["lr"] if rng.random() < .5 else b["lr"],
                     "mask": [a["mask"][i] if rng.random() < .5 else b["mask"][i]
                              for i in range(8)]}
            if rng.random() < .25:
                child["mask"][rng.integers(8)] ^= 1
            if rng.random() < .15:
                child["hidden"] = int(rng.choice([6, 10, 16, 24, 32]))
            if rng.random() < .15:
                child["lr"] = float(rng.choice([0.003, 0.006, 0.01, 0.02]))
            children.append(child)
        pop = children
    best_fit, best = max(((fitness(g), g) for g in pop), key=lambda t: t[0])
    return best, round(best_fit, 4), history


@dataclass
class ModelBundle:
    logistic: Logistic
    agents: list  # [(name, model, weight)]
    mu: np.ndarray
    sd: np.ndarray
    report: dict = field(default_factory=dict)

    def predict(self, features: dict) -> dict:
        x = np.array([[float(features[f]) for f in FEATURES]])
        xn = (x - self.mu) / self.sd
        votes, total = [], 0.0
        for name, model, weight in self.agents:
            p = float(model.proba(xn)[0]); total += weight * p
            votes.append({"agent": name, "probability": round(p, 4), "weight": weight})
        contrib = sorted(
            ({"feature": f, "label": FEATURE_LABELS[f],
              "contribution": round(float(xn[0][i] * self.logistic.w[i]), 4)}
             for i, f in enumerate(FEATURES)),
            key=lambda d: -abs(d["contribution"]))[:3]
        return {"probability": round(total, 4),
                "label": "elevated_risk" if total >= 0.5 else "lower_risk",
                "confidence": round(abs(total - 0.5) * 2, 4),
                "agents": votes, "top_factors": contrib,
                "model_version": MODEL_VERSION,
                "disclaimer": "Synthetic-data demo model. Not a medical or "
                              "real-world risk assessment."}

    def save(self, path: str):
        os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
        payload = {"version": MODEL_VERSION, "features": FEATURES,
                   "mu": self.mu.tolist(), "sd": self.sd.tolist(),
                   "logistic": self.logistic.to_dict(),
                   "agents": [{"name": n, "weight": w,
                               "kind": "logistic" if isinstance(m, Logistic) else "mlp",
                               "model": m.to_dict()} for n, m, w in self.agents],
                   "report": self.report}
        tmp = path + ".tmp"
        with open(tmp, "w") as fh:
            json.dump(payload, fh)
        os.replace(tmp, path)  # atomic swap: never serve a half-written model

    @classmethod
    def load(cls, path: str) -> "ModelBundle":
        with open(path) as fh:
            d = json.load(fh)
        agents = [(a["name"],
                   Logistic.from_dict(a["model"]) if a["kind"] == "logistic"
                   else MLP.from_dict(a["model"]), a["weight"]) for a in d["agents"]]
        return cls(logistic=Logistic.from_dict(d["logistic"]), agents=agents,
                   mu=np.array(d["mu"]), sd=np.array(d["sd"]), report=d.get("report", {}))


def train_bundle(generations: int = 14, fast: bool = False) -> ModelBundle:
    """Full pipeline: data -> split -> baselines -> evolution -> debate ensemble."""
    started = time.time()
    X, y = make_data()
    train, val, test, mu, sd = split(X, y)
    (Xtr, ytr), (Xte, yte) = train, test
    epochs = 40 if fast else 120

    logistic = Logistic().fit(Xtr, ytr)
    results = {"logistic_regression": metrics(yte, (logistic.proba(Xte) >= .5).astype(int))}
    base = MLP(16, 0.01, epochs=epochs).fit(Xtr, ytr)
    results["mlp_baseline"] = metrics(yte, (base.proba(Xte) >= .5).astype(int))

    if fast:
        genome, champ_fit, history = {"hidden": 16, "lr": 0.01,
                                      "mask": [0, 1, 1, 1, 0, 1, 1, 1]}, None, []
    else:
        genome, champ_fit, history = evolve(train, val, generations=generations)
    champ = MLP(genome["hidden"], genome["lr"], epochs=60 if fast else 160,
                mask=genome["mask"]).fit(Xtr, ytr)
    results["evolved_mlp"] = metrics(yte, (champ.proba(Xte) >= .5).astype(int))

    agents = [("Architect (logistic)", logistic, 0.20),
              ("Explorer (MLP-24)", MLP(24, 0.01, epochs=epochs, seed=7).fit(Xtr, ytr), 0.25),
              ("Critic (MLP-8)", MLP(8, 0.01, epochs=epochs, seed=13).fit(Xtr, ytr), 0.20),
              ("Champion (evolved)", champ, 0.35)]
    vote = sum(w * m.proba(Xte) for _, m, w in agents)
    results["agent_debate_ensemble"] = metrics(yte, (vote >= .5).astype(int))

    report = {"seed": SEED, "samples": int(len(y)),
              "positive_rate": round(float(y.mean()), 4),
              "split": {"train": int(len(ytr)), "val": int(len(val[1])),
                        "test": int(len(yte))},
              "champion_genome": genome, "champion_val_fitness": champ_fit,
              "evolution_history": history, "test_results": results,
              "training_seconds": round(time.time() - started, 2),
              "trained_at_unix": int(time.time()),
              "note": "Synthetic data only - scores demonstrate the loop, "
                      "not real-world performance."}
    return ModelBundle(logistic=logistic, agents=agents, mu=mu, sd=sd, report=report)
