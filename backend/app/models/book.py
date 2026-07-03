from pydantic import BaseModel, Field


class Book(BaseModel):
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
    created_at: str
    updated_at: str
