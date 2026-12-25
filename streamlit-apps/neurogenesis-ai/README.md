# NeuroGenesis AI — Production Project

**Student:** Pavish Kumar · **Type:** Final-year AI/ML project, production-structured

A self-evolving multi-agent ML system: a genetic algorithm evolves an MLP's
hyperparameters and feature mask, then four specialist agents (Architect,
Explorer, Critic, Champion) debate each prediction with a weighted vote.
Backend API + dashboard + auth-ready security + tests + Docker deployment.
Only dependency: **NumPy** (everything else is Python stdlib).

## Honest limits (read first)

- Trained on **documented synthetic data** (2,400 samples, nonlinear generative
  rule + 4% label noise, seed 42, 60/20/20 split). Scores demonstrate the
  evolution + debate loop; they do **not** prove real-world performance.
- This is **not a medical device** and must not be used for real risk decisions.
- Honest finding: the evolved champion alone does not beat the MLP baseline on
  held-out test; the **agent-debate ensemble** is where the gain comes from.
  This is shown openly in the dashboard and `/api/v1/metrics`.

## Quick start (local)

```bash
pip install -r requirements.txt
python3 scripts/train.py            # full pipeline incl. evolution (~1-3 min)
python3 -m app.server               # http://127.0.0.1:8000  (dashboard + API)
python3 -m unittest discover -s tests -v
```

Fast path (known champion genome, seconds): `python3 scripts/train.py --fast`.
If no model artifact exists, the server trains a fast bundle on boot.

## API

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/` | – | Dashboard |
| GET | `/health` | – | Liveness, model status, store counts |
| GET | `/api/v1/model` | – | Model card: features, genome, agents, limits |
| GET | `/api/v1/metrics` | – | Held-out test metrics + evolution history |
| POST | `/api/v1/predict` | optional* | `{"features": {8 numbers in [-5,5]}}` → probability, label, per-agent votes, top factors |
| POST | `/api/v1/train` | X-API-Key | Retrain (`{"generations":14}` or `{"fast":true}`), atomic model swap |
| GET | `/api/v1/predictions` | X-API-Key | Recent prediction audit log |

\* Set `REQUIRE_AUTH=1` to protect predict too. Errors are JSON
`{"error": ..., "request_id": ...}` with proper status codes (400/401/404/429/500).
Full contract: [docs/API.md](docs/API.md) · Design: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

```bash
curl -s localhost:8000/api/v1/predict -H 'Content-Type: application/json' -d \
 '{"features":{"age_band":0.5,"stress":1.2,"sleep_deficit":1.0,"activity":-0.8,
   "diet_score":-0.4,"history":0.9,"screen_time":0.6,"support":-0.5}}'
```

## Configuration (environment only — no secrets in code)

See `.env.example`: `HOST`, `PORT`, `NEUROGENESIS_API_KEY`, `REQUIRE_AUTH`,
`RATE_LIMIT_PER_MINUTE`, `CORS_ORIGIN`, `MODEL_PATH`, `DB_PATH`.

**Auth-ready:** when `NEUROGENESIS_API_KEY` is set, admin endpoints require
header `X-API-Key: <key>` (constant-time comparison). Per-IP rate limiting is
built in. Production upgrade path: OIDC/JWT via your IdP or reverse proxy,
keep the API key for service-to-service calls, rotate via environment.

## Deployment

### Docker (recommended)
```bash
NEUROGENESIS_API_KEY=$(openssl rand -hex 24) docker compose up --build
# dashboard + API on http://localhost:8000, healthcheck included,
# data + model persisted in named volumes
```

### Any PaaS (Render / Railway / Fly.io style)
Build: `pip install -r requirements.txt && python3 scripts/train.py --fast`
Start: `python3 -m app.server` · set `PORT` (platform-provided),
`NEUROGENESIS_API_KEY`, and a persistent volume for `data/` + `models/` if available.

### VPS + systemd (sketch)
Run under a dedicated user behind Nginx/Caddy (TLS termination), unit
`ExecStart=/usr/bin/python3 -m app.server`, `EnvironmentFile=/etc/neurogenesis.env`,
`Restart=on-failure`. Restrict `CORS_ORIGIN` to your domain in production.

## Project structure

```
app/        ml.py (pipeline) · server.py (API) · auth.py · store.py (SQLite) · config.py
frontend/   index.html dashboard (sliders → live debate, metrics, evolution chart)
scripts/    train.py CLI
tests/      unit + API tests (unittest, no extra deps)
docs/       API.md · ARCHITECTURE.md
models/     model.json artifact (atomic writes)   data/  SQLite audit log
Dockerfile · docker-compose.yml · Makefile · .env.example
```

## Production checklist before public launch

- [ ] Set a long random `NEUROGENESIS_API_KEY`; consider `REQUIRE_AUTH=1`
- [ ] TLS via reverse proxy; restrict `CORS_ORIGIN`
- [ ] Persistent volume + backups for `data/` and `models/`
- [ ] Replace synthetic data with a real, consented, documented dataset and
      re-validate before ANY real-world claim
- [ ] Centralised logging/monitoring; alert on `/health`

## Streamlit production app

`streamlit_app.py` is the Streamlit front-end over the same ML bundle
(sidebar profile sliders → agent-debate result, held-out metrics,
evolution chart, API-key-gated retrain).

```bash
pip install -r requirements.txt      # numpy + streamlit
streamlit run streamlit_app.py       # http://localhost:8501
```

- **Streamlit Community Cloud:** point the app at this repo/folder,
  main file `streamlit_app.py`; add `NEUROGENESIS_API_KEY` under
  App settings → Secrets (see `.streamlit/secrets.toml.example`).
  Theme/server config lives in `.streamlit/config.toml`.
- **Docker:** `docker compose --profile streamlit up --build`
  serves Streamlit on `:8501` alongside the API on `:8000`.
- The model artifact `models/model.json` is loaded if present;
  otherwise a fast bundle is trained on first boot and cached
  (`st.cache_resource`). Retrain swaps the artifact atomically.
