import { z } from "zod";

export function parseJsonObject(
  val: string | null | undefined,
  ctx: z.RefinementCtx,
  errorMsg: string,
) {
  if (!val) return {};
  try {
    return JSON.parse(val);
  } catch (e) {
    console.log(e);
    ctx.addIssue({ code: "custom", message: errorMsg });
    return z.NEVER;
  }
}

export function parseJsonArray(
  val: string | null | undefined,
  ctx: z.RefinementCtx,
  errorMsg: string,
) {
  if (!val) return [];
  try {
    return JSON.parse(val);
  } catch (e) {
    console.log(e);
    ctx.addIssue({ code: "custom", message: errorMsg });
    return z.NEVER;
  }
}
