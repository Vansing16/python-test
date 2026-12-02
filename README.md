# DevOps CI/CD Lab: Full-Stack Microservices Architecture (Python)

Welcome to the **DevOps CI/CD Lab** repository! This codebase is engineered specifically for **Junior DevOps Engineers** to learn, design, and implement end-to-end CI/CD pipelines, containerization workflows, artifact management, and microservice orchestration.

---

## 🏛️ System Architecture

```
                             +-------------------------------+
                             |        Browser / Client       |
                             +---------------+---------------+
                                             |
                                             v (HTTP :8080)
                             +-------------------------------+
                             |      storefront-frontend      |
                             |  (Static SPA + Nginx :8080)   |
                             |   Node.js Build & Test Tool   |
                             +---+-----------+-----------+---+
                                 |           |           |
           +---------------------+           |           +---------------------+
           | (HTTP :8081 / PORT)             | (HTTP :8082 / PORT)             | (HTTP :8083 / PORT)
           v                                 v                                 v
+---------------------+           +---------------------+           +---------------------+
|    user-service     |           |   product-service   |           |    order-service    |
|  (Python + FastAPI) |           |  (Python + FastAPI) |           |  (Python + FastAPI) |
|  Uvicorn + Pydantic |           |  Uvicorn + Pydantic |           |  Uvicorn + Pydantic |
+---------------------+           +---------------------+           +---------------------+
```

---

## 📦 Microservices Overview & Specifications

