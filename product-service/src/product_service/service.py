from __future__ import annotations

import uuid
from typing import Dict, List, Optional
from product_service.models import ProductCreate, ProductResponse, ProductCategory


class ProductRepository:
    def __init__(self) -> None:
        self._products: Dict[str, ProductResponse] = {}
        self._seed_data()

    def _seed_data(self) -> None:
        seed_items = [
            ProductResponse(id="prd-201", name="Wireless Noise-Cancelling Headphones", category=ProductCategory.ELECTRONICS, price=199.99, inventory_count=45, description="Premium sound with active ANC"),
            ProductResponse(id="prd-202", name="Ergonomic Mechanical Keyboard", category=ProductCategory.ELECTRONICS, price=129.50, inventory_count=28, description="RGB backlit mechanical switches"),
            ProductResponse(id="prd-203", name="Clean Architecture in Python", category=ProductCategory.BOOKS, price=45.00, inventory_count=80, description="Patterns for maintainable software systems"),
            ProductResponse(id="prd-204", name="Ceramic Pour-Over Coffee Maker", category=ProductCategory.HOME, price=34.90, inventory_count=15, description="Artisan brew tool with bamboo base"),
        ]
        for p in seed_items:
            self._products[p.id] = p

    def list_products(self, category: Optional[ProductCategory] = None) -> List[ProductResponse]:
        if category:
            return [p for p in self._products.values() if p.category == category]
        return list(self._products.values())

    def get_by_id(self, product_id: str) -> Optional[ProductResponse]:
        return self._products.get(product_id)

    def create(self, product_in: ProductCreate) -> ProductResponse:
        product_id = f"prd-{uuid.uuid4().hex[:6]}"
        product = ProductResponse(
            id=product_id,
            name=product_in.name,
            category=product_in.category,
            price=product_in.price,
            inventory_count=product_in.inventory_count,
            description=product_in.description,
            is_available=product_in.inventory_count > 0,
        )
        self._products[product_id] = product
        return product


repo = ProductRepository()
