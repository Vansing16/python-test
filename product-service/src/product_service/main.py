from __future__ import annotations

from typing import List, Optional
from fastapi import FastAPI, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from product_service.models import ProductCategory, ProductCreate, ProductResponse
from product_service.service import repo

app = FastAPI(
    title="Product Catalog Service",
    description="Microservice managing inventory, catalog items, and pricing",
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
    return {"status": "ok", "service": "product-service", "version": "1.0.0"}


@app.get("/readyz", tags=["Health"])
def readiness_check():
    return {"status": "ready", "service": "product-service"}


@app.get("/api/v1/products", response_model=List[ProductResponse], tags=["Products"])
def get_products(category: Optional[ProductCategory] = Query(None, description="Filter by category")):
    return repo.list_products(category=category)


@app.get("/api/v1/products/{product_id}", response_model=ProductResponse, tags=["Products"])
def get_product(product_id: str):
    product = repo.get_by_id(product_id)
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Product '{product_id}' not found",
        )
    return product


@app.post("/api/v1/products", response_model=ProductResponse, status_code=status.HTTP_201_CREATED, tags=["Products"])
def create_product(product_in: ProductCreate):
    return repo.create(product_in)


if __name__ == "__main__":
    import os
    import uvicorn
    port = int(os.environ.get("PORT", "8080"))
    uvicorn.run(app, host="0.0.0.0", port=port)
