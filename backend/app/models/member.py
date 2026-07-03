from pydantic import BaseModel


class Member(BaseModel):
    member_id: str
    full_name: str
    email: str
    phone: str
    address: str
    membership_type: str
    joined_date: str
    active: bool
    created_at: str
    updated_at: str
