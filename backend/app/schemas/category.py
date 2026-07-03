from pydantic import BaseModel, Field


class CategoryCreate(BaseModel):
    category_name: str = Field(..., min_length=1, description="Category name")
    description: str = Field(default="", description="Category description")


class CategoryUpdate(BaseModel):
    category_name: str | None = Field(None, min_length=1)
    description: str | None = None


class CategoryResponse(BaseModel):
    category_id: str
    category_name: str
    description: str
