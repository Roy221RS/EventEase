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


def _student_token(client, monkeypatch):
    from app.blueprints.auth import routes as auth_routes
    from werkzeug.security import generate_password_hash

    user = {
        "id": 42,
        "full_name": "Test Student",
        "email": "student@example.com",
        "password_hash": generate_password_hash("password123"),
        "department": "CSE",
        "academic_year": 3,
    }
    monkeypatch.setattr(auth_routes, "_find_user_by_email", lambda email: ("student", user))
    res = client.post("/api/auth/login", json={"email": "student@example.com", "password": "password123"})
    return res.get_json()["data"]["access_token"]


def test_events_list_public(client, monkeypatch):
    from app.blueprints.student import routes as student_routes

    monkeypatch.setattr(student_routes, "list_published_events", lambda **kwargs: [{"event_id": 1, "title": "Hackathon"}])
    res = client.get("/api/events")
    assert res.status_code == 200
    body = res.get_json()
    assert body["success"] is True
    assert body["data"][0]["event_id"] == 1


def test_student_registrations_requires_auth(client):
    res = client.get("/api/student/registrations")
    assert res.status_code == 401


def test_student_register_requires_event_id(client, monkeypatch):
    token = _student_token(client, monkeypatch)
    res = client.post(
        "/api/student/registrations",
        json={},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert res.status_code == 400
    assert res.get_json()["success"] is False


def test_student_register_success(client, monkeypatch):
    token = _student_token(client, monkeypatch)
    from app.blueprints.student import routes as student_routes

    monkeypatch.setattr(
        student_routes,
        "create_or_reactivate_registration",
        lambda student_id, event_id: {"registration_id": 10, "student_id": student_id, "event_id": event_id, "registration_status": "confirmed"},
    )

    res = client.post(
        "/api/student/registrations",
        json={"event_id": 5},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert res.status_code == 201
    body = res.get_json()
    assert body["success"] is True
    assert body["data"]["registration_status"] == "confirmed"


def test_feedback_requires_rating(client, monkeypatch):
    token = _student_token(client, monkeypatch)
    res = client.post(
        "/api/student/registrations/1/feedback",
        json={"comments": "nice"},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert res.status_code == 400
