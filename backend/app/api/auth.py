from typing import Any

from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse

from app.schemas.user import UserLogin, UserRegister, UserUpdate
from app.services import auth_service
from app.utils.responses import success_response
from app.utils.security import get_current_user_id

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post(
    "/register",
    summary="Sign up",
    description="Create a new user account.",
    response_model=dict,
    status_code=201,
)
def register(payload: UserRegister) -> dict[str, Any]:
    result, error = auth_service.register_user(payload)
    if error:
        return JSONResponse(
            status_code=409,
            content={"success": False, "message": error, "data": None},
        )
    return success_response("Account created successfully", result)


@router.post(
    "/login",
    summary="Log in",
    description="Authenticate with email and password.",
    response_model=dict,
)
def login(payload: UserLogin) -> dict[str, Any]:
    result, error = auth_service.login_user(payload)
    if error:
        return JSONResponse(
            status_code=401,
            content={"success": False, "message": error, "data": None},
        )
    return success_response("Login successful", result)


@router.get(
    "/me",
    summary="Get current user",
    description="Return the authenticated user's profile.",
    response_model=dict,
)
def get_me(user_id: str = Depends(get_current_user_id)) -> dict[str, Any]:
    user = auth_service.get_user_profile(user_id)
    if not user:
        return JSONResponse(
            status_code=404,
            content={"success": False, "message": "User not found", "data": None},
        )
    return success_response("Profile retrieved successfully", user)


@router.put(
    "/me",
    summary="Update profile",
    description="Update the authenticated user's profile.",
    response_model=dict,
)
def update_me(
    payload: UserUpdate,
    user_id: str = Depends(get_current_user_id),
) -> dict[str, Any]:
    user, error = auth_service.update_user_profile(user_id, payload)
    if error:
        status = 404 if "not found" in error else 409
        return JSONResponse(
            status_code=status,
            content={"success": False, "message": error, "data": None},
        )
    return success_response("Profile updated successfully", user)
