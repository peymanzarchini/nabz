import { z } from "zod";
import { CategoryStatus } from "../types/index.js";

const specFieldTypes = ["string", "number", "dropdown", "boolean"] as const;

const specFieldSchema = z.object({
  label: z.string().min(1, "عنوان فیلد الزامی است"),
  type: z.enum(specFieldTypes, { message: "نوع فیلد نامعتبر است" }),
  options: z.array(z.string()).optional(),
  required: z.boolean().optional().default(false),
  isVariant: z.boolean().optional().default(false),
});

const inheritSchema = z.object({
  inheritFrom: z.uuid("آیدی دسته‌بندی مرجع نامعتبر است"),
});

const specsSchemaUnion = z.union([z.record(z.string(), specFieldSchema), inheritSchema, z.null()]);

export const createCategorySchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .min(2, "نام دسته‌بندی باید حداقل ۲ کاراکتر باشد")
      .max(100, "نام دسته‌بندی نمی‌تواند بیشتر از ۱۰۰ کاراکتر باشد"),
    slug: z
      .string()
      .trim()
      .min(2, "اسلاگ الزامی است")
      .regex(/^[a-z0-9-]+$/, "اسلاگ فقط حروف کوچک، عدد و خط تیره"),
    parentId: z.uuid().optional().nullable(),
    icon: z.string().optional().nullable(),
    status: z
      .enum([CategoryStatus.DRAFT, CategoryStatus.ACTIVE, CategoryStatus.ARCHIVED])
      .optional()
      .default(CategoryStatus.DRAFT),
    specsSchema: specsSchemaUnion.optional().nullable().default(null),
    hasSpecs: z.boolean().optional().default(false),
  }),
});

export const updateCategorySchema = z.object({
  params: z.object({
    id: z.uuid("آیدی دسته‌بندی نامعتبر است"),
  }),
  body: z.object({
    name: z.string().trim().min(2).max(100).optional(),
    slug: z
      .string()
      .trim()
      .min(2)
      .regex(/^[a-z0-9-]+$/)
      .optional(),
    parentId: z.uuid().optional().nullable(),
    icon: z.string().optional().nullable(),
    status: z
      .enum([CategoryStatus.DRAFT, CategoryStatus.ACTIVE, CategoryStatus.ARCHIVED])
      .optional(),
    specsSchema: specsSchemaUnion.optional().nullable(),
    hasSpecs: z.boolean().optional(),
  }),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>["body"];
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>["body"];
