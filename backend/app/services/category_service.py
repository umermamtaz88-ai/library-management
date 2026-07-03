import uuid
from typing import Any

from app.schemas.category import CategoryCreate, CategoryUpdate
from app.utils.file_manager import read_json, write_json

COLLECTION = "categories"


def _get_all_categories() -> list[dict[str, Any]]:
    return read_json(COLLECTION)


def _save_categories(categories: list[dict[str, Any]]) -> None:
    write_json(COLLECTION, categories)


def get_category_by_id(category_id: str) -> dict[str, Any] | None:
    for category in _get_all_categories():
        if category["category_id"] == category_id:
            return category
    return None


def get_all_categories(page: int = 1, limit: int = 10) -> dict[str, Any]:
    from app.utils.helpers import paginated_result

    return paginated_result(_get_all_categories(), page, limit)


def create_category(
    payload: CategoryCreate,
) -> tuple[dict[str, Any] | None, str | None]:
    categories = _get_all_categories()

    name_lower = payload.category_name.strip().lower()
    if any(c["category_name"].lower() == name_lower for c in categories):
        return None, "A category with this name already exists."

    category = {
        "category_id": str(uuid.uuid4()),
        "category_name": payload.category_name.strip(),
        "description": payload.description.strip(),
    }
    categories.append(category)
    _save_categories(categories)
    return category, None


def update_category(
    category_id: str, payload: CategoryUpdate
) -> tuple[dict[str, Any] | None, str | None]:
    categories = _get_all_categories()
    index = next(
        (i for i, c in enumerate(categories) if c["category_id"] == category_id), None
    )

    if index is None:
        return None, "Category not found."

    category = categories[index]
    updates = payload.model_dump(exclude_unset=True)

    if "category_name" in updates:
        name_lower = updates["category_name"].strip().lower()
        if any(
            c["category_name"].lower() == name_lower
            and c["category_id"] != category_id
            for c in categories
        ):
            return None, "A category with this name already exists."
        category["category_name"] = updates["category_name"].strip()

    if "description" in updates:
        category["description"] = updates["description"].strip()

    categories[index] = category
    _save_categories(categories)
    return category, None


def delete_category(category_id: str) -> tuple[bool, str | None]:
    if not get_category_by_id(category_id):
        return False, "Category not found."

    from app.services.book_service import _get_all_books

    books = _get_all_books()
    if any(b["category_id"] == category_id for b in books):
        return False, "Cannot delete category with associated books."

    categories = [c for c in _get_all_categories() if c["category_id"] != category_id]
    _save_categories(categories)
    return True, None
