import { ApiResponse, PaginatedResult } from "@/types";
import { Review, Stats } from "../types";
import api from "@/lib/api";
import { GetCategory, GetListing } from "@/modules/home/types";

export const getAdminCategories = async (): Promise<GetCategory[]> => {
  const { data } = await api.get<ApiResponse<GetCategory[]>>("/marketplace/categories/all");
  return data.body;
};

export const getDashboardStats = async (): Promise<Stats> => {
  const { data } = await api.get<ApiResponse<Stats>>("/marketplace/stats");
  return data.body;
};

export const updateCategoryStatus = async (id: string, status: string): Promise<void> => {
  await api.patch(`/marketplace/categories/${id}`, { status });
};

export const deleteCategory = async (id: string): Promise<void> => {
  await api.delete(`/marketplace/categories/${id}`);
};

export const getAdminListings = async (
  status: string,
  page: number = 1,
  limit: number = 10,
): Promise<PaginatedResult<GetListing>> => {
  const { data } = await api.get(`/marketplace/listings`, {
    params: {
      status: status === "all" ? undefined : status,
      page,
      limit,
    },
  });
  return {
    items: data.body,
    pagination: {
      totalItems: data.totalItems || 0,
      totalPages: data.totalPages || 1,
      currentPage: data.pageNumber || 1,
      pageSize: data.pageSize || limit,
      hasNextPage: (data.pageNumber || 1) < (data.totalPages || 1),
      hasPrevPage: (data.pageNumber || 1) > 1,
    },
  };
};

export const updateListingStatus = async (
  id: string,
  status: string,
  rejectionReason?: string,
): Promise<void> => {
  await api.patch(`/marketplace/listings/${id}/status`, {
    status,
    rejectionReason,
  });
};

export const toggleAmazingOffer = async (id: string, isAmazing: boolean): Promise<void> => {
  await api.patch(`/marketplace/listings/${id}/offer`, {
    isAmazingOffer: isAmazing,
  });
};

export const getPendingReviews = async (
  page: number = 1,
  limit: number = 10,
): Promise<PaginatedResult<Review>> => {
  const { data } = await api.get(`/marketplace/reviews/pending`, {
    params: { page, limit },
  });
  return {
    items: data.body,
    pagination: {
      totalItems: data.totalItems || 0,
      totalPages: data.totalPages || 1,
      currentPage: data.pageNumber || 1,
      pageSize: data.pageSize || limit,
      hasNextPage: (data.pageNumber || 1) < (data.totalPages || 1),
      hasPrevPage: (data.pageNumber || 1) > 1,
    },
  };
};

export const updateReviewStatus = async (
  id: string,
  status: string,
  rejectionReason?: string,
): Promise<void> => {
  await api.patch(`/marketplace/reviews/${id}/status`, {
    status,
    rejectionReason,
  });
};
