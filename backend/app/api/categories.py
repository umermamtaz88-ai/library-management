from typing import Any

from fastapi import APIRouter, Query
from fastapi.responses import JSONResponse

from app.schemas.category import CategoryCreate, CategoryUpdate
from app.services import category_service
from app.utils.responses import success_response

router = APIRouter(prefix="/categories", tags=["Categories"])


@router.get(
    "",
    summary="Get all categories",
    description="Retrieve all book categories with pagination.",
    response_model=dict,
)
def get_all_categories(
    page: int = Query(1, ge=1, description="Page number"),
    limit: int = Query(10, ge=1, le=100, description="Items per page"),
) -> dict[str, Any]:
    data = category_service.get_all_categories(page=page, limit=limit)
    return success_response("Categories retrieved successfully", data)


@router.get(
    "/{category_id}",
    summary="Get category by ID",
    description="Retrieve a single category by its unique ID.",
    response_model=dict,
)
def get_category(category_id: str) -> dict[str, Any]:
    category = category_service.get_category_by_id(category_id)
    if not category:
        return JSONResponse(
            status_code=404,
            content={"success": False, "message": "Category not found", "data": None},
        )
    return success_response("Category retrieved successfully", category)


@router.post(
    "",
    summary="Create a category",
    description="Add a new book category.",
    response_model=dict,
    status_code=201,
)
def create_category(payload: CategoryCreate) -> dict[str, Any]:
    category, error = category_service.create_category(payload)
    if error:
        return JSONResponse(
            status_code=409,
            content={"success": False, "message": error, "data": None},
        )
    return success_response("Category created successfully", category)


@router.put(
    "/{category_id}",
    summary="Update a category",
    description="Update an existing category by ID.",
    response_model=dict,
)
def update_category(category_id: str, payload: CategoryUpdate) -> dict[str, Any]:
    category, error = category_service.update_category(category_id, payload)
    if error:
        status = 404 if "not found" in error else 409
        return JSONResponse(
            status_code=status,
            content={"success": False, "message": error, "data": None},
        )
    return success_response("Category updated successfully", category)


@router.delete(
    "/{category_id}",
    summary="Delete a category",
    description="Remove a category from the library.",
    response_model=dict,
)
def delete_category(category_id: str) -> dict[str, Any]:
    success, error = category_service.delete_category(category_id)
    if not success:
        status = 404 if "not found" in error else 400
        return JSONResponse(
            status_code=status,
            content={"success": False, "message": error, "data": None},
        )
    return success_response("Category deleted successfully", None)
