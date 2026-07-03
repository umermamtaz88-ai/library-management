import uuid
from typing import Any

from app.schemas.book import BookCreate, BookUpdate
from app.utils.file_manager import read_json, write_json
from app.utils.helpers import paginated_result, utc_now_iso
from app.utils.validators import find_duplicate, normalize_isbn

COLLECTION = "books"


def _get_all_books() -> list[dict[str, Any]]:
    return read_json(COLLECTION)


def _save_books(books: list[dict[str, Any]]) -> None:
    write_json(COLLECTION, books)


def get_book_by_id(book_id: str) -> dict[str, Any] | None:
    for book in _get_all_books():
        if book["book_id"] == book_id:
            return book
    return None


def get_all_books(
    page: int = 1,
    limit: int = 10,
    title: str | None = None,
    author: str | None = None,
    isbn: str | None = None,
    publisher: str | None = None,
    category_id: str | None = None,
    availability: str | None = None,
) -> dict[str, Any]:
    books = _get_all_books()

    if title:
        books = [b for b in books if title.lower() in b["title"].lower()]
    if author:
        books = [b for b in books if author.lower() in b["author"].lower()]
    if isbn:
        normalized = normalize_isbn(isbn)
        books = [b for b in books if normalize_isbn(b["isbn"]) == normalized]
    if publisher:
        books = [b for b in books if publisher.lower() in b["publisher"].lower()]
    if category_id:
        books = [b for b in books if b["category_id"] == category_id]
    if availability == "available":
        books = [b for b in books if b["available_quantity"] > 0]
    elif availability == "unavailable":
        books = [b for b in books if b["available_quantity"] == 0]

    return paginated_result(books, page, limit)


async def upload_book_cover(
    book_id: str, file_content: bytes, content_type: str, filename: str
) -> tuple[dict[str, Any] | None, str | None]:
    from app.utils.upload_manager import (
        ALLOWED_IMAGE_TYPES,
        MAX_COVER_SIZE_BYTES,
        cover_url_for,
        delete_cover_files,
        ensure_upload_dirs,
        get_cover_path,
    )

    book = get_book_by_id(book_id)
    if not book:
        return None, "Book not found."

    if content_type not in ALLOWED_IMAGE_TYPES:
        return None, "Invalid file type. Allowed: JPEG, PNG, WebP, GIF."

    if len(file_content) > MAX_COVER_SIZE_BYTES:
        return None, "File too large. Maximum size is 5 MB."

    extension = ALLOWED_IMAGE_TYPES[content_type]
    ensure_upload_dirs()
    delete_cover_files(book_id)

    cover_path = get_cover_path(book_id, extension)
    cover_path.write_bytes(file_content)

    books = _get_all_books()
    index = next((i for i, b in enumerate(books) if b["book_id"] == book_id), None)
    if index is None:
        return None, "Book not found."

    book = books[index]
    book["cover_image"] = cover_url_for(book_id, extension)
    book["updated_at"] = utc_now_iso()
    books[index] = book
    _save_books(books)
    return book, None


async def upload_book_pdf(
    book_id: str, file_content: bytes, content_type: str, filename: str
) -> tuple[dict[str, Any] | None, str | None]:
    from app.utils.upload_manager import (
        ALLOWED_PDF_TYPES,
        MAX_PDF_SIZE_BYTES,
        delete_pdf_files,
        ensure_upload_dirs,
        get_pdf_path,
        pdf_url_for,
    )

    book = get_book_by_id(book_id)
    if not book:
        return None, "Book not found."

    if content_type not in ALLOWED_PDF_TYPES:
        return None, "Invalid file type. Only PDF files are allowed."

    if len(file_content) > MAX_PDF_SIZE_BYTES:
        return None, "File too large. Maximum size is 20 MB."

    extension = ALLOWED_PDF_TYPES[content_type]
    ensure_upload_dirs()
    delete_pdf_files(book_id)

    pdf_path = get_pdf_path(book_id, extension)
    pdf_path.write_bytes(file_content)

    books = _get_all_books()
    index = next((i for i, b in enumerate(books) if b["book_id"] == book_id), None)
    if index is None:
        return None, "Book not found."

    book = books[index]
    book["pdf_file"] = pdf_url_for(book_id, extension)
    book["pdf_filename"] = filename
    book["updated_at"] = utc_now_iso()
    books[index] = book
    _save_books(books)
    return book, None


def create_book(payload: BookCreate) -> tuple[dict[str, Any] | None, str | None]:
    books = _get_all_books()

    if find_duplicate(books, "isbn", payload.isbn, id_field="book_id"):
        return None, "A book with this ISBN already exists."

    from app.services.category_service import get_category_by_id

    if not get_category_by_id(payload.category_id):
        return None, "Category not found."

    now = utc_now_iso()
    book = {
        "book_id": str(uuid.uuid4()),
        "title": payload.title.strip(),
        "author": payload.author.strip(),
        "isbn": payload.isbn,
        "category_id": payload.category_id,
        "publisher": payload.publisher.strip(),
        "publication_year": payload.publication_year,
        "quantity": payload.quantity,
        "available_quantity": payload.quantity,
        "shelf": payload.shelf.strip(),
        "language": payload.language.strip(),
        "pages": payload.pages,
        "cover_image": None,
        "pdf_file": None,
        "pdf_filename": None,
        "created_at": now,
        "updated_at": now,
    }
    books.append(book)
    _save_books(books)
    return book, None


def update_book(
    book_id: str, payload: BookUpdate
) -> tuple[dict[str, Any] | None, str | None]:
    books = _get_all_books()
    index = next((i for i, b in enumerate(books) if b["book_id"] == book_id), None)

    if index is None:
        return None, "Book not found."

    book = books[index]
    updates = payload.model_dump(exclude_unset=True)

    if "isbn" in updates and find_duplicate(
        books, "isbn", updates["isbn"], exclude_id=book_id, id_field="book_id"
    ):
        return None, "A book with this ISBN already exists."

    if "category_id" in updates:
        from app.services.category_service import get_category_by_id

        if not get_category_by_id(updates["category_id"]):
            return None, "Category not found."

    if "quantity" in updates:
        borrowed = book["quantity"] - book["available_quantity"]
        new_quantity = updates["quantity"]
        if new_quantity < borrowed:
            return None, (
                f"Cannot reduce quantity below borrowed count ({borrowed} copies borrowed)."
            )
        book["quantity"] = new_quantity
        book["available_quantity"] = new_quantity - borrowed
        updates.pop("quantity")

    for key, value in updates.items():
        if isinstance(value, str):
            value = value.strip()
        book[key] = value

    book["updated_at"] = utc_now_iso()
    books[index] = book
    _save_books(books)
    return book, None


def delete_book(book_id: str) -> tuple[bool, str | None]:
    books = _get_all_books()
    book = get_book_by_id(book_id)
    if not book:
        return False, "Book not found."

    borrowed = book["quantity"] - book["available_quantity"]
    if borrowed > 0:
        return False, "Cannot delete a book with active borrow records."

    from app.services.borrow_service import has_active_borrow_for_book

    if has_active_borrow_for_book(book_id):
        return False, "Cannot delete a book with active borrow records."

    books = [b for b in books if b["book_id"] != book_id]
    _save_books(books)

    from app.utils.upload_manager import delete_cover_files, delete_pdf_files

    delete_cover_files(book_id)
    delete_pdf_files(book_id)
    return True, None
