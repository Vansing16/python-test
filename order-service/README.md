# Order Processing Service

FastAPI-based microservice managing order submission, item checkout, and payment/status workflows.

## Endpoints

- `GET /healthz`: Health probe
- `GET /readyz`: Readiness probe
- `GET /api/v1/orders`: List orders (optional `?user_id=` filter)
- `GET /api/v1/orders/{order_id}`: Retrieve single order
- `POST /api/v1/orders`: Place new order

## Build & Test

```bash
# Run tests locally
pytest tests/ -v

# Build container (executes tests in multi-stage builder)
docker build -t order-service:latest .
```
