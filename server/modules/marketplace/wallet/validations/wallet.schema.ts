import z from "zod";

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

export type DepositInput = z.infer<typeof depositSchema>["body"];
export type WithdrawInput = z.infer<typeof withdrawSchema>["body"];
