# User Service

FastAPI-based microservice managing user identities, roles, and profiles.

## Endpoints

- `GET /healthz`: Health probe
- `GET /readyz`: Readiness probe
- `GET /api/v1/users`: List all active users
- `GET /api/v1/users/{user_id}`: Retrieve single user
- `POST /api/v1/users`: Create new user

## Build & Test

```bash
# Run tests locally
pytest tests/ -v

# Build container (executes tests in multi-stage builder)
docker build -t user-service:latest .
```
