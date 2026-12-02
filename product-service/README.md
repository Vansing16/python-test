# Product Catalog Service

FastAPI-based microservice managing item categories, pricing, and stock inventory.

## Endpoints

- `GET /healthz`: Health probe
- `GET /readyz`: Readiness probe
- `GET /api/v1/products`: List products (optional `?category=` filter)
- `GET /api/v1/products/{product_id}`: Retrieve single product
- `POST /api/v1/products`: Register new product

## Build & Test

```bash
# Run tests locally
pytest tests/ -v

# Build container (executes tests in multi-stage builder)
docker build -t product-service:latest .
```
