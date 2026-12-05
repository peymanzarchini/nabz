import api from "@/lib/api";
import { CartData, CartItemData } from "../types";
import { ApiResponse } from "@/types";

export const getCart = async (): Promise<CartData> => {
  const { data } = await api.get<ApiResponse<CartData>>("/marketplace/cart");
  return data.body;
};

export const addToCart = async (
  listingId: string,
  variantId: string,
  quantity: number = 1,
): Promise<CartItemData> => {
  const { data } = await api.post<ApiResponse<CartItemData>>("/marketplace/cart/items", {
    listingId,
    variantId,
    quantity,
  });
  return data.body;
};

export const updateCartQuantity = async (
  itemId: string,
  quantity: number,
): Promise<CartItemData> => {
  const { data } = await api.patch<ApiResponse<CartItemData>>(`/marketplace/cart/items/${itemId}`, {
    quantity,
  });
  return data.body;
};

export const removeFromCart = async (itemId: string): Promise<void> => {
  await api.delete(`/marketplace/cart/items/${itemId}`);
};

export const clearCart = async (): Promise<void> => {
  await api.delete("/marketplace/cart");
};

export const getCartCount = async (): Promise<number> => {
  const { data } = await api.get<ApiResponse<{ count: number }>>("/marketplace/cart/count");
  return data.body.count;
};
