import { useMutation, useQuery, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { getApiErrorMessage } from "@/utils/getApiErrorMessage";
import { checkout, getOrders, getOrderById } from "../services/order.service";

export const useOrders = (page: number = 1) => {
  return useQuery({
    queryKey: ["orders", page],
    queryFn: () => getOrders(page, 10),
    placeholderData: keepPreviousData,
  });
};

export const useOrderDetails = (orderId: string) => {
  return useQuery({
    queryKey: ["order-details", orderId],
    queryFn: () => getOrderById(orderId),
    enabled: !!orderId,
  });
};

export const useCheckout = () => {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn: ({ shippingAddress, notes }: { shippingAddress?: string; notes?: string }) =>
      checkout(shippingAddress, notes),
    onSuccess: (order) => {
      toast.success(`سفارش ${order.orderNumber} با موفقیت ثبت شد.`);
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      queryClient.invalidateQueries({ queryKey: ["cart-count"] });
      queryClient.invalidateQueries({ queryKey: ["wallet-balance"] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      router.push(`/dashboard/orders`);
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
};
