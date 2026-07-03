import uuid
from typing import Any

from app.schemas.member import MemberCreate, MemberUpdate
from app.utils.file_manager import read_json, write_json
from app.utils.helpers import paginated_result, today_iso, utc_now_iso
from app.utils.validators import find_duplicate

COLLECTION = "members"


def _get_all_members() -> list[dict[str, Any]]:
    return read_json(COLLECTION)


def _save_members(members: list[dict[str, Any]]) -> None:
    write_json(COLLECTION, members)


def get_member_by_id(member_id: str) -> dict[str, Any] | None:
    for member in _get_all_members():
        if member["member_id"] == member_id:
            return member
    return None


def get_all_members(
    page: int = 1,
    limit: int = 10,
    name: str | None = None,
    email: str | None = None,
    active: bool | None = None,
    membership_type: str | None = None,
) -> dict[str, Any]:
    members = _get_all_members()

    if name:
        members = [m for m in members if name.lower() in m["full_name"].lower()]
    if email:
        members = [m for m in members if email.lower() in m["email"].lower()]
    if active is not None:
        members = [m for m in members if m["active"] == active]
    if membership_type:
        members = [
            m
            for m in members
            if m["membership_type"].lower() == membership_type.lower()
        ]

    return paginated_result(members, page, limit)


def create_member(
    payload: MemberCreate,
) -> tuple[dict[str, Any] | None, str | None]:
    members = _get_all_members()

    if find_duplicate(members, "email", payload.email, id_field="member_id"):
        return None, "A member with this email already exists."

    now = utc_now_iso()
    member = {
        "member_id": str(uuid.uuid4()),
        "full_name": payload.full_name.strip(),
        "email": payload.email.strip().lower(),
        "phone": payload.phone.strip(),
        "address": payload.address.strip(),
        "membership_type": payload.membership_type.strip(),
        "joined_date": today_iso(),
        "active": payload.active,
        "created_at": now,
        "updated_at": now,
    }
    members.append(member)
    _save_members(members)
    return member, None


def update_member(
    member_id: str, payload: MemberUpdate
) -> tuple[dict[str, Any] | None, str | None]:
    members = _get_all_members()
    index = next(
        (i for i, m in enumerate(members) if m["member_id"] == member_id), None
    )

    if index is None:
        return None, "Member not found."

    member = members[index]
    updates = payload.model_dump(exclude_unset=True)

    if "email" in updates and find_duplicate(
        members, "email", updates["email"], exclude_id=member_id, id_field="member_id"
    ):
        return None, "A member with this email already exists."

    for key, value in updates.items():
        if isinstance(value, str):
            value = value.strip()
            if key == "email":
                value = value.lower()
        member[key] = value

    member["updated_at"] = utc_now_iso()
    members[index] = member
    _save_members(members)
    return member, None


def delete_member(member_id: str) -> tuple[bool, str | None]:
    if not get_member_by_id(member_id):
        return False, "Member not found."

    from app.services.borrow_service import has_active_borrow_for_member

    if has_active_borrow_for_member(member_id):
        return False, "Cannot delete member with active borrow records."

    members = [m for m in _get_all_members() if m["member_id"] != member_id]
    _save_members(members)
    return True, None
