"""Unit + API tests. Run: python3 -m unittest discover -s tests -v"""
import json
import os
import sys
import tempfile
import threading
import unittest
import urllib.request
from http.server import ThreadingHTTPServer

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app import server as srv  # noqa: E402
from app.auth import RateLimiter, is_authorized  # noqa: E402
from app.ml import FEATURES, ModelBundle, train_bundle  # noqa: E402

PROFILE = {f: 0.5 for f in FEATURES}


class TestML(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.bundle = train_bundle(fast=True)

    def test_predict_shape_and_range(self):
        r = self.bundle.predict(PROFILE)
        self.assertTrue(0.0 <= r["probability"] <= 1.0)
        self.assertEqual(len(r["agents"]), 4)
        self.assertAlmostEqual(sum(a["weight"] for a in r["agents"]), 1.0)
        self.assertIn(r["label"], ("elevated_risk", "lower_risk"))
        self.assertIn("Synthetic", r["disclaimer"])

    def test_ensemble_beats_logistic_on_held_out_test(self):
        res = self.bundle.report["test_results"]
        self.assertGreater(res["agent_debate_ensemble"]["f1"],
                           res["logistic_regression"]["f1"])

    def test_save_load_roundtrip_same_prediction(self):
        with tempfile.TemporaryDirectory() as td:
            path = os.path.join(td, "model.json")
            self.bundle.save(path)
            loaded = ModelBundle.load(path)
            self.assertEqual(loaded.predict(PROFILE)["probability"],
                             self.bundle.predict(PROFILE)["probability"])


class TestAuthAndValidation(unittest.TestCase):
    def test_api_key(self):
        self.assertTrue(is_authorized({}, ""))  # local demo, no key set
        self.assertTrue(is_authorized({"X-API-Key": "k"}, "k"))
        self.assertFalse(is_authorized({"X-API-Key": "wrong"}, "k"))
        self.assertFalse(is_authorized({}, "k"))

    def test_rate_limiter(self):
        rl = RateLimiter(per_minute=2)
        self.assertTrue(rl.allow("1.1.1.1"))
        self.assertTrue(rl.allow("1.1.1.1"))
        self.assertFalse(rl.allow("1.1.1.1"))
        self.assertTrue(rl.allow("2.2.2.2"))

    def test_validate_features(self):
        self.assertEqual(srv.validate_features({"features": PROFILE}), PROFILE)
        with self.assertRaises(ValueError):
            srv.validate_features({"features": {"stress": 1}})
        with self.assertRaises(ValueError):
            srv.validate_features({"features": {**PROFILE, "stress": 99}})
        with self.assertRaises(ValueError):
            srv.validate_features({"features": {**PROFILE, "stress": "x"}})


class TestAPI(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.httpd = ThreadingHTTPServer(("127.0.0.1", 0), srv.Handler)
        cls.port = cls.httpd.server_address[1]
        cls.thread = threading.Thread(target=cls.httpd.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls):
        cls.httpd.shutdown()

    def _get(self, path):
        with urllib.request.urlopen(
                f"http://127.0.0.1:{self.port}{path}", timeout=10) as r:
            return r.status, json.loads(r.read())

    def test_health_model_metrics(self):
        for path in ("/health", "/api/v1/model", "/api/v1/metrics"):
            status, body = self._get(path)
            self.assertEqual(status, 200, path)
            self.assertIsInstance(body, dict)

    def test_predict_endpoint(self):
        req = urllib.request.Request(
            f"http://127.0.0.1:{self.port}/api/v1/predict",
            data=json.dumps({"features": PROFILE}).encode(),
            headers={"Content-Type": "application/json"}, method="POST")
        with urllib.request.urlopen(req, timeout=10) as r:
            body = json.loads(r.read())
        self.assertTrue(0.0 <= body["probability"] <= 1.0)
        self.assertEqual(len(body["agents"]), 4)

    def test_predict_rejects_bad_input(self):
        req = urllib.request.Request(
            f"http://127.0.0.1:{self.port}/api/v1/predict",
            data=json.dumps({"features": {"stress": 1}}).encode(),
            headers={"Content-Type": "application/json"}, method="POST")
        with self.assertRaises(urllib.error.HTTPError) as ctx:
            urllib.request.urlopen(req, timeout=10)
        self.assertEqual(ctx.exception.code, 400)


if __name__ == "__main__":
    unittest.main()
