import pytest
from fastapi.testclient import TestClient
from product_service.main import app

client = TestClient(app)


def test_healthz():
    response = client.get("/healthz")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_readyz():
    response = client.get("/readyz")
    assert response.status_code == 200
    assert response.json()["status"] == "ready"


def test_list_all_products():
    response = client.get("/api/v1/products")
    assert response.status_code == 200
    products = response.json()
    assert len(products) >= 4
    assert any(p["name"] == "Wireless Noise-Cancelling Headphones" for p in products)


def test_filter_products_by_category():
    response = client.get("/api/v1/products?category=books")
    assert response.status_code == 200
    products = response.json()
    assert len(products) >= 1
    assert all(p["category"] == "books" for p in products)


def test_get_product_success():
    response = client.get("/api/v1/products/prd-201")
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Wireless Noise-Cancelling Headphones"
    assert data["price"] == 199.99


def test_get_product_not_found():
    response = client.get("/api/v1/products/prd-999")
    assert response.status_code == 404


def test_create_product():
    payload = {
        "name": "Smart Fitness Band",
        "category": "electronics",
        "price": 49.99,
        "inventory_count": 100,
        "description": "Heart rate and sleep tracking",
    }
    response = client.post("/api/v1/products", json=payload)
    assert response.status_code == 201
    created = response.json()
    assert created["name"] == "Smart Fitness Band"
    assert created["is_available"] is True
    assert "id" in created
