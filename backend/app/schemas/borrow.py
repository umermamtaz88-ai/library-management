from pydantic import BaseModel, Field, field_validator


class BorrowCreate(BaseModel):
    member_id: str = Field(..., min_length=1, description="Member ID")
    book_id: str = Field(..., min_length=1, description="Book ID")
    due_date: str = Field(..., description="Due date (YYYY-MM-DD)")

    @field_validator("due_date")
    @classmethod
    def validate_due_date(cls, value: str) -> str:
        from datetime import date

        try:
            date.fromisoformat(value)
        except ValueError as exc:
            raise ValueError("Invalid due_date format. Use YYYY-MM-DD.") from exc
        return value


class BorrowUpdate(BaseModel):
    due_date: str | None = Field(None, description="Updated due date (YYYY-MM-DD)")
    status: str | None = Field(None, description="Borrow status")

    @field_validator("due_date")
    @classmethod
    def validate_due_date(cls, value: str | None) -> str | None:
        if value is None:
            return None
        from datetime import date

        try:
            date.fromisoformat(value)
        except ValueError as exc:
            raise ValueError("Invalid due_date format. Use YYYY-MM-DD.") from exc
        return value

    @field_validator("status")
    @classmethod
    def validate_status(cls, value: str | None) -> str | None:
        if value is not None and value not in ("borrowed", "returned", "overdue"):
            raise ValueError("Status must be borrowed, returned, or overdue.")
        return value


class BorrowResponse(BaseModel):
    borrow_id: str
    member_id: str
    book_id: str
    borrow_date: str
    due_date: str
    return_date: str | None
    status: str
    fine: float


class ReturnBookResponse(BaseModel):
    borrow_id: str
    member_id: str
    book_id: str
    borrow_date: str
    due_date: str
    return_date: str
    status: str
    fine: float
    late_days: int
