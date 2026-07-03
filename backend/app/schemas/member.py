from pydantic import BaseModel, EmailStr, Field, field_validator

from app.utils.validators import validate_email


class MemberCreate(BaseModel):
    full_name: str = Field(..., min_length=1, description="Member full name")
    email: EmailStr = Field(..., description="Member email address")
    phone: str = Field(..., min_length=1, description="Phone number")
    address: str = Field(..., min_length=1, description="Home address")
    membership_type: str = Field(
        ..., min_length=1, description="Membership type (e.g. standard, premium)"
    )
    active: bool = Field(default=True, description="Whether the member is active")

    @field_validator("email")
    @classmethod
    def validate_email_format(cls, value: str) -> str:
        if not validate_email(value):
            raise ValueError("Invalid email format.")
        return value.strip().lower()


class MemberUpdate(BaseModel):
    full_name: str | None = Field(None, min_length=1)
    email: EmailStr | None = None
    phone: str | None = Field(None, min_length=1)
    address: str | None = Field(None, min_length=1)
    membership_type: str | None = Field(None, min_length=1)
    active: bool | None = None

    @field_validator("email")
    @classmethod
    def validate_email_format(cls, value: str | None) -> str | None:
        if value is not None and not validate_email(value):
            raise ValueError("Invalid email format.")
        return value.strip().lower() if value else None


class MemberResponse(BaseModel):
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
