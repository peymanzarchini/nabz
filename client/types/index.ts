export interface DecodedToken {
  id: string;
  email: string;
  role: string;
  iat: number;
  exp: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  body: T;
  status: number;
  pageSize?: number;
  pageNumber?: number;
  totalItems?: number;
  totalPages?: number;
}

export interface ApiErrorResponse {
  success: boolean;
  message: string;
  body: null;
  status: number;
}

interface PaginationInfo {
  totalItems: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface PaginatedResult<T> {
  items: T[];
  pagination: PaginationInfo;
}
