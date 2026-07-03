from typing import Any

from fastapi import APIRouter, Query
from fastapi.responses import JSONResponse

from app.schemas.borrow import BorrowCreate, BorrowUpdate
from app.services import borrow_service
from app.utils.responses import success_response

router = APIRouter(prefix="/borrow", tags=["Borrow Records"])


@router.get(
    "",
    summary="Get all borrow records",
    description="Retrieve all borrow records with optional status filter and pagination.",
    response_model=dict,
)
def get_all_borrows(
    page: int = Query(1, ge=1, description="Page number"),
    limit: int = Query(10, ge=1, le=100, description="Items per page"),
    status: str | None = Query(
        None, description="Filter by status: borrowed, returned, or overdue"
    ),
) -> dict[str, Any]:
    if status and status not in ("borrowed", "returned", "overdue"):
        return JSONResponse(
            status_code=400,
            content={
                "success": False,
                "message": "status must be borrowed, returned, or overdue",
                "data": None,
            },
        )
    data = borrow_service.get_all_borrows(page=page, limit=limit, status=status)
    return success_response("Borrow records retrieved successfully", data)


@router.get(
    "/{borrow_id}",
    summary="Get borrow record by ID",
    description="Retrieve a single borrow record by its unique ID.",
    response_model=dict,
)
def get_borrow(borrow_id: str) -> dict[str, Any]:
    record = borrow_service.get_borrow_by_id(borrow_id)
    if not record:
        return JSONResponse(
            status_code=404,
            content={
                "success": False,
                "message": "Borrow record not found",
                "data": None,
            },
        )
    return success_response("Borrow record retrieved successfully", record)


@router.post(
    "",
    summary="Borrow a book",
    description="Create a borrow record and decrease available book quantity.",
    response_model=dict,
    status_code=201,
)
def borrow_book(payload: BorrowCreate) -> dict[str, Any]:
    record, error = borrow_service.create_borrow(payload)
    if error:
        if "not found" in error:
            status = 404
        elif "not active" in error or "available" in error or "past" in error:
            status = 400
        else:
            status = 400
        return JSONResponse(
            status_code=status,
            content={"success": False, "message": error, "data": None},
        )
    return success_response("Book borrowed successfully", record)


@router.put(
    "/{borrow_id}",
    summary="Update a borrow record",
    description="Update due date or status of an active borrow record.",
    response_model=dict,
)
def update_borrow(borrow_id: str, payload: BorrowUpdate) -> dict[str, Any]:
    record, error = borrow_service.update_borrow(borrow_id, payload)
    if error:
        status = 404 if "not found" in error else 400
        return JSONResponse(
            status_code=status,
            content={"success": False, "message": error, "data": None},
        )
    return success_response("Borrow record updated successfully", record)


@router.post(
    "/{borrow_id}/return",
    summary="Return a borrowed book",
    description="Return a borrowed book, restore available quantity, and calculate fine.",
    response_model=dict,
)
def return_book(borrow_id: str) -> dict[str, Any]:
    result, error = borrow_service.return_book(borrow_id)
    if error:
        status = 404 if "not found" in error else 400
        return JSONResponse(
            status_code=status,
            content={"success": False, "message": error, "data": None},
        )
    return success_response("Book returned successfully", result)


@router.delete(
    "/{borrow_id}",
    summary="Delete a borrow record",
    description="Delete a returned borrow record.",
    response_model=dict,
)
def delete_borrow(borrow_id: str) -> dict[str, Any]:
    success, error = borrow_service.delete_borrow(borrow_id)
    if not success:
        status = 404 if "not found" in error else 400
        return JSONResponse(
            status_code=status,
            content={"success": False, "message": error, "data": None},
        )
    return success_response("Borrow record deleted successfully", None)
