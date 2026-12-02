from __future__ import annotations

from typing import List
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from user_service.models import UserCreate, UserResponse
from user_service.service import repo

app = FastAPI(
    title="User Service",
    description="Microservice for user profile and identity management",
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
    return {"status": "ok", "service": "user-service", "version": "1.0.0"}


@app.get("/readyz", tags=["Health"])
def readiness_check():
    return {"status": "ready", "service": "user-service"}


@app.get("/api/v1/users", response_model=List[UserResponse], tags=["Users"])
def get_users():
    return repo.list_users()


@app.get("/api/v1/users/{user_id}", response_model=UserResponse, tags=["Users"])
def get_user(user_id: str):
    user = repo.get_by_id(user_id)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"User '{user_id}' not found",
        )
    return user


@app.post("/api/v1/users", response_model=UserResponse, status_code=status.HTTP_201_CREATED, tags=["Users"])
def create_user(user_in: UserCreate):
    return repo.create(user_in)


if __name__ == "__main__":
    import os
    import uvicorn
    port = int(os.environ.get("PORT", "8080"))
    uvicorn.run(app, host="0.0.0.0", port=port)
