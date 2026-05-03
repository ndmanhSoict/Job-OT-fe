export interface ApiSuccess<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
  facets?: Record<string, Record<string, number>>;
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;
