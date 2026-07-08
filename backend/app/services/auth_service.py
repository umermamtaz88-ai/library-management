import uuid
from typing import Any

from app.schemas.user import UserLogin, UserRegister, UserUpdate
from app.utils.file_manager import read_json, write_json
from app.utils.helpers import utc_now_iso
from app.utils.security import (
    create_access_token,
    hash_password,
    verify_password,
)

COLLECTION = "users"


def _get_all_users() -> list[dict[str, Any]]:
    return read_json(COLLECTION)


def _save_users(users: list[dict[str, Any]]) -> None:
    write_json(COLLECTION, users)


def _public_user(user: dict[str, Any]) -> dict[str, Any]:
    return {
        "user_id": user["user_id"],
        "full_name": user["full_name"],
        "email": user["email"],
        "role": user["role"],
        "created_at": user["created_at"],
        "updated_at": user["updated_at"],
    }


def get_user_by_id(user_id: str) -> dict[str, Any] | None:
    for user in _get_all_users():
        if user["user_id"] == user_id:
            return user
    return None


def get_user_by_email(email: str) -> dict[str, Any] | None:
    normalized = email.strip().lower()
    for user in _get_all_users():
        if user["email"] == normalized:
            return user
    return None


def register_user(
    payload: UserRegister,
) -> tuple[dict[str, Any] | None, str | None]:
    users = _get_all_users()
    email = payload.email.strip().lower()

    if any(u["email"] == email for u in users):
        return None, "An account with this email already exists."

    now = utc_now_iso()
    role = "admin" if len(users) == 0 else "librarian"

    user = {
        "user_id": str(uuid.uuid4()),
        "full_name": payload.full_name.strip(),
        "email": email,
        "password_hash": hash_password(payload.password),
        "role": role,
        "created_at": now,
        "updated_at": now,
    }
    users.append(user)
    _save_users(users)

    token = create_access_token(user["user_id"], user["email"], user["role"])
    return {
        "user": _public_user(user),
        "access_token": token,
        "token_type": "bearer",
    }, None


def login_user(payload: UserLogin) -> tuple[dict[str, Any] | None, str | None]:
    user = get_user_by_email(payload.email)
    if not user or not verify_password(payload.password, user["password_hash"]):
        return None, "Invalid email or password."

    token = create_access_token(user["user_id"], user["email"], user["role"])
    return {
        "user": _public_user(user),
        "access_token": token,
        "token_type": "bearer",
    }, None


def get_user_profile(user_id: str) -> dict[str, Any] | None:
    user = get_user_by_id(user_id)
    if not user:
        return None
    return _public_user(user)


def update_user_profile(
    user_id: str, payload: UserUpdate
) -> tuple[dict[str, Any] | None, str | None]:
    users = _get_all_users()
    index = next((i for i, u in enumerate(users) if u["user_id"] == user_id), None)
    if index is None:
        return None, "User not found."

    user = users[index]
    updates = payload.model_dump(exclude_unset=True)

    if "email" in updates:
        email = updates["email"].strip().lower()
        if any(u["email"] == email and u["user_id"] != user_id for u in users):
            return None, "An account with this email already exists."
        user["email"] = email

    if "full_name" in updates:
        user["full_name"] = updates["full_name"].strip()

    user["updated_at"] = utc_now_iso()
    users[index] = user
    _save_users(users)
    return _public_user(user), None
