"""Public frontend asset priority and optional web directory regression."""
from fastapi import FastAPI
from fastapi.testclient import TestClient
from celia.server import build_project_assets


def test_asset_priority_and_fallback(tmp_path):
    frontend = tmp_path / "frontend" / "assets"
    web = tmp_path / "web" / "assets"
    frontend.mkdir(parents=True)
    web.mkdir(parents=True)
    (frontend / "main.js").write_text("new")
    (web / "main.js").write_text("old")
    (web / "media.txt").write_text("media")
    app = FastAPI()
    app.mount("/assets", build_project_assets(tmp_path))
    client = TestClient(app)
    response = client.get("/assets/main.js")
    assert response.text == "new"
    assert response.headers["cache-control"] == "no-cache"
    assert client.get("/assets/media.txt").text == "media"
    assert client.get("/assets/missing.js").status_code == 404


def test_public_frontend_without_web_assets(tmp_path):
    frontend = tmp_path / "frontend" / "assets"
    frontend.mkdir(parents=True)
    (frontend / "main.js").write_text("public")
    app = FastAPI()
    app.mount("/assets", build_project_assets(tmp_path))
    assert TestClient(app).get("/assets/main.js").text == "public"
