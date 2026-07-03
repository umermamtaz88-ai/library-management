from typing import Any

from fastapi import APIRouter
from pydantic import BaseModel

from app.services import dashboard_service
from app.utils.responses import success_response

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


class DashboardStats(BaseModel):
    total_books: int
    total_members: int
    borrowed_books: int
    available_books: int
    returned_books: int
    overdue_books: int
    categories_count: int


@router.get(
    "",
    summary="Get dashboard statistics",
    description="Retrieve library overview statistics including books, members, and borrows.",
    response_model=dict,
)
def get_dashboard() -> dict[str, Any]:
    stats = dashboard_service.get_dashboard_stats()
    return success_response("Dashboard statistics retrieved successfully", stats)
