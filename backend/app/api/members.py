from typing import Any

from fastapi import APIRouter, Query
from fastapi.responses import JSONResponse

from app.schemas.member import MemberCreate, MemberUpdate
from app.services import member_service
from app.utils.responses import success_response

router = APIRouter(prefix="/members", tags=["Members"])


@router.get(
    "",
    summary="Get all members",
    description="Retrieve all library members with optional search, filter, and pagination.",
    response_model=dict,
)
def get_all_members(
    page: int = Query(1, ge=1, description="Page number"),
    limit: int = Query(10, ge=1, le=100, description="Items per page"),
    name: str | None = Query(None, description="Search by member name"),
    email: str | None = Query(None, description="Search by email"),
    active: bool | None = Query(None, description="Filter by active status"),
    membership_type: str | None = Query(None, description="Filter by membership type"),
) -> dict[str, Any]:
    data = member_service.get_all_members(
        page=page,
        limit=limit,
        name=name,
        email=email,
        active=active,
        membership_type=membership_type,
    )
    return success_response("Members retrieved successfully", data)


@router.get(
    "/{member_id}",
    summary="Get member by ID",
    description="Retrieve a single member by their unique ID.",
    response_model=dict,
)
def get_member(member_id: str) -> dict[str, Any]:
    member = member_service.get_member_by_id(member_id)
    if not member:
        return JSONResponse(
            status_code=404,
            content={"success": False, "message": "Member not found", "data": None},
        )
    return success_response("Member retrieved successfully", member)


@router.post(
    "",
    summary="Create a member",
    description="Register a new library member.",
    response_model=dict,
    status_code=201,
)
def create_member(payload: MemberCreate) -> dict[str, Any]:
    member, error = member_service.create_member(payload)
    if error:
        return JSONResponse(
            status_code=409,
            content={"success": False, "message": error, "data": None},
        )
    return success_response("Member created successfully", member)


@router.put(
    "/{member_id}",
    summary="Update a member",
    description="Update an existing member by ID.",
    response_model=dict,
)
def update_member(member_id: str, payload: MemberUpdate) -> dict[str, Any]:
    member, error = member_service.update_member(member_id, payload)
    if error:
        status = 404 if "not found" in error else 409
        return JSONResponse(
            status_code=status,
            content={"success": False, "message": error, "data": None},
        )
    return success_response("Member updated successfully", member)


@router.delete(
    "/{member_id}",
    summary="Delete a member",
    description="Remove a member from the library.",
    response_model=dict,
)
def delete_member(member_id: str) -> dict[str, Any]:
    success, error = member_service.delete_member(member_id)
    if not success:
        status = 404 if "not found" in error else 400
        return JSONResponse(
            status_code=status,
            content={"success": False, "message": error, "data": None},
        )
    return success_response("Member deleted successfully", None)
