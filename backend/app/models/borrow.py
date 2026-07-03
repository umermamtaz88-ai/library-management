from pydantic import BaseModel


class BorrowRecord(BaseModel):
    borrow_id: str
    member_id: str
    book_id: str
    borrow_date: str
    due_date: str
    return_date: str | None = None
    status: str
    fine: float
