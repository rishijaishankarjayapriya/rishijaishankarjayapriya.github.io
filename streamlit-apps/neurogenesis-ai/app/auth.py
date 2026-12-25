"""API-key auth + per-IP rate limiting (auth-ready, zero dependencies).

Production upgrade path (documented in README): put the service behind a
reverse proxy / IdP (OIDC JWT), keep X-API-Key for service-to-service calls,
rotate keys via environment, never commit keys to git.
"""
import hmac
import threading
import time
from collections import defaultdict, deque


def is_authorized(headers, api_key: str) -> bool:
    """True when no key is configured (local demo) or the header matches."""
    if not api_key:
        return True
    presented = headers.get("X-API-Key", "")
    return bool(presented) and hmac.compare_digest(presented, api_key)


class RateLimiter:
    def __init__(self, per_minute: int):
        self.per_minute = per_minute
        self._hits = defaultdict(deque)
        self._lock = threading.Lock()

    def allow(self, client_id: str) -> bool:
        now = time.time()
        with self._lock:
            q = self._hits[client_id]
            while q and q[0] < now - 60:
                q.popleft()
            if len(q) >= self.per_minute:
                return False
            q.append(now)
            return True
