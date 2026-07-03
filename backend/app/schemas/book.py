from pydantic import BaseModel, Field, field_validator

from app.utils.validators import (
    normalize_isbn,
    validate_isbn,
    validate_positive_quantity,
)


class BookCreate(BaseModel):
    title: str = Field(..., min_length=1, description="Book title")
    author: str = Field(..., min_length=1, description="Book author")
    isbn: str = Field(..., min_length=1, description="ISBN-10 or ISBN-13")
    category_id: str = Field(..., min_length=1, description="Category ID")
    publisher: str = Field(..., min_length=1, description="Publisher name")
    publication_year: int = Field(..., ge=1000, le=2100, description="Year published")
    quantity: int = Field(..., ge=1, description="Total copies")
    shelf: str = Field(..., min_length=1, description="Shelf location")
    language: str = Field(..., min_length=1, description="Book language")
    pages: int = Field(..., ge=1, description="Number of pages")

    @field_validator("isbn")
    @classmethod
    def validate_isbn_format(cls, value: str) -> str:
        if not validate_isbn(value):
            raise ValueError("Invalid ISBN format. Must be 10 or 13 digits.")
        return normalize_isbn(value)

    @field_validator("quantity")
    @classmethod
    def validate_quantity(cls, value: int) -> int:
        if not validate_positive_quantity(value):
            raise ValueError("Quantity must be a positive integer.")
        return value


class BookUpdate(BaseModel):
    title: str | None = Field(None, min_length=1)
    author: str | None = Field(None, min_length=1)
    isbn: str | None = Field(None, min_length=1)
    category_id: str | None = Field(None, min_length=1)
    publisher: str | None = Field(None, min_length=1)
    publication_year: int | None = Field(None, ge=1000, le=2100)
    quantity: int | None = Field(None, ge=1)
    shelf: str | None = Field(None, min_length=1)
    language: str | None = Field(None, min_length=1)
    pages: int | None = Field(None, ge=1)

    @field_validator("isbn")
    @classmethod
    def validate_isbn_format(cls, value: str | None) -> str | None:
        if value is not None and not validate_isbn(value):
            raise ValueError("Invalid ISBN format. Must be 10 or 13 digits.")
        return normalize_isbn(value) if value else None


class BookResponse(BaseModel):
    book_id: str
    title: str
    author: str
    isbn: str
    category_id: str
    publisher: str
    publication_year: int
    quantity: int
    available_quantity: int
    shelf: str
    language: str
    pages: int
    cover_image: str | None = None
    pdf_file: str | None = None
    pdf_filename: str | None = None
    created_at: str
    updated_at: str
