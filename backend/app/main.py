from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from app.api import auth, books, borrow, categories, dashboard, health, members
from app.utils.file_manager import ensure_database_files
from app.utils.upload_manager import UPLOADS_DIR, ensure_upload_dirs

app = FastAPI(
    title="Library Management System API",
    description="A complete REST API for managing a library with JSON file storage.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup_event() -> None:
    ensure_database_files()
    ensure_upload_dirs()


ensure_upload_dirs()
app.mount("/uploads", StaticFiles(directory=str(UPLOADS_DIR)), name="uploads")


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(
    request: Request, exc: RequestValidationError
) -> JSONResponse:
    errors = exc.errors()
    messages = []
    for error in errors:
        field = ".".join(str(loc) for loc in error["loc"] if loc != "body")
        messages.append(f"{field}: {error['msg']}" if field else error["msg"])
    return JSONResponse(
        status_code=422,
        content={
            "success": False,
            "message": "; ".join(messages),
            "data": None,
        },
    )


app.include_router(health.router)
app.include_router(auth.router)
app.include_router(books.router)
app.include_router(categories.router)
app.include_router(members.router)
app.include_router(borrow.router)
app.include_router(dashboard.router)
