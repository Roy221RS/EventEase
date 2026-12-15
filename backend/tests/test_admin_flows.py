import os
import sys

import pytest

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


def _login_as(client, monkeypatch, role):
    from app.blueprints.auth import routes as auth_routes
    from werkzeug.security import generate_password_hash

    if role == "admin":
        user = {"id": 1, "full_name": "Admin", "email": "admin@example.com", "password_hash": generate_password_hash("admin123")}
    else:
        user = {
            "id": 2,
            "full_name": "Student",
            "email": "student@example.com",
            "password_hash": generate_password_hash("student123"),
            "department": "CSE",
            "academic_year": 2,
        }

    monkeypatch.setattr(auth_routes, "_find_user_by_email", lambda email: (role, user))
    res = client.post("/api/auth/login", json={"email": user["email"], "password": "admin123" if role == "admin" else "student123"})
    return res.get_json()["data"]["access_token"]


def test_admin_dashboard_requires_admin_role(client, monkeypatch):
    student_token = _login_as(client, monkeypatch, "student")
    res = client.get("/api/admin/dashboard", headers={"Authorization": f"Bearer {student_token}"})
    assert res.status_code == 403
    body = res.get_json()
    assert body["success"] is False


def test_admin_dashboard_success(client, monkeypatch):
    admin_token = _login_as(client, monkeypatch, "admin")
    from app.blueprints.admin import routes as admin_routes

    monkeypatch.setattr(admin_routes, "get_dashboard_summary", lambda: {"totals": {"total_events": 3}, "upcoming_events": []})
    res = client.get("/api/admin/dashboard", headers={"Authorization": f"Bearer {admin_token}"})
    assert res.status_code == 200
    body = res.get_json()
    assert body["success"] is True
    assert body["data"]["totals"]["total_events"] == 3


def test_admin_create_event_requires_auth(client):
    res = client.post("/api/admin/events", json={"title": "X"})
    assert res.status_code == 401


def test_admin_create_event_success(client, monkeypatch):
    admin_token = _login_as(client, monkeypatch, "admin")
    from app.blueprints.admin import routes as admin_routes

    monkeypatch.setattr(admin_routes, "create_event", lambda admin_id, payload: {"event_id": 99, **payload})
    res = client.post(
        "/api/admin/events",
        json={"title": "New Event"},
        headers={"Authorization": f"Bearer {admin_token}"},
    )
    assert res.status_code == 201
    body = res.get_json()
    assert body["success"] is True
    assert body["data"]["event_id"] == 99
