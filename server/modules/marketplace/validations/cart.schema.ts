import { z } from "zod";

export const addToCartSchema = z.object({
  body: z.object({
    listingId: z.uuid("آیدی آگهی نامعتبر است"),
    variantId: z.uuid("آیدی واریانت نامعتبر است"),
    quantity: z.number().int().min(1).max(99).optional().default(1),
  }),
});

export const updateCartQuantitySchema = z.object({
  params: z.object({
    itemId: z.uuid("آیدی آیتم نامعتبر است"),
  }),
  body: z.object({
    quantity: z.number().int().min(1).max(99),
  }),
});

export const checkoutSchema = z.object({
  body: z.object({
    shippingAddress: z.string().optional().nullable(),
    notes: z.string().optional().nullable(),
  }),
});

export const depositSchema = z.object({
  body: z.object({
    amount: z.number().int().min(1000, "حداقل مبلغ شارژ ۱,۰۰۰ تومان است"),
    description: z.string().optional(),
  }),
});

export const withdrawSchema = z.object({
  body: z.object({
    amount: z.number().int().min(1000, "حداقل مبلغ برداشت ۱,۰۰۰ تومان است"),
    description: z.string().optional(),
  }),
});

export type AddToCartInput = z.infer<typeof addToCartSchema>["body"];
export type UpdateCartQuantityInput = z.infer<typeof updateCartQuantitySchema>["body"];
export type CheckoutInput = z.infer<typeof checkoutSchema>["body"];
export type DepositInput = z.infer<typeof depositSchema>["body"];
export type WithdrawInput = z.infer<typeof withdrawSchema>["body"];
