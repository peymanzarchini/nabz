import { Category } from "../models/category.model.js";
import { CategoryWithSubs, InheritSpecsSchema, SpecsSchema } from "../types/index.js";

export function isInheritSchema(schema: unknown): schema is InheritSpecsSchema {
  return (
    typeof schema === "object" &&
    schema !== null &&
    "inheritFrom" in schema &&
    typeof (schema as InheritSpecsSchema).inheritFrom === "string"
  );
}

export function buildCategoryMap(categories: CategoryWithSubs[]): Map<string, CategoryWithSubs> {
  const map = new Map<string, CategoryWithSubs>();
  const traverse = (cats: CategoryWithSubs[]) => {
    for (const cat of cats) {
      map.set(cat.id, cat);
      if (cat.subcategories) traverse(cat.subcategories);
    }
  };
  traverse(categories);
  return map;
}

export function resolveInheritanceInMemory(
  cat: CategoryWithSubs,
  categoryMap: Map<string, CategoryWithSubs>,
  visited: Set<string> = new Set(),
): SpecsSchema | null {
  if (visited.has(cat.id)) return null;
  visited.add(cat.id);

  let rawSchema = cat.specsSchema as unknown;

  if (typeof rawSchema === "string") {
    try {
      rawSchema = JSON.parse(rawSchema);
    } catch {
      rawSchema = null;
    }
  }

  if (isInheritSchema(rawSchema)) {
    const source = categoryMap.get(rawSchema.inheritFrom);
    if (source) {
      return resolveInheritanceInMemory(source, categoryMap, visited);
    }
    return null;
  }

  if (
    rawSchema &&
    typeof rawSchema === "object" &&
    Object.keys(rawSchema as Record<string, unknown>).length > 0
  ) {
    return rawSchema as SpecsSchema;
  }

  if (cat.parentId) {
    const parent = categoryMap.get(cat.parentId);
    if (parent) {
      return resolveInheritanceInMemory(parent, categoryMap, visited);
    }
  }

  return null;
}

export function resolveAllInheritance(categories: CategoryWithSubs[]): void {
  const categoryMap = buildCategoryMap(categories);

  const resolveAll = (cats: CategoryWithSubs[]) => {
    for (const cat of cats) {
      cat.specsSchema = resolveInheritanceInMemory(cat, categoryMap);
      if (cat.subcategories) resolveAll(cat.subcategories);
    }
  };

  resolveAll(categories);
}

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

export async function resolveCategorySpecsSchema(
  categoryId: string,
  visited = new Set<string>(),
): Promise<Record<string, unknown> | null> {
  if (!categoryId || visited.has(categoryId)) return null;
  visited.add(categoryId);

  const cat = await Category.findByPk(categoryId, {
    attributes: ["id", "parentId", "specsSchema"],
  });
  if (!cat) return null;

  let raw = cat.specsSchema as unknown;
  if (typeof raw === "string") {
    try {
      raw = JSON.parse(raw);
    } catch {
      raw = null;
    }
  }

  if (
    raw &&
    typeof raw === "object" &&
    "inheritFrom" in raw &&
    typeof (raw as { inheritFrom: unknown }).inheritFrom === "string"
  ) {
    return resolveCategorySpecsSchema((raw as { inheritFrom: string }).inheritFrom, visited);
  }

  if (raw && typeof raw === "object" && Object.keys(raw).length > 0) {
    return raw as Record<string, unknown>;
  }

  if (cat.parentId) {
    return resolveCategorySpecsSchema(cat.parentId, visited);
  }

  return null;
}
