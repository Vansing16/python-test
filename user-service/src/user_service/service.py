from __future__ import annotations

import uuid
from typing import Dict, List, Optional
from user_service.models import UserCreate, UserResponse, UserRole


class UserRepository:
    def __init__(self) -> None:
        self._users: Dict[str, UserResponse] = {}
        # Seed initial system users
        self._seed_data()

    def _seed_data(self) -> None:
        seed_users = [
            UserResponse(id="usr-101", username="alice", email="alice@example.com", full_name="Alice Johnson", role=UserRole.ADMIN, is_active=True),
            UserResponse(id="usr-102", username="bob", email="bob@example.com", full_name="Bob Smith", role=UserRole.CUSTOMER, is_active=True),
            UserResponse(id="usr-103", username="charlie", email="charlie@example.com", full_name="Charlie Brown", role=UserRole.OPERATOR, is_active=True),
        ]
        for u in seed_users:
            self._users[u.id] = u

    def list_users(self) -> List[UserResponse]:
        return list(self._users.values())

    def get_by_id(self, user_id: str) -> Optional[UserResponse]:
        return self._users.get(user_id)

    def create(self, user_in: UserCreate) -> UserResponse:
        user_id = f"usr-{uuid.uuid4().hex[:6]}"
        user = UserResponse(
            id=user_id,
            username=user_in.username,
            email=user_in.email,
            full_name=user_in.full_name,
            role=user_in.role,
            is_active=True,
        )
        self._users[user_id] = user
        return user


repo = UserRepository()
