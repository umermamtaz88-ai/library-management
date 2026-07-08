import json
from pathlib import Path
from typing import Any

DATABASE_DIR = Path(__file__).resolve().parent.parent / "database"

FILE_MAP = {
    "books": DATABASE_DIR / "books.json",
    "members": DATABASE_DIR / "members.json",
    "borrow_records": DATABASE_DIR / "borrow_records.json",
    "categories": DATABASE_DIR / "categories.json",
    "users": DATABASE_DIR / "users.json",
}


def ensure_database_files() -> None:
    DATABASE_DIR.mkdir(parents=True, exist_ok=True)
    for filepath in FILE_MAP.values():
        if not filepath.exists():
            filepath.write_text("[]", encoding="utf-8")


def read_json(collection: str) -> list[dict[str, Any]]:
    ensure_database_files()
    filepath = FILE_MAP[collection]
    with filepath.open("r", encoding="utf-8") as f:
        return json.load(f)


def write_json(collection: str, data: list[dict[str, Any]]) -> None:
    ensure_database_files()
    filepath = FILE_MAP[collection]
    with filepath.open("w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
