"""API + Streamlit smoke tests (small model via ZD_TRAIN_SCALE)."""
import os

os.environ.setdefault("ZD_TRAIN_SCALE", "0.08")

import pytest
from fastapi.testclient import TestClient

import app as api
import engine

NORMAL_FLOW = {f: 1.0 for f in engine.FEATURES}
NORMAL_FLOW.update({"syn_ratio": 0.1, "ack_ratio": 0.7, "rst_ratio": 0.02,
                    "payload_entropy": 4.5, "burstiness": 0.4,
                    "fwd_bytes": 5000, "bwd_bytes": 8000,
                    "fwd_packets": 20, "bwd_packets": 18,
                    "pkt_len_mean": 600, "bytes_per_packet": 600})


@pytest.fixture(scope="module")
def client(tmp_path_factory):
    api.MODEL_PATH = tmp_path_factory.mktemp("m") / "model.pkl"
    api._bundle = None
    with TestClient(api.app) as c:
        yield c


def test_health(client):
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"
    assert "synthetic" in r.json()["training_data"]


def test_score_and_batch(client):
    r = client.post("/score", json=NORMAL_FLOW)
    assert r.status_code == 200
    body = r.json()
    assert isinstance(body["alert"], bool)
    assert body["provenance"]["training_data"].startswith("synthetic")
    r = client.post("/score/batch", json={"flows": [NORMAL_FLOW] * 5})
    assert r.status_code == 200
    assert r.json()["count"] == 5


def test_validation_rejects_bad_flow(client):
    bad = dict(NORMAL_FLOW, syn_ratio=7)  # ratio must be <= 1
    assert client.post("/score", json=bad).status_code == 422
    bad = dict(NORMAL_FLOW, fwd_bytes=-5)
    assert client.post("/score", json=bad).status_code == 422
    assert client.post("/score", json={"duration_s": 1}).status_code == 422


def test_metrics_and_model_info(client):
    assert client.get("/metrics").status_code == 200
    info = client.get("/model/info").json()
    assert info["features"] == engine.FEATURES
    assert info["provenance"]["zero_day_families_held_out"] == \
        engine.ZERO_DAY_FAMILIES


def test_streamlit_app_runs():
    from streamlit.testing.v1 import AppTest
    at = AppTest.from_file("streamlit_app.py", default_timeout=120).run()
    assert not at.exception, at.exception
    assert any("Zero-Day" in t.value for t in at.title)
