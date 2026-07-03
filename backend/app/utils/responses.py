from typing import Any, Generic, Optional, TypeVar

from pydantic import BaseModel

T = TypeVar("T")


class APIResponse(BaseModel, Generic[T]):
    success: bool
    message: str
    data: Optional[T] = None


class PaginationMeta(BaseModel):
    total_items: int
    total_pages: int
    current_page: int
    has_next: bool
    has_previous: bool


class PaginatedData(BaseModel, Generic[T]):
    items: list[T]
    pagination: PaginationMeta


def success_response(
    message: str, data: Any = None
) -> dict[str, Any]:
    return {"success": True, "message": message, "data": data}


def error_response(message: str, data: Any = None) -> dict[str, Any]:
    return {"success": False, "message": message, "data": data}
