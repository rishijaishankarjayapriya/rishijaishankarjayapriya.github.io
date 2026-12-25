"""Environment-driven configuration. No secrets in code, ever."""
import os

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


class Config:
    host = os.environ.get("HOST", "0.0.0.0")
    port = int(os.environ.get("PORT", "8000"))
    # Auth-ready: set NEUROGENESIS_API_KEY in the deployment environment.
    # When set, write/admin endpoints require header  X-API-Key: <key>.
    # Set REQUIRE_AUTH=1 to also protect /api/v1/predict.
    api_key = os.environ.get("NEUROGENESIS_API_KEY", "")
    require_auth = os.environ.get("REQUIRE_AUTH", "0") == "1"
    model_path = os.environ.get("MODEL_PATH", os.path.join(BASE, "models", "model.json"))
    db_path = os.environ.get("DB_PATH", os.path.join(BASE, "data", "neurogenesis.db"))
    frontend_dir = os.path.join(BASE, "frontend")
    rate_limit_per_minute = int(os.environ.get("RATE_LIMIT_PER_MINUTE", "120"))
    cors_origin = os.environ.get("CORS_ORIGIN", "*")