| Service | Directory | Language & Runtime | Build / Test Tool | Default Port | Health / Readiness Check | Swagger UI |
|---|---|---|---|---|---|---|
| **User Service** | [`user-service/`](./user-service/) | Python (FastAPI `0.115.6` + Uvicorn) | **pip** (`requirements.txt`) / **pytest** | `8080` *(configurable via `PORT`)* | `GET /healthz`, `GET /readyz` | [`/docs`](http://localhost:8081/docs) |
| **Product Service** | [`product-service/`](./product-service/) | Python (FastAPI `0.115.6` + Uvicorn) | **pip** (`requirements.txt`) / **pytest** | `8080` *(configurable via `PORT`)* | `GET /healthz`, `GET /readyz` | [`/docs`](http://localhost:8082/docs) |
| **Order Service** | [`order-service/`](./order-service/) | Python (FastAPI `0.115.6` + Uvicorn) | **pip** (`requirements.txt`) / **pytest** | `8080` *(configurable via `PORT`)* | `GET /healthz`, `GET /readyz` | [`/docs`](http://localhost:8083/docs) |
| **Storefront Frontend** | [`storefront-frontend/`](./storefront-frontend/) | HTML/CSS/JS (Node.js build + Nginx) | **npm** (`node scripts/build.js`) / **Node Test Runner** | `8080` *(Nginx)* | `GET /healthz` | N/A (Web UI) |

Each application directory contains a `README.md` detailing its endpoints, features, and build/test commands:
- [User Service Documentation](./user-service/README.md)
- [Product Service Documentation](./product-service/README.md)
- [Order Service Documentation](./order-service/README.md)
- [Storefront Frontend Documentation](./storefront-frontend/README.md)

---

## ⚡ Quick Start: Running Locally

> **Note:** All three FastAPI services default to port `8080` when run directly (`PORT` env var). When running all services on the same machine, assign distinct ports (for example `8081`, `8082`, and `8083`).

### Step 1: Start User Service (Python + FastAPI)
```bash
cd user-service
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
PORT=8081 PYTHONPATH=src python3 -m user_service.main
```
*(Runs on port `8081`)*

### Step 2: Start Product Service (Python + FastAPI)
```bash
cd product-service
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
PORT=8082 PYTHONPATH=src python3 -m product_service.main
```
*(Runs on port `8082`)*

### Step 3: Start Order Service (Python + FastAPI)
```bash
cd order-service
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
PORT=8083 PYTHONPATH=src python3 -m order_service.main
```
*(Runs on port `8083`)*

### Step 4: Build & Serve Storefront Frontend (Node.js + Static Server / Nginx)
```bash
cd storefront-frontend
npm run build
# Serve the generated dist/ directory (e.g., via Nginx using nginx.conf on port 8080, or a local static server)
npx serve dist -l 8080
```
*(Serves static assets from `dist/`)*

### Step 5: Access the System
Open your web browser and navigate to:
**`http://localhost:8080`**

You will see:
1. Real-time health & connectivity status across all three backend microservices (`/healthz`).
2. A user directory view (`user-service`).
3. A product catalog & inventory display (`product-service`).
4. An order history and checkout placement interface (`order-service`).

*(Note: By default, `storefront-frontend/src/app.js` targets `http://localhost:8080` unless `window.USER_SERVICE_URL`, `window.PRODUCT_SERVICE_URL`, and `window.ORDER_SERVICE_URL` are configured or routed via a reverse proxy.)*

---

## 🧪 Automated Testing Across the Stack

Every service includes automated unit and API tests ready for CI pipeline verification:

```bash
# 1. Test User Service (pytest + FastAPI TestClient)
cd user-service && pytest tests/ -v

# 2. Test Product Service (pytest + FastAPI TestClient)
cd product-service && pytest tests/ -v

# 3. Test Order Service (pytest + FastAPI TestClient)
cd order-service && pytest tests/ -v

# 4. Test Storefront Frontend (Node.js Native Test Runner)
cd storefront-frontend && npm test
```

---

## 🎯 The DevOps Mission: Challenges for Junior DevOps Engineers

> **Notice:** By design, **no `Dockerfile` or `docker-compose.yml` is provided in this directory**. Your mission as a DevOps engineer is to design and implement them yourself following industry best practices!

### Exercise 1: Containerization (Dockerfiles)
Write an optimized, secure `Dockerfile` for each of the 4 services:
1. **Multi-Stage Builds:**
   - For the Python services: run `pytest tests/ -v` or build wheels in a builder stage, and copy only runtime artifacts into a minimal image (e.g. `python:3.12-slim`).
   - For `storefront-frontend`: use a Node.js builder stage (`npm run build`) and copy `dist/` + `nginx.conf` into an unprivileged Nginx runtime stage (e.g. `nginx:alpine` on port `8080`).
2. **Layer Caching:** Copy dependency manifests (`requirements.txt`, `package.json`) before copying application source code.
3. **Security:** Run all containers as a non-root user (note that `nginx.conf` is already configured with `/tmp` paths and port `8080` for non-root execution).
4. **Health Checks:** Add `HEALTHCHECK` instructions targeting `/healthz` (and optionally `/readyz` for readiness probes in Kubernetes).

### Exercise 2: Multi-Container Orchestration (Docker Compose / Kubernetes)
1. Write a `docker-compose.yml` to spin up all 4 containers on a custom bridge network.
2. Configure reverse-proxy routing or frontend service URLs (`USER_SERVICE_URL`, `PRODUCT_SERVICE_URL`, `ORDER_SERVICE_URL`) so `storefront-frontend` can reach `user-service`, `product-service`, and `order-service`.
3. (Optional) Convert the compose services into Kubernetes `Deployment`, `Service`, and `Ingress` manifests with `livenessProbe` (`/healthz`) and `readinessProbe` (`/readyz`).

### Exercise 3: CI/CD Pipeline Construction (GitHub Actions, GitLab CI, or Jenkins)
Design a CI/CD pipeline with the following stages:
1. **Lint & Code Quality:** Python formatting/linting (e.g., `ruff` or `flake8`) and JS syntax validation.
2. **Automated Testing:** Run `pytest tests/ -v` for all 3 Python services and `npm test` for `storefront-frontend`. Archive JUnit XML test reports.
3. **Artifact Build:** Run `npm run build` for `storefront-frontend` and package Python dependencies.
4. **Image Build & Tagging:** Build Docker images for all 4 services with git commit SHA tags.
5. **Security Scanning:** Scan images and `requirements.txt` for CVEs using Trivy or Grype.
6. **Continuous Deployment:** Deploy to staging/production and perform automated smoke tests using `curl http://.../healthz`.

---

## 📂 Repository Directory Tree

```
Python/
├── README.md                           # Main architecture & DevOps onboarding guide
├── user-service/                       # Microservice 1: Python + FastAPI
│   ├── pytest.ini                      # Pytest configuration (pythonpath = src)
│   ├── requirements.txt                # Pinned Python dependencies
│   ├── README.md                       # Service endpoints & build/test guide
│   ├── src/user_service/
│   │   ├── __init__.py
│   │   ├── main.py                     # FastAPI app, CORS, /healthz, /readyz & routes
│   │   ├── models.py                   # Pydantic schemas
│   │   └── service.py                  # In-memory repository & business logic
│   └── tests/
│       └── test_users.py               # Pytest API test suite
├── product-service/                    # Microservice 2: Python + FastAPI
│   ├── pytest.ini                      # Pytest configuration (pythonpath = src)
│   ├── requirements.txt                # Pinned Python dependencies
│   ├── README.md                       # Service endpoints & build/test guide
│   ├── src/product_service/
│   │   ├── __init__.py
│   │   ├── main.py                     # FastAPI app, CORS, /healthz, /readyz & routes
│   │   ├── models.py                   # Pydantic schemas
│   │   └── service.py                  # In-memory repository & business logic
│   └── tests/
│       └── test_products.py            # Pytest API test suite
├── order-service/                      # Microservice 3: Python + FastAPI
│   ├── pytest.ini                      # Pytest configuration (pythonpath = src)
│   ├── requirements.txt                # Pinned Python dependencies
│   ├── README.md                       # Service endpoints & build/test guide
│   ├── src/order_service/
│   │   ├── __init__.py
│   │   ├── main.py                     # FastAPI app, CORS, /healthz, /readyz & routes
│   │   ├── models.py                   # Pydantic schemas
│   │   └── service.py                  # In-memory repository & business logic
│   └── tests/
│       └── test_orders.py              # Pytest API test suite
└── storefront-frontend/                # Web Frontend: Static SPA + Node Build + Nginx
    ├── nginx.conf                      # Nginx config (port 8080, /healthz, non-root /tmp)
    ├── package.json                    # Scripts (test, build) & metadata
    ├── package-lock.json               # Lockfile
    ├── README.md                       # Frontend features & dev/test guide
    ├── scripts/
    │   └── build.js                    # Copies static assets from src/ to dist/
    ├── src/
    │   ├── apiClient.js                # Microservices HTTP client
    │   ├── app.js                      # Dashboard logic & REST integration
    │   ├── formatters.js               # Display formatting helpers
    │   ├── index.html                  # Dashboard HTML layout
    │   └── style.css                   # Dashboard styling
    ├── dist/                           # Built static assets output by npm run build
    │   ├── apiClient.js
    │   ├── app.js
    │   ├── formatters.js
    │   ├── index.html
    │   └── style.css
    └── test/
        ├── apiClient.test.js           # Native Node.js test suite
        └── formatters.test.js          # Native Node.js test suite
```
