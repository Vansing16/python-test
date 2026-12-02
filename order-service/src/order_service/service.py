from __future__ import annotations

import datetime
import uuid
from typing import Dict, List, Optional
from order_service.models import OrderCreate, OrderItem, OrderResponse, OrderStatus


class OrderRepository:
    def __init__(self) -> None:
        self._orders: Dict[str, OrderResponse] = {}
        self._seed_data()

    def _seed_data(self) -> None:
        seed_orders = [
            OrderResponse(
                id="ord-301",
                user_id="usr-101",
                items=[
                    OrderItem(product_id="prd-201", product_name="Wireless Noise-Cancelling Headphones", quantity=1, unit_price=199.99),
                    OrderItem(product_id="prd-203", product_name="Clean Architecture in Python", quantity=2, unit_price=45.00),
                ],
                total_amount=289.99,
                status=OrderStatus.COMPLETED,
                created_at="2026-11-09T08:30:00Z",
                notes="Delivered to HQ front desk",
            ),
            OrderResponse(
                id="ord-302",
                user_id="usr-102",
                items=[
                    OrderItem(product_id="prd-202", product_name="Ergonomic Mechanical Keyboard", quantity=1, unit_price=129.50),
                ],
                total_amount=129.50,
                status=OrderStatus.PROCESSING,
                created_at="2026-11-10T02:15:00Z",
                notes="Priority express shipping",
            ),
        ]
        for o in seed_orders:
            self._orders[o.id] = o

    def list_orders(self, user_id: Optional[str] = None) -> List[OrderResponse]:
        if user_id:
            return [o for o in self._orders.values() if o.user_id == user_id]
        return list(self._orders.values())

    def get_by_id(self, order_id: str) -> Optional[OrderResponse]:
        return self._orders.get(order_id)

    def create(self, order_in: OrderCreate) -> OrderResponse:
        total = round(sum(item.quantity * item.unit_price for item in order_in.items), 2)
        order_id = f"ord-{uuid.uuid4().hex[:6]}"
        now = datetime.datetime.now(datetime.timezone.utc).isoformat()
        order = OrderResponse(
            id=order_id,
            user_id=order_in.user_id,
            items=order_in.items,
            total_amount=total,
            status=OrderStatus.PENDING,
            created_at=now,
            notes=order_in.notes,
        )
        self._orders[order_id] = order
        return order


repo = OrderRepository()
