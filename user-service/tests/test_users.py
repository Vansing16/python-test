import pytest
from fastapi.testclient import TestClient
from user_service.main import app

client = TestClient(app)


def test_healthz():
    response = client.get("/healthz")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_readyz():
    response = client.get("/readyz")
    assert response.status_code == 200
    assert response.json()["status"] == "ready"


def test_list_users():
    response = client.get("/api/v1/users")
    assert response.status_code == 200
    users = response.json()
    assert len(users) >= 3
    assert any(u["username"] == "alice" for u in users)


def test_get_user_success():
    response = client.get("/api/v1/users/usr-101")
    assert response.status_code == 200
    data = response.json()
    assert data["username"] == "alice"
    assert data["email"] == "alice@example.com"


def test_get_user_not_found():
    response = client.get("/api/v1/users/usr-999")
    assert response.status_code == 404


def test_create_user():
    payload = {
        "username": "david",
        "email": "david@example.com",
        "full_name": "David Wilson",
        "role": "customer",
    }
    response = client.post("/api/v1/users", json=payload)
    assert response.status_code == 201
    created = response.json()
    assert created["username"] == "david"
    assert "id" in created
