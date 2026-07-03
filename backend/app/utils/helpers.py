from datetime import date, datetime, timezone
from math import ceil
from typing import Any, TypeVar

from app.utils.responses import PaginationMeta

T = TypeVar("T")


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


def utc_now_iso() -> str:
    return utc_now().isoformat()


def today_date() -> date:
    return date.today()


def today_iso() -> str:
    return today_date().isoformat()


def parse_date(value: str) -> date:
    return date.fromisoformat(value)


def paginate(
    items: list[T], page: int = 1, limit: int = 10
) -> tuple[list[T], PaginationMeta]:
    page = max(page, 1)
    limit = max(limit, 1)
    total_items = len(items)
    total_pages = ceil(total_items / limit) if total_items > 0 else 0
    start = (page - 1) * limit
    end = start + limit
    paginated = items[start:end]
    meta = PaginationMeta(
        total_items=total_items,
        total_pages=total_pages,
        current_page=page,
        has_next=page < total_pages,
        has_previous=page > 1 and total_pages > 0,
    )
    return paginated, meta


def paginated_result(
    items: list[T], page: int = 1, limit: int = 10
) -> dict[str, Any]:
    paginated, meta = paginate(items, page, limit)
    return {"items": paginated, "pagination": meta.model_dump()}
