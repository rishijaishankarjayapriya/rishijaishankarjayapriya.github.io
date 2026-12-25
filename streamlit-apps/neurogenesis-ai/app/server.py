"""NeuroGenesis production API server (Python stdlib + NumPy only).

Run:  python3 -m app.server          (from project root)
Endpoints:
  GET  /                        dashboard (frontend)
  GET  /health                  liveness + model status
  GET  /api/v1/model            model card: features, genome, honest limits
  GET  /api/v1/metrics          held-out test metrics + evolution history
  POST /api/v1/predict          {features:{...8 numbers...}} -> debate vote
  POST /api/v1/train            retrain pipeline        [X-API-Key if set]
  GET  /api/v1/predictions      recent prediction log   [X-API-Key if set]
"""
from __future__ import annotations

import json
import logging
import os
import threading
import uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from .auth import RateLimiter, is_authorized
from .config import Config
from .ml import FEATURES, FEATURE_LABELS, MODEL_VERSION, ModelBundle, train_bundle
from .store import Store

logging.basicConfig(level=logging.INFO,
                    format="%(asctime)s %(levelname)s %(message)s")
log = logging.getLogger("neurogenesis")

_bundle: ModelBundle | None = None
_bundle_lock = threading.Lock()
_store: Store | None = None
_limiter = RateLimiter(Config.rate_limit_per_minute)


def get_bundle() -> ModelBundle:
    global _bundle
    with _bundle_lock:
        if _bundle is None:
            if os.path.exists(Config.model_path):
                _bundle = ModelBundle.load(Config.model_path)
                log.info("loaded model artifact %s", Config.model_path)
            else:
                log.info("no artifact found - training fast bundle")
                _bundle = train_bundle(fast=True)
                _bundle.save(Config.model_path)
        return _bundle


def get_store() -> Store:
    global _store
    if _store is None:
        _store = Store(Config.db_path)
    return _store


def validate_features(payload) -> dict:
    if not isinstance(payload, dict):
        raise ValueError("body must be a JSON object")
    feats = payload.get("features", payload)
    if not isinstance(feats, dict):
        raise ValueError("'features' must be an object")
    out = {}
    for name in FEATURES:
        if name not in feats:
            raise ValueError(f"missing feature: {name}")
        try:
            value = float(feats[name])
        except (TypeError, ValueError):
            raise ValueError(f"feature {name} must be a number")
        if not -5.0 <= value <= 5.0:
            raise ValueError(f"feature {name} out of range [-5, 5]")
        out[name] = value
    return out


class Handler(BaseHTTPRequestHandler):
    server_version = "NeuroGenesis/1.0"

    # -- helpers ---------------------------------------------------------
    def _send_json(self, status: int, payload: dict):
        body = json.dumps(payload).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("X-Request-Id", getattr(self, "request_id", "-"))
        self.send_header("Access-Control-Allow-Origin", Config.cors_origin)
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(body)

    def _error(self, status: int, message: str):
        self._send_json(status, {"error": message,
                                 "request_id": getattr(self, "request_id", "-")})

    def _read_json(self) -> dict:
        length = int(self.headers.get("Content-Length") or 0)
        if length > 64_000:
            raise ValueError("payload too large")
        raw = self.rfile.read(length) if length else b"{}"
        return json.loads(raw.decode() or "{}")

    def log_message(self, fmt, *args):  # route through logging
        log.info("%s %s", self.address_string(), fmt % args)

    # -- routing ---------------------------------------------------------
    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", Config.cors_origin)
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, X-API-Key")
        self.end_headers()

    def do_GET(self):
        self.request_id = uuid.uuid4().hex[:12]
        path = self.path.split("?")[0]
        try:
            if path in ("/", "/index.html"):
                return self._serve_frontend()
            if path == "/health":
                bundle = get_bundle()
                return self._send_json(200, {
                    "status": "ok", "model_version": MODEL_VERSION,
                    "model_loaded": bundle is not None,
                    "store": get_store().counts()})
            if path == "/api/v1/model":
                bundle = get_bundle()
                return self._send_json(200, {
                    "name": "NeuroGenesis AI", "student": "Pavish Kumar",
                    "version": MODEL_VERSION,
                    "features": [{"name": f, "label": FEATURE_LABELS[f],
                                  "range": [-5, 5]} for f in FEATURES],
                    "champion_genome": bundle.report.get("champion_genome"),
                    "agents": [{"name": n, "weight": w}
                               for n, _, w in bundle.agents],
                    "limits": "Trained on documented SYNTHETIC data. Scores "
                              "demonstrate the evolution + agent-debate loop; "
                              "they do not prove real-world performance. "
                              "Not a medical device."})
            if path == "/api/v1/metrics":
                return self._send_json(200, get_bundle().report)
            if path == "/api/v1/predictions":
                if not is_authorized(self.headers, Config.api_key):
                    return self._error(401, "valid X-API-Key required")
                return self._send_json(200, {
                    "predictions": get_store().recent_predictions(20)})
            return self._error(404, "not found")
        except Exception as exc:  # never leak stack traces to clients
            log.exception("GET %s failed", path)
            return self._error(500, f"internal error: {exc}")

    def do_POST(self):
        self.request_id = uuid.uuid4().hex[:12]
        path = self.path.split("?")[0]
        if not _limiter.allow(self.client_address[0]):
            return self._error(429, "rate limit exceeded, retry in a minute")
        try:
            if path == "/api/v1/predict":
                if Config.require_auth and not is_authorized(
                        self.headers, Config.api_key):
                    return self._error(401, "valid X-API-Key required")
                features = validate_features(self._read_json())
                result = get_bundle().predict(features)
                get_store().log_prediction(features, result)
                return self._send_json(200, result)
            if path == "/api/v1/train":
                if not is_authorized(self.headers, Config.api_key):
                    return self._error(401, "valid X-API-Key required")
                body = self._read_json()
                generations = int(body.get("generations", 14))
                if not 1 <= generations <= 30:
                    return self._error(400, "generations must be 1..30")
                bundle = train_bundle(generations=generations,
                                      fast=bool(body.get("fast", False)))
                bundle.save(Config.model_path)
                global _bundle
                with _bundle_lock:
                    _bundle = bundle
                get_store().log_training(bundle.report)
                return self._send_json(200, {"status": "trained",
                                             "report": bundle.report})
            return self._error(404, "not found")
        except ValueError as exc:
            return self._error(400, str(exc))
        except Exception as exc:
            log.exception("POST %s failed", path)
            return self._error(500, f"internal error: {exc}")

    def _serve_frontend(self):
        index = os.path.join(Config.frontend_dir, "index.html")
        if not os.path.exists(index):
            return self._error(404, "frontend not built")
        with open(index, "rb") as fh:
            body = fh.read()
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(body)


def main():
    get_bundle()  # fail fast at boot, not on first request
    server = ThreadingHTTPServer((Config.host, Config.port), Handler)
    log.info("NeuroGenesis listening on http://%s:%d", Config.host, Config.port)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        server.shutdown()


if __name__ == "__main__":
    main()
