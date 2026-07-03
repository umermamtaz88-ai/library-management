from pydantic import BaseModel

from fastapi import APIRouter

router = APIRouter(tags=["Health"])


class HealthResponse(BaseModel):
    status: str


@router.get(
    "/health",
    summary="Health check",
    description="Check if the API server is running and healthy.",
    response_model=HealthResponse,
)
def health_check() -> HealthResponse:
    return HealthResponse(status="healthy")
