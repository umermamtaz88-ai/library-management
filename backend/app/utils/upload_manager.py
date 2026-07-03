from pathlib import Path

UPLOADS_DIR = Path(__file__).resolve().parent.parent / "uploads"
COVERS_DIR = UPLOADS_DIR / "covers"
PDFS_DIR = UPLOADS_DIR / "pdfs"

ALLOWED_IMAGE_TYPES = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
}

ALLOWED_PDF_TYPES = {
    "application/pdf": ".pdf",
}

MAX_COVER_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB
MAX_PDF_SIZE_BYTES = 20 * 1024 * 1024  # 20 MB


def ensure_upload_dirs() -> None:
    COVERS_DIR.mkdir(parents=True, exist_ok=True)
    PDFS_DIR.mkdir(parents=True, exist_ok=True)


def get_cover_path(book_id: str, extension: str) -> Path:
    return COVERS_DIR / f"{book_id}{extension}"


def get_pdf_path(book_id: str, extension: str) -> Path:
    return PDFS_DIR / f"{book_id}{extension}"


def delete_cover_files(book_id: str) -> None:
    for path in COVERS_DIR.glob(f"{book_id}.*"):
        path.unlink(missing_ok=True)


def delete_pdf_files(book_id: str) -> None:
    for path in PDFS_DIR.glob(f"{book_id}.*"):
        path.unlink(missing_ok=True)


def cover_url_for(book_id: str, extension: str) -> str:
    return f"/uploads/covers/{book_id}{extension}"


def pdf_url_for(book_id: str, extension: str) -> str:
    return f"/uploads/pdfs/{book_id}{extension}"
