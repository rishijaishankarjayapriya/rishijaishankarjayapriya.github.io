# Zero-Day Anomaly Detection Engine — deployment

Production topology:

```
Streamlit frontend (streamlit_app.py, :8501)
        │  optional: ZD_API_URL=http://localhost:8000 → POST /score
        ▼
FastAPI backend (app.py, :8000)  /health /score /score/batch
                                  /metrics /model/info /docs
        ▼
engine.py anomaly ensemble + model.pkl (trained by train.py)
```

> ⚠️ The bundled model is trained on **synthetic telemetry**.
> Every API response carries provenance saying so. Retrain and
> validate on real labelled flows before operational use.

## Local run

```bash
python3 -m venv .venv && . .venv/bin/activate
pip install -r requirements.txt
python train.py                 # model.pkl + results.json + plots (~1-2 min)
python build_dashboard.py       # static dashboard.html snapshot
uvicorn app:app --port 8000     # backend + dashboard at /
streamlit run streamlit_app.py --server.port 8501   # frontend
```

Frontend → backend mode:

```bash
ZD_API_URL=http://localhost:8000 ZD_API_KEY=<key> \
  streamlit run streamlit_app.py --server.port 8501
```

## Configuration (environment)

| Variable | Default | Meaning |
|---|---|---|
| `ZD_MODEL_PATH` | `./model.pkl` | model bundle path |
| `ZD_API_KEY` | empty (open) | if set, `X-API-Key` required on scoring/metrics endpoints |
| `ZD_TRAIN_SCALE` | `1.0` | dataset scale if training on first boot |
| `ZD_API_URL` | empty | Streamlit: score via FastAPI instead of in-process |
| `PORT` | `8000` | API port when run as `python app.py` |

Set `ZD_API_KEY` before exposing the API beyond localhost.
`model.pkl` is a pickle artefact — only load bundles you trained.

## Docker

```bash
docker compose up --build        # API on :8000, healthcheck included
ZD_API_KEY=change-me docker compose up --build
```

The image bakes in `model.pkl`, `results.json`, `dashboard.html` and
plots. Streamlit runs outside the API image (same requirements):

```bash
streamlit run streamlit_app.py --server.port 8501 --server.headless true
```

## Tests

```bash
pip install pytest httpx
pytest -q        # 11 tests: protocol, engine, API, Streamlit smoke
```

## Retraining on real data (the honest next step)

Replace `engine.make_dataset()` with a loader for CICIDS2017 /
UNSW-NB15 / site NetFlow that returns the same split contract —
crucially keeping some attack families **only** in `test_zero_day` —
then `python train.py`. The protocol tests will fail loudly if a
held-out family leaks into training.
