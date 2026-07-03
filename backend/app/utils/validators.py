import re
from typing import Optional

EMAIL_PATTERN = re.compile(r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$")
ISBN_PATTERN = re.compile(r"^(?:\d{10}|\d{13})$")


def validate_email(email: str) -> bool:
    return bool(EMAIL_PATTERN.match(email.strip()))


def validate_isbn(isbn: str) -> bool:
    cleaned = re.sub(r"[-\s]", "", isbn.strip())
    return bool(ISBN_PATTERN.match(cleaned))


def normalize_isbn(isbn: str) -> str:
    return re.sub(r"[-\s]", "", isbn.strip())


def validate_positive_quantity(quantity: int) -> bool:
    return quantity > 0


def validate_non_negative_quantity(quantity: int) -> bool:
    return quantity >= 0


def find_duplicate(
    items: list[dict],
    field: str,
    value: str,
    exclude_id: Optional[str] = None,
    id_field: str = "id",
) -> bool:
    normalized = value.strip().lower() if field == "email" else value.strip()
    for item in items:
        if exclude_id and item.get(id_field) == exclude_id:
            continue
        item_value = str(item.get(field, "")).strip()
        if field == "email":
            item_value = item_value.lower()
        elif field == "isbn":
            item_value = normalize_isbn(item_value)
            normalized = normalize_isbn(normalized)
        if item_value == normalized:
            return True
    return False
