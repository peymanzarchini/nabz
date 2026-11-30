import api from "@/lib/api";
import { GetLocation } from "../types";
import { ApiResponse, PaginatedResult } from "@/types";
import { GetListing } from "@/modules/home/types";

export async function getLocations(): Promise<GetLocation[]> {
  const { data } = await api.get<ApiResponse<GetLocation[]>>("/marketplace/locations");
  return data.body;
}

export async function getListings(userId: string): Promise<GetListing[]> {
  const { data } = await api.get<ApiResponse<GetListing[]>>("/marketplace/listings", {
    params: { userId, limit: 50 },
  });
  return data.body;
}

export async function deleteListing(id: string): Promise<void> {
  const { data } = await api.delete(`/marketplace/listings/${id}`);
  return data;
}

export const getMyListings = async (
  userId: string,
  page: number = 1,
  limit: number = 10,
): Promise<PaginatedResult<GetListing>> => {
  const { data } = await api.get(`/marketplace/listings`, {
    params: { userId, page, limit },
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
