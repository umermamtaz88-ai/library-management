export interface Category {
  category_id: string;
  category_name: string;
  description: string;
}

export interface CategoryCreate {
  category_name: string;
  description?: string;
}

export type CategoryUpdate = Partial<CategoryCreate>;

export interface CategoryQueryParams {
  page?: number;
  limit?: number;
}
