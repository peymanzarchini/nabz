import api from "@/lib/api";
import { OrderData } from "../types";
import { ApiResponse, PaginatedResult } from "@/types";

export const checkout = async (shippingAddress?: string, notes?: string): Promise<OrderData> => {
  const { data } = await api.post<ApiResponse<OrderData>>("/marketplace/orders/checkout", {
    shippingAddress,
    notes,
  });
  return data.body;
};

export const getOrders = async (
  page: number = 1,
  limit: number = 10,
): Promise<PaginatedResult<OrderData>> => {
  const { data } = await api.get(`/marketplace/orders`, {
    params: { page, limit },
  });
  return {
    items: data.body,
    pagination: {
      totalItems: data.totalItems ?? 0,
      totalPages: data.totalPages ?? 1,
      currentPage: data.pageNumber ?? 1,
      pageSize: data.pageSize ?? limit,
      hasNextPage: (data.pageNumber ?? 1) < (data.totalPages ?? 1),
      hasPrevPage: (data.pageNumber ?? 1) > 1,
    },
  };
};

export const getOrderById = async (orderId: string): Promise<OrderData> => {
  const { data } = await api.get<ApiResponse<OrderData>>(`/marketplace/orders/${orderId}`);
  return data.body;
};
