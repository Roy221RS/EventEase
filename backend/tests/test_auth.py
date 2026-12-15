import os
import sys

import pytest

# Ensure backend package is importable when running tests from repo root.
BACKEND_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

from app import create_app


class TestConfig:
    TESTING = True
    SECRET_KEY = "test-secret-key-at-least-32-characters-long"
    JWT_SECRET_KEY = "test-jwt-secret-key-at-least-32-characters-long"
    FRONTEND_ORIGIN = "http://localhost:5173"


@pytest.fixture()
def client():
    app = create_app(TestConfig)
    return app.test_client()


def test_health_endpoint(client):
    res = client.get("/api/health")
    assert res.status_code == 200
    body = res.get_json()
    assert body["success"] is True
    assert body["data"]["status"] == "ok"


def test_login_requires_email_and_password(client):
    res = client.post("/api/auth/login", json={"email": "a@b.com"})
    assert res.status_code == 400
    body = res.get_json()
    assert body["success"] is False


def test_login_rejects_invalid_credentials(client, monkeypatch):
    # Monkeypatch the DB lookup used by the auth route.
    from app.blueprints.auth import routes as auth_routes

    monkeypatch.setattr(auth_routes, "_find_user_by_email", lambda email: (None, None))

    res = client.post("/api/auth/login", json={"email": "nope@example.com", "password": "bad"})
    assert res.status_code == 401
    body = res.get_json()
    assert body["success"] is False


def test_login_success_returns_token_and_role(client, monkeypatch):
    from app.blueprints.auth import routes as auth_routes
    from werkzeug.security import generate_password_hash

    user = {
        "id": 1,
        "full_name": "Test Student",
        "email": "student@example.com",
        "password_hash": generate_password_hash("password123"),
        "department": "CSE",
        "academic_year": 3,
    }
    monkeypatch.setattr(auth_routes, "_find_user_by_email", lambda email: ("student", user))

    res = client.post("/api/auth/login", json={"email": "student@example.com", "password": "password123"})
    assert res.status_code == 200
    body = res.get_json()
    assert body["success"] is True
    assert body["data"]["role"] == "student"
    assert body["data"]["access_token"]
    assert "password_hash" not in body["data"]["user"]


def test_me_requires_auth(client):
    res = client.get("/api/auth/me")
    assert res.status_code == 401
    body = res.get_json()
    assert body["success"] is False
