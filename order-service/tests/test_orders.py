import pytest
from fastapi.testclient import TestClient
from order_service.main import app

client = TestClient(app)


def test_healthz():
    response = client.get("/healthz")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_readyz():
    response = client.get("/readyz")
    assert response.status_code == 200
    assert response.json()["status"] == "ready"


def test_list_all_orders():
    response = client.get("/api/v1/orders")
    assert response.status_code == 200
    orders = response.json()
    assert len(orders) >= 2


def test_filter_orders_by_user():
    response = client.get("/api/v1/orders?user_id=usr-101")
    assert response.status_code == 200
    orders = response.json()
    assert len(orders) >= 1
    assert all(o["user_id"] == "usr-101" for o in orders)


def test_get_order_success():
    response = client.get("/api/v1/orders/ord-301")
    assert response.status_code == 200
    data = response.json()
    assert data["user_id"] == "usr-101"
    assert data["total_amount"] == 289.99
    assert len(data["items"]) == 2


def test_get_order_not_found():
    response = client.get("/api/v1/orders/ord-999")
    assert response.status_code == 404


def test_create_order_calculates_total():
    payload = {
        "user_id": "usr-103",
        "items": [
            {
                "product_id": "prd-204",
                "product_name": "Ceramic Pour-Over Coffee Maker",
                "quantity": 2,
                "unit_price": 34.90,
            }
        ],
        "notes": "Handle with care",
    }
    response = client.post("/api/v1/orders", json=payload)
    assert response.status_code == 201
    created = response.json()
    assert created["user_id"] == "usr-103"
    assert created["total_amount"] == 69.80
    assert created["status"] == "pending"
    assert "id" in created
