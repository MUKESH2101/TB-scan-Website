"""
Minimal smoke tests. Run with:  pytest tests/ -v
(run from the backend/ directory so `app` and `main` are importable)
"""

import io

from fastapi.testclient import TestClient
from PIL import Image

from main import app

client = TestClient(app)


def _fake_xray_bytes() -> bytes:
    img = Image.new("L", (800, 700), color=40)
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


def test_health():
    resp = client.get("/api/health")
    assert resp.status_code == 200
    assert resp.json()["status"] == "ok"


def test_model_info():
    resp = client.get("/api/model-info")
    assert resp.status_code == 200
    assert "reference_metrics" in resp.json()


def test_scan_returns_prediction():
    files = {"file": ("test.png", _fake_xray_bytes(), "image/png")}
    resp = client.post("/api/scan", files=files)
    assert resp.status_code == 200
    body = resp.json()
    assert body["label"] in {"Normal", "TB Suspected"}
    assert 0.0 <= body["probability"] <= 1.0
    assert body["processed_image"]
