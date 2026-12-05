import { useMutation, useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { toast } from "sonner";
import { getApiErrorMessage } from "@/utils/getApiErrorMessage";
import {
  getWalletBalance,
  depositWallet,
  withdrawWallet,
  getWalletTransactions,
} from "@/modules/panel/services/wallet.service";

export const useWalletBalance = () => {
  return useQuery({
    queryKey: ["wallet-balance"],
    queryFn: getWalletBalance,
  });
};

export const useDeposit = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ amount, description }: { amount: number; description?: string }) =>
      depositWallet(amount, description),
    onSuccess: () => {
      toast.success("کیف پول با موفقیت شارژ شد.");
      queryClient.invalidateQueries({ queryKey: ["wallet-balance"] });
      queryClient.invalidateQueries({ queryKey: ["wallet-transactions"] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
};

export const useWithdraw = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ amount, description }: { amount: number; description?: string }) =>
      withdrawWallet(amount, description),
    onSuccess: () => {
      toast.success("برداشت با موفقیت انجام شد.");
      queryClient.invalidateQueries({ queryKey: ["wallet-balance"] });
      queryClient.invalidateQueries({ queryKey: ["wallet-transactions"] });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
};

export const useWalletTransactions = (page: number = 1) => {
  return useQuery({
    queryKey: ["wallet-transactions", page],
    queryFn: () => getWalletTransactions(page, 10),
    placeholderData: keepPreviousData,
  });
};
