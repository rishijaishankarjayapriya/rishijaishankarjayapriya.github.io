# NeuroGenesis API contract (v1)

Base: `http://<host>:8000`. All responses JSON. Every response carries
`X-Request-Id`. Errors: `{"error": "message", "request_id": "..."}`.

## GET /health
`{"status":"ok","model_version":"1.0.0","model_loaded":true,
  "store":{"predictions":N,"training_runs":M}}`

## GET /api/v1/model
Model card: name, student, version, 8 features with ranges, champion genome,
agent weights, and the synthetic-data limits statement.

## GET /api/v1/metrics
Training report: seed, samples, split sizes, champion genome + validation
fitness, evolution history (per-generation best/mean fitness), held-out test
metrics (accuracy/precision/recall/F1/confusion) for logistic regression,
MLP baseline, evolved MLP and the agent-debate ensemble.

## POST /api/v1/predict
Request:
```json
{"features":{"age_band":0.5,"stress":1.2,"sleep_deficit":1.0,"activity":-0.8,
 "diet_score":-0.4,"history":0.9,"screen_time":0.6,"support":-0.5}}
```
All 8 features required, numbers in [-5, 5]; otherwise `400`.
Response:
```json
{"probability":0.83,"label":"elevated_risk","confidence":0.66,
 "agents":[{"agent":"Architect (logistic)","probability":0.71,"weight":0.2}, ...],
 "top_factors":[{"feature":"stress","label":"Stress","contribution":0.42}, ...],
 "model_version":"1.0.0","disclaimer":"Synthetic-data demo model. ..."}
```
Rate limited per IP (`RATE_LIMIT_PER_MINUTE`, default 120) → `429`.
Protected by `X-API-Key` only when `REQUIRE_AUTH=1`.

## POST /api/v1/train  (X-API-Key required when configured)
Body: `{"generations":14}` (1–30) or `{"fast":true}`.
Retrains the full pipeline, atomically swaps the model artifact, logs the run,
returns `{"status":"trained","report":{...}}`. `401` without a valid key.

## GET /api/v1/predictions  (X-API-Key required when configured)
Last 20 logged predictions (audit trail): id, timestamp, features,
probability, label.
