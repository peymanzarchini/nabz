import api from "@/lib/api";
import { ApiResponse, PaginatedResult } from "@/types";
import { WalletBalance, WalletTransaction } from "../types";

export const getWalletBalance = async (): Promise<WalletBalance> => {
  const { data } = await api.get<ApiResponse<WalletBalance>>("/marketplace/wallet/balance");
  return data.body;
};

export const depositWallet = async (
  amount: number,
  description?: string,
): Promise<{ balance: number }> => {
  const { data } = await api.post<ApiResponse<{ balance: number }>>("/marketplace/wallet/deposit", {
    amount,
    description,
  });
  return data.body;
};

export const withdrawWallet = async (
  amount: number,
  description?: string,
): Promise<{ balance: number }> => {
  const { data } = await api.post<ApiResponse<{ balance: number }>>(
    "/marketplace/wallet/withdraw",
    {
      amount,
      description,
    },
  );
  return data.body;
};

export const getWalletTransactions = async (
  page: number = 1,
  limit: number = 10,
): Promise<PaginatedResult<WalletTransaction>> => {
  const { data } = await api.get(`/marketplace/wallet/transactions`, {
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
