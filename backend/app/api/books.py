from typing import Any

from fastapi import APIRouter, File, HTTPException, Query, UploadFile
from fastapi.responses import JSONResponse

from app.schemas.book import BookCreate, BookResponse, BookUpdate
from app.services import book_service
from app.utils.responses import success_response

router = APIRouter(prefix="/books", tags=["Books"])


@router.get(
    "",
    summary="Get all books",
    description="Retrieve all books with optional search, filter, and pagination.",
    response_model=dict,
)
def get_all_books(
    page: int = Query(1, ge=1, description="Page number"),
    limit: int = Query(10, ge=1, le=100, description="Items per page"),
    title: str | None = Query(None, description="Search by title"),
    author: str | None = Query(None, description="Search by author"),
    isbn: str | None = Query(None, description="Search by ISBN"),
    publisher: str | None = Query(None, description="Search by publisher"),
    category_id: str | None = Query(None, description="Filter by category ID"),
    availability: str | None = Query(
        None, description="Filter by availability: available or unavailable"
    ),
) -> dict[str, Any]:
    if availability and availability not in ("available", "unavailable"):
        raise HTTPException(
            status_code=400,
            detail="availability must be 'available' or 'unavailable'",
        )
    data = book_service.get_all_books(
        page=page,
        limit=limit,
        title=title,
        author=author,
        isbn=isbn,
        publisher=publisher,
        category_id=category_id,
        availability=availability,
    )
    return success_response("Books retrieved successfully", data)


@router.get(
    "/{book_id}",
    summary="Get book by ID",
    description="Retrieve a single book by its unique ID.",
    response_model=dict,
)
def get_book(book_id: str) -> dict[str, Any]:
    book = book_service.get_book_by_id(book_id)
    if not book:
        return JSONResponse(
            status_code=404,
            content={"success": False, "message": "Book not found", "data": None},
        )
    return success_response("Book retrieved successfully", book)


@router.post(
    "",
    summary="Create a book",
    description="Add a new book to the library.",
    response_model=dict,
    status_code=201,
)
def create_book(payload: BookCreate) -> dict[str, Any]:
    book, error = book_service.create_book(payload)
    if error:
        status = 404 if "Category" in error else 409 if "ISBN" in error else 400
        return JSONResponse(
            status_code=status,
            content={"success": False, "message": error, "data": None},
        )
    return success_response("Book created successfully", book)


@router.put(
    "/{book_id}",
    summary="Update a book",
    description="Update an existing book by ID.",
    response_model=dict,
)
def update_book(book_id: str, payload: BookUpdate) -> dict[str, Any]:
    book, error = book_service.update_book(book_id, payload)
    if error:
        status = 404 if "not found" in error else 409 if "ISBN" in error else 400
        return JSONResponse(
            status_code=status,
            content={"success": False, "message": error, "data": None},
        )
    return success_response("Book updated successfully", book)


@router.delete(
    "/{book_id}",
    summary="Delete a book",
    description="Remove a book from the library.",
    response_model=dict,
)
def delete_book(book_id: str) -> dict[str, Any]:
    success, error = book_service.delete_book(book_id)
    if not success:
        status = 404 if "not found" in error else 400
        return JSONResponse(
            status_code=status,
            content={"success": False, "message": error, "data": None},
        )
    return success_response("Book deleted successfully", None)


@router.post(
    "/{book_id}/cover",
    summary="Upload book cover image",
    description="Upload a cover image for a book (JPEG, PNG, WebP, or GIF, max 5 MB).",
    response_model=dict,
)
async def upload_book_cover(book_id: str, file: UploadFile = File(...)) -> dict[str, Any]:
    if not file.content_type:
        return JSONResponse(
            status_code=400,
            content={"success": False, "message": "File content type is required", "data": None},
        )

    content = await file.read()
    book, error = await book_service.upload_book_cover(
        book_id,
        content,
        file.content_type,
        file.filename or "cover",
    )
    if error:
        status = 404 if "not found" in error else 400
        return JSONResponse(
            status_code=status,
            content={"success": False, "message": error, "data": None},
        )
    return success_response("Cover image uploaded successfully", book)


@router.post(
    "/{book_id}/pdf",
    summary="Upload book PDF",
    description="Upload a PDF document for a book (max 20 MB).",
    response_model=dict,
)
async def upload_book_pdf(book_id: str, file: UploadFile = File(...)) -> dict[str, Any]:
    if not file.content_type:
        return JSONResponse(
            status_code=400,
            content={"success": False, "message": "File content type is required", "data": None},
        )

    content = await file.read()
    book, error = await book_service.upload_book_pdf(
        book_id,
        content,
        file.content_type,
        file.filename or "document.pdf",
    )
    if error:
        status = 404 if "not found" in error else 400
        return JSONResponse(
            status_code=status,
            content={"success": False, "message": error, "data": None},
        )
    return success_response("PDF uploaded successfully", book)
