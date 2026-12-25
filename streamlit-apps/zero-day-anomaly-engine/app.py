"""
Production API for the Zero-Day Anomaly Detection Engine.

Run:  uvicorn app:app --host 0.0.0.0 --port 8000
Docs: http://localhost:8000/docs   Dashboard: http://localhost:8000/

Honesty contract: the bundled model is trained on SYNTHETIC telemetry.
Every response carries provenance saying so. Do not point this at real
traffic and claim protection until it is retrained and validated on
real labelled flows (CICIDS2017 / UNSW-NB15 / site captures).
"""
from __future__ import annotations

import logging
import os
import time
from pathlib import Path

import pandas as pd
from fastapi import Depends, FastAPI, Header, HTTPException, Request
from fastapi.responses import FileResponse, JSONResponse
from pydantic import BaseModel, Field, field_validator

import engine

logging.basicConfig(level=logging.INFO,
                    format="%(asctime)s %(levelname)s %(name)s %(message)s")
log = logging.getLogger("zero-day-api")

HERE = Path(__file__).resolve().parent
MODEL_PATH = Path(os.getenv("ZD_MODEL_PATH", HERE / "model.pkl"))
API_KEY = os.getenv("ZD_API_KEY", "")  # empty = open (local demo only)
TRAIN_SCALE = float(os.getenv("ZD_TRAIN_SCALE", "1.0"))

app = FastAPI(
    title="Zero-Day Anomaly Detection Engine",
    version="2.0.0",
    description="Anomaly-ensemble intrusion detection with a strict "
                "held-out zero-day protocol. Synthetic-data model - "
                "see provenance in every response.",
)

_bundle: dict | None = None
_started = time.time()
_counters = {"scored": 0, "alerts": 0}


def get_bundle() -> dict:
    """Load model.pkl, or train + save one on first boot."""
    global _bundle
    if _bundle is None:
        if MODEL_PATH.exists():
            log.info("loading model bundle from %s", MODEL_PATH)
            _bundle = engine.load_bundle(MODEL_PATH)
        else:
            log.info("no model found - training (scale=%.2f)", TRAIN_SCALE)
            data = engine.make_dataset(scale=TRAIN_SCALE)
            pipe = engine.build_pipeline(data)
            engine.save_bundle(pipe, data, MODEL_PATH)
            _bundle = engine.load_bundle(MODEL_PATH)
    return _bundle


def require_key(x_api_key: str = Header(default="")) -> None:
    if API_KEY and x_api_key != API_KEY:
        raise HTTPException(status_code=401, detail="invalid or missing X-API-Key")


class Flow(BaseModel):
    """One network flow's statistics. All values must be finite, >= 0
    except ratios/entropy/burstiness which are bounded."""
    duration_s: float = Field(ge=0)
    fwd_packets: float = Field(ge=0)
    bwd_packets: float = Field(ge=0)
    fwd_bytes: float = Field(ge=0)
    bwd_bytes: float = Field(ge=0)
    pkt_len_mean: float = Field(ge=0)
    pkt_len_std: float = Field(ge=0)
    iat_mean_ms: float = Field(ge=0)
    iat_std_ms: float = Field(ge=0)
    syn_ratio: float = Field(ge=0, le=1)
    ack_ratio: float = Field(ge=0, le=1)
    rst_ratio: float = Field(ge=0, le=1)
    unique_dst_ports: float = Field(ge=0)
    payload_entropy: float = Field(ge=0, le=8)
    dns_query_len: float = Field(ge=0)
    burstiness: float = Field(ge=0, le=1)
    bytes_per_packet: float = Field(ge=0)
    packets_per_sec: float = Field(ge=0)

    @field_validator("*", mode="after")
    @classmethod
    def _finite(cls, v: float) -> float:
        if v != v or v in (float("inf"), float("-inf")):
            raise ValueError("value must be finite")
        return v


class BatchRequest(BaseModel):
    flows: list[Flow] = Field(min_length=1, max_length=1000)


@app.middleware("http")
async def log_requests(request: Request, call_next):
    t0 = time.perf_counter()
    response = await call_next(request)
    log.info("%s %s -> %s (%.1f ms)", request.method, request.url.path,
             response.status_code, (time.perf_counter() - t0) * 1000)
    return response


@app.get("/health")
def health():
    return {"status": "ok", "model_loaded": _bundle is not None,
            "uptime_s": round(time.time() - _started, 1),
            "training_data": "synthetic telemetry - not real traffic"}


@app.get("/model/info", dependencies=[Depends(require_key)])
def model_info():
    bundle = get_bundle()
    pipe = bundle["pipeline"]
    return {"features": bundle["features"], "threshold": pipe.threshold,
            "target_fpr": engine.TARGET_FPR,
            "detector_weights": pipe.suite.weights,
            "provenance": bundle["provenance"]}


@app.post("/score", dependencies=[Depends(require_key)])
def score(flow: Flow):
    result = engine.score_one(get_bundle(), flow.model_dump())
    _counters["scored"] += 1
    _counters["alerts"] += int(result["alert"])
    return result


@app.post("/score/batch", dependencies=[Depends(require_key)])
def score_batch(batch: BatchRequest):
    bundle = get_bundle()
    pipe = bundle["pipeline"]
    df = pd.DataFrame([f.model_dump() for f in batch.flows])
    scores = pipe.score_frame(df)["ensemble"]
    results = [{"anomaly_score": float(s), "threshold": pipe.threshold,
                "alert": bool(s >= pipe.threshold)} for s in scores]
    _counters["scored"] += len(results)
    _counters["alerts"] += sum(r["alert"] for r in results)
    return {"count": len(results),
            "alerts": sum(r["alert"] for r in results), "results": results}


@app.get("/metrics", dependencies=[Depends(require_key)])
def metrics():
    """Process counters + offline evaluation summary if results.json exists."""
    out = {"counters": dict(_counters),
           "alert_rate": (_counters["alerts"] / _counters["scored"]
                          if _counters["scored"] else 0.0)}
    results_path = HERE / "results.json"
    if results_path.exists():
        import json
        r = json.loads(results_path.read_text())
        out["offline_evaluation_synthetic"] = {
            "known": r["known"], "zero_day": r["zero_day"],
            "operating_point": r["operating_point"],
            "families": r["families"], "latency": r["latency"]}
    return out


@app.get("/")
def dashboard():
    page = HERE / "dashboard.html"
    if page.exists():
        return FileResponse(page)
    return JSONResponse({"service": "zero-day-anomaly-engine",
                         "docs": "/docs", "health": "/health"})


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=int(os.getenv("PORT", "8000")))
