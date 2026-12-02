from __future__ import annotations

from enum import Enum
from typing import Optional
from pydantic import BaseModel, Field


class ProductCategory(str, Enum):
    ELECTRONICS = "electronics"
    APPAREL = "apparel"
    BOOKS = "books"
    HOME = "home"


class ProductBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    category: ProductCategory
    price: float = Field(..., gt=0)
    inventory_count: int = Field(..., ge=0)
    description: Optional[str] = None


class ProductCreate(ProductBase):
    pass


class ProductResponse(ProductBase):
    id: str
    is_available: bool = True
