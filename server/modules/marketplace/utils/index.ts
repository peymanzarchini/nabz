import { HttpError } from "@/utils/httpError.js";
import { Category } from "../models/category.model.js";
import {
  CategoryStatus,
  CategoryWithSubs,
  InheritSpecsSchema,
  SpecsSchema,
} from "../types/index.js";

// Inheritance Detection
export function isInheritSchema(schema: unknown): schema is InheritSpecsSchema {
  return (
    typeof schema === "object" &&
    schema !== null &&
    "inheritFrom" in schema &&
    typeof (schema as InheritSpecsSchema).inheritFrom === "string"
  );
}

// Removing inheritance recursively
export async function resolveSpecsInheritance(categories: CategoryWithSubs[]): Promise<void> {
  for (const cat of categories) {
    if (isInheritSchema(cat.specsSchema)) {
      const sourceCat = await Category.findByPk(cat.specsSchema.inheritFrom, {
        attributes: ["specsSchema", "hasSpecs"],
      });

      if (sourceCat?.specsSchema) {
        if (isInheritSchema(sourceCat.specsSchema)) {
          await resolveSpecsInheritance([
            { ...sourceCat.toJSON(), subcategories: [] } as CategoryWithSubs,
          ]);
          const refreshed = await Category.findByPk(cat.specsSchema.inheritFrom, {
            attributes: ["specsSchema"],
          });
          cat.specsSchema = refreshed?.specsSchema ?? null;
        } else {
          cat.specsSchema = sourceCat.specsSchema as SpecsSchema;
        }
      } else {
        cat.specsSchema = null;
      }
    }

    if (cat.subcategories && cat.subcategories.length > 0) {
      await resolveSpecsInheritance(cat.subcategories);
    }
  }
}

export async function validateCategoryDepth(parentId: string): Promise<void> {
  const parent = await Category.findByPk(parentId);
  if (!parent) throw HttpError.notFound("دسته‌بندی والد یافت نشد.");

  if (parent.parentId) {
    const grandParent = await Category.findByPk(parent.parentId);
    if (grandParent && grandParent.parentId) {
      throw HttpError.badRequest("عمق دسته‌بندی نمی‌تواند بیشتر از ۳ سطح باشد.");
    }
  }
}

export async function cascadeStatusToChildren(
  parentId: string,
  status: CategoryStatus,
): Promise<void> {
  const children = await Category.findAll({ where: { parentId } });
  for (const child of children) {
    if (child.status === CategoryStatus.ACTIVE) {
      await child.update({ status });
      await cascadeStatusToChildren(child.id, status);
    }
  }
}
