import uuid
from typing import Any

from app.schemas.borrow import BorrowCreate, BorrowUpdate
from app.utils.file_manager import read_json, write_json
from app.utils.helpers import paginated_result, parse_date, today_date, today_iso, utc_now_iso

COLLECTION = "borrow_records"
FINE_PER_DAY = 1.0


def _get_all_records() -> list[dict[str, Any]]:
    return read_json(COLLECTION)


def _save_records(records: list[dict[str, Any]]) -> None:
    write_json(COLLECTION, records)


def _sync_overdue_status(record: dict[str, Any]) -> dict[str, Any]:
    if record["status"] == "borrowed" and parse_date(record["due_date"]) < today_date():
        record["status"] = "overdue"
    return record


def _sync_all_overdue() -> None:
    records = _get_all_records()
    changed = False
    for i, record in enumerate(records):
        updated = _sync_overdue_status(record.copy())
        if updated["status"] != record["status"]:
            records[i] = updated
            changed = True
    if changed:
        _save_records(records)


def get_borrow_by_id(borrow_id: str) -> dict[str, Any] | None:
    _sync_all_overdue()
    for record in _get_all_records():
        if record["borrow_id"] == borrow_id:
            return _sync_overdue_status(record.copy())
    return None


def has_active_borrow_for_book(book_id: str) -> bool:
    _sync_all_overdue()
    return any(
        r["book_id"] == book_id and r["status"] in ("borrowed", "overdue")
        for r in _get_all_records()
    )


def has_active_borrow_for_member(member_id: str) -> bool:
    _sync_all_overdue()
    return any(
        r["member_id"] == member_id and r["status"] in ("borrowed", "overdue")
        for r in _get_all_records()
    )


def get_all_borrows(
    page: int = 1,
    limit: int = 10,
    status: str | None = None,
) -> dict[str, Any]:
    _sync_all_overdue()
    records = [_sync_overdue_status(r.copy()) for r in _get_all_records()]

    if status == "borrowed":
        records = [r for r in records if r["status"] in ("borrowed", "overdue")]
    elif status == "returned":
        records = [r for r in records if r["status"] == "returned"]
    elif status == "overdue":
        records = [r for r in records if r["status"] == "overdue"]

    return paginated_result(records, page, limit)


def calculate_fine(due_date: str, return_date: str | None = None) -> tuple[float, int]:
    due = parse_date(due_date)
    returned = parse_date(return_date) if return_date else today_date()
    late_days = max((returned - due).days, 0)
    fine = round(late_days * FINE_PER_DAY, 2)
    return fine, late_days


def create_borrow(
    payload: BorrowCreate,
) -> tuple[dict[str, Any] | None, str | None]:
    from app.services.book_service import get_book_by_id, _get_all_books, _save_books
    from app.services.member_service import get_member_by_id

    member = get_member_by_id(payload.member_id)
    if not member:
        return None, "Member not found."

    if not member["active"]:
        return None, "Member is not active."

    book = get_book_by_id(payload.book_id)
    if not book:
        return None, "Book not found."

    if book["available_quantity"] <= 0:
        return None, "No copies available for this book."

    due = parse_date(payload.due_date)
    if due < today_date():
        return None, "Due date cannot be in the past."

    books = _get_all_books()
    for i, b in enumerate(books):
        if b["book_id"] == payload.book_id:
            books[i]["available_quantity"] -= 1
            books[i]["updated_at"] = utc_now_iso()
            break
    _save_books(books)

    record = {
        "borrow_id": str(uuid.uuid4()),
        "member_id": payload.member_id,
        "book_id": payload.book_id,
        "borrow_date": today_iso(),
        "due_date": payload.due_date,
        "return_date": None,
        "status": "borrowed",
        "fine": 0.0,
    }
    records = _get_all_records()
    records.append(record)
    _save_records(records)
    return record, None


def update_borrow(
    borrow_id: str, payload: BorrowUpdate
) -> tuple[dict[str, Any] | None, str | None]:
    records = _get_all_records()
    index = next(
        (i for i, r in enumerate(records) if r["borrow_id"] == borrow_id), None
    )

    if index is None:
        return None, "Borrow record not found."

    record = records[index]
    updates = payload.model_dump(exclude_unset=True)

    if record["status"] == "returned" and updates:
        return None, "Cannot update a returned borrow record."

    if "due_date" in updates:
        due = parse_date(updates["due_date"])
        if due < parse_date(record["borrow_date"]):
            return None, "Due date cannot be before borrow date."
        record["due_date"] = updates["due_date"]

    if "status" in updates:
        record["status"] = updates["status"]

    record = _sync_overdue_status(record)
    records[index] = record
    _save_records(records)
    return record, None


def return_book(borrow_id: str) -> tuple[dict[str, Any] | None, str | None]:
    from app.services.book_service import _get_all_books, _save_books

    records = _get_all_records()
    index = next(
        (i for i, r in enumerate(records) if r["borrow_id"] == borrow_id), None
    )

    if index is None:
        return None, "Borrow record not found."

    record = records[index]

    if record["status"] == "returned":
        return None, "Book has already been returned."

    return_date = today_iso()
    fine, late_days = calculate_fine(record["due_date"], return_date)

    books = _get_all_books()
    for i, book in enumerate(books):
        if book["book_id"] == record["book_id"]:
            books[i]["available_quantity"] += 1
            books[i]["updated_at"] = utc_now_iso()
            break
    _save_books(books)

    record["return_date"] = return_date
    record["status"] = "returned"
    record["fine"] = fine
    records[index] = record
    _save_records(records)

    result = {**record, "late_days": late_days}
    return result, None


def delete_borrow(borrow_id: str) -> tuple[bool, str | None]:
    records = _get_all_records()
    record = get_borrow_by_id(borrow_id)
    if not record:
        return False, "Borrow record not found."

    if record["status"] in ("borrowed", "overdue"):
        return False, "Cannot delete an active borrow record. Return the book first."

    records = [r for r in records if r["borrow_id"] != borrow_id]
    _save_records(records)
    return True, None
