from typing import Any

from app.services.book_service import _get_all_books
from app.services.borrow_service import _get_all_records, _sync_overdue_status
from app.services.category_service import _get_all_categories
from app.services.member_service import _get_all_members
def get_dashboard_stats() -> dict[str, Any]:
    books = _get_all_books()
    members = _get_all_members()
    categories = _get_all_categories()
    records = [_sync_overdue_status(r.copy()) for r in _get_all_records()]

    total_books = sum(b["quantity"] for b in books)
    available_books = sum(b["available_quantity"] for b in books)
    borrowed_books = total_books - available_books
    returned_books = sum(1 for r in records if r["status"] == "returned")
    overdue_books = sum(1 for r in records if r["status"] == "overdue")

    return {
        "total_books": total_books,
        "total_members": len(members),
        "borrowed_books": borrowed_books,
        "available_books": available_books,
        "returned_books": returned_books,
        "overdue_books": overdue_books,
        "categories_count": len(categories),
    }
