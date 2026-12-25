# NeuroGenesis architecture

```
Browser dashboard (frontend/index.html, vanilla JS, no build step)
        |  fetch JSON
        v
ThreadingHTTPServer (app/server.py)
  routing · validation · JSON errors · request IDs · security headers
        |
        +-- auth.py    X-API-Key (constant-time) + per-IP rate limiter
        +-- ml.py      data gen -> split -> logistic/MLP baselines
        |              -> genetic evolution -> 4-agent debate ensemble
        |              -> ModelBundle predict / save / load (JSON artifact)
        +-- store.py   SQLite: prediction audit log + training runs
        +-- config.py  environment-only configuration
```

## Design decisions

- **NumPy-only ML, stdlib server.** Trains and serves anywhere Python runs;
  no framework lock-in, trivial Docker image, zero-cost hosting friendly.
  Swap `server.py` for FastAPI later without touching `ml.py` — the bundle
  API (`predict`, `save`, `load`, `report`) is the stable contract.
- **Atomic model artifact.** `save()` writes `model.json.tmp` then
  `os.replace()` — a retrain can never serve a half-written model.
- **Two-way validation fitness.** Evolution fitness averages F1 in both
  train→val and val→train directions minus a complexity penalty, so the
  champion cannot overfit a single split.
- **Honesty by construction.** The synthetic-data disclaimer ships in the
  API response, model card, dashboard footer and training report. The
  champion-vs-baseline result is reported, not hidden.
- **Auth-ready, not auth-faked.** No default credentials, no fake login.
  API key via environment, constant-time compare, rate limiting, input
  validation with hard ranges, payload size cap, no stack-trace leakage.

## Scaling path

Stateless API (model in memory) → run N replicas behind a load balancer;
move SQLite → Postgres; move artifact → object storage with versioning;
add OIDC/JWT at the proxy; add drift monitoring on logged predictions
before any real-data deployment.
