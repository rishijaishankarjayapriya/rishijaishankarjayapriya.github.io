"""SQLite prediction/audit log. Swap for Postgres via DB layer in production."""
import json
import os
import sqlite3
import threading
import time


class Store:
    def __init__(self, path: str):
        os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
        self._lock = threading.Lock()
        self._conn = sqlite3.connect(path, check_same_thread=False)
        self._conn.execute(
            "CREATE TABLE IF NOT EXISTS predictions ("
            "id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER, "
            "features TEXT, probability REAL, label TEXT)")
        self._conn.execute(
            "CREATE TABLE IF NOT EXISTS training_runs ("
            "id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER, report TEXT)")
        self._conn.commit()

    def log_prediction(self, features: dict, result: dict):
        with self._lock:
            self._conn.execute(
                "INSERT INTO predictions(ts, features, probability, label) "
                "VALUES (?,?,?,?)",
                (int(time.time()), json.dumps(features),
                 result["probability"], result["label"]))
            self._conn.commit()

    def log_training(self, report: dict):
        with self._lock:
            self._conn.execute("INSERT INTO training_runs(ts, report) VALUES (?,?)",
                               (int(time.time()), json.dumps(report)))
            self._conn.commit()

    def recent_predictions(self, limit: int = 20):
        with self._lock:
            rows = self._conn.execute(
                "SELECT id, ts, features, probability, label FROM predictions "
                "ORDER BY id DESC LIMIT ?", (limit,)).fetchall()
        return [{"id": r[0], "ts": r[1], "features": json.loads(r[2]),
                 "probability": r[3], "label": r[4]} for r in rows]

    def counts(self):
        with self._lock:
            p = self._conn.execute("SELECT COUNT(*) FROM predictions").fetchone()[0]
            t = self._conn.execute("SELECT COUNT(*) FROM training_runs").fetchone()[0]
        return {"predictions": p, "training_runs": t}
