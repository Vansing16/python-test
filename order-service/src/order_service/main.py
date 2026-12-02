from __future__ import annotations

from typing import List, Optional
from fastapi import FastAPI, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from order_service.models import OrderCreate, OrderResponse
from order_service.service import repo

app = FastAPI(
    title="Order Processing Service",
    description="Microservice managing customer orders, items, and billing totals",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/healthz", tags=["Health"])
def health_check():
    return {"status": "ok", "service": "order-service", "version": "1.0.0"}


@app.get("/readyz", tags=["Health"])
def readiness_check():
    return {"status": "ready", "service": "order-service"}


@app.get("/api/v1/orders", response_model=List[OrderResponse], tags=["Orders"])
def get_orders(user_id: Optional[str] = Query(None, description="Filter orders by user ID")):
    return repo.list_orders(user_id=user_id)


@app.get("/api/v1/orders/{order_id}", response_model=OrderResponse, tags=["Orders"])
def get_order(order_id: str):
    order = repo.get_by_id(order_id)
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Order '{order_id}' not found",
        )
    return order


@app.post("/api/v1/orders", response_model=OrderResponse, status_code=status.HTTP_201_CREATED, tags=["Orders"])
def create_order(order_in: OrderCreate):
    return repo.create(order_in)


if __name__ == "__main__":
    import os
    import uvicorn
    port = int(os.environ.get("PORT", "8080"))
    uvicorn.run(app, host="0.0.0.0", port=port)
