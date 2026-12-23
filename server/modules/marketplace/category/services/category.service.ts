import { HttpError } from "@/utils/httpError.js";
import { Category } from "../models/category.model.js";
import { CreateCategoryInput, UpdateCategoryInput } from "../validations/category.schema.js";

import { CategoryStatus, CategoryWithSubs } from "../types/index.js";
import { getRecursiveCategoryIds, isInheritSchema, resolveAllInheritance } from "../utils/index.js";
import { InferAttributes, Op, WhereOptions } from "@sequelize/core";
import { Listing } from "../../listing/models/listing.model.js";
import { ListingStatus } from "../../listing/types/index.js";
import { ListingVariant } from "../../listing/models/listingVariant.model.js";

class CategoryService {
  private async validateCategoryDepth(parentId: string): Promise<void> {
    const parent = await Category.findByPk(parentId);
    if (!parent) throw HttpError.notFound("دسته‌بندی والد یافت نشد.");

    if (parent.parentId) {
      const grandParent = await Category.findByPk(parent.parentId);
      if (grandParent && grandParent.parentId) {
        throw HttpError.badRequest("عمق دسته‌بندی نمی‌تواند بیشتر از ۳ سطح باشد.");
      }
    }
  }

  private async cascadeStatusToChildren(parentId: string, status: CategoryStatus): Promise<void> {
    const children = await Category.findAll({ where: { parentId } });
    for (const child of children) {
      if (child.status === CategoryStatus.ACTIVE) {
        await child.update({ status });
        await this.cascadeStatusToChildren(child.id, status);
      }
    }
  }

  async createCategory(data: CreateCategoryInput) {
    const existing = await Category.findOne({ where: { slug: data.slug } });
    if (existing) throw HttpError.conflict("این اسلاگ قبلاً استفاده شده است.");

    if (data.parentId) {
      await this.validateCategoryDepth(data.parentId);
    }

    if (data.specsSchema && isInheritSchema(data.specsSchema)) {
      const sourceCat = await Category.findByPk(data.specsSchema.inheritFrom);
      if (!sourceCat) {
        throw HttpError.notFound("دسته‌بندی مرجع برای ارث‌بری یافت نشد.");
      }
      if (!sourceCat.hasSpecs) {
        throw HttpError.badRequest("دسته‌بندی مرجع هیچ مشخصاتی برای ارث‌بری ندارد.");
      }
    }

    return await Category.create({
      name: data.name,
      slug: data.slug,
      parentId: data.parentId || null,
      icon: data.icon || null,
      status: data.status || CategoryStatus.DRAFT,
      specsSchema: data.specsSchema as Record<string, unknown> | null,
      hasSpecs: data.hasSpecs || (data.specsSchema !== null && data.specsSchema !== undefined),
    });
  }

  async getAllCategories() {
    const categories = await Category.findAll({
      where: { parentId: null, status: CategoryStatus.ACTIVE },
      include: [
        {
          model: Category,
          as: "subcategories",
          where: { status: CategoryStatus.ACTIVE },
          required: false,
          include: [
            {
              model: Category,
              as: "subcategories",
              where: { status: CategoryStatus.ACTIVE },
              required: false,
              include: [
                {
                  model: Category,
                  as: "subcategories",
                  where: { status: CategoryStatus.ACTIVE },
                  required: false,
                },
              ],
            },
          ],
        },
      ],
      order: [["createdAt", "ASC"]],
    });

    const plainCategories = JSON.parse(JSON.stringify(categories)) as CategoryWithSubs[];

    resolveAllInheritance(plainCategories);

    return plainCategories;
  }

  async getAllCategoriesForAdmin() {
    const categories = await Category.findAll({
      where: { parentId: null },
      include: [
        {
          model: Category,
          as: "subcategories",
          required: false,
          include: [
            {
              model: Category,
              as: "subcategories",
              required: false,
              include: [
                {
                  model: Category,
                  as: "subcategories",
                  required: false,
                },
              ],
            },
          ],
        },
      ],
      order: [["createdAt", "ASC"]],
    });

    const plainCategories = JSON.parse(JSON.stringify(categories)) as CategoryWithSubs[];

    resolveAllInheritance(plainCategories);

    return plainCategories;
  }

  async updateCategory(id: string, data: UpdateCategoryInput) {
    const category = await Category.findByPk(id);
    if (!category) throw HttpError.notFound("دسته‌بندی یافت نشد.");

    if (data.slug && data.slug !== category.slug) {
      const existing = await Category.findOne({ where: { slug: data.slug } });
      if (existing) throw HttpError.conflict("این اسلاگ قبلاً استفاده شده است.");
    }

    if (data.parentId && data.parentId !== category.parentId) {
      await this.validateCategoryDepth(data.parentId);
      if (data.parentId === id) {
        throw HttpError.badRequest("یک دسته‌بندی نمی‌تواند والد خودش باشد.");
      }
    }

    if (data.status === CategoryStatus.ACTIVE && category.parentId) {
      const parent = await Category.findByPk(category.parentId);
      if (parent && parent.status !== CategoryStatus.ACTIVE) {
        throw HttpError.badRequest(
          "برای فعال کردن این دسته‌بندی، ابتدا باید والد آن را فعال کنید.",
        );
      }
    }

    if (
      data.status &&
      data.status !== CategoryStatus.ACTIVE &&
      category.status === CategoryStatus.ACTIVE
    ) {
      await this.cascadeStatusToChildren(id, data.status);
    }

    if (data.specsSchema && isInheritSchema(data.specsSchema)) {
      const sourceCat = await Category.findByPk(data.specsSchema.inheritFrom);
      if (!sourceCat) {
        throw HttpError.notFound("دسته‌بندی مرجع برای ارث‌بری یافت نشد.");
      }

      if (data.specsSchema.inheritFrom === id) {
        throw HttpError.badRequest("یک دسته‌بندی نمی‌تواند از خودش ارث‌بری کند.");
      }
    }

    const willHaveSpecs =
      data.hasSpecs !== undefined
        ? data.hasSpecs
        : data.specsSchema !== undefined
          ? data.specsSchema !== null && Object.keys(data.specsSchema).length > 0
          : category.hasSpecs;

    await category.update({
      ...(data.name && { name: data.name }),
      ...(data.slug && { slug: data.slug }),
      ...(data.parentId !== undefined && { parentId: data.parentId }),
      ...(data.icon !== undefined && { icon: data.icon }),
      ...(data.status && { status: data.status }),
      ...(data.specsSchema !== undefined && {
        specsSchema: data.specsSchema as Record<string, unknown> | null,
      }),
      hasSpecs: willHaveSpecs,
    });

    return category;
  }

  async deleteCategory(id: string): Promise<{ message: string }> {
    const category = await Category.findByPk(id);
    if (!category) throw HttpError.notFound("دسته‌بندی یافت نشد.");

    const hasSubCategories = await Category.count({ where: { parentId: id } });

    if (hasSubCategories > 0) {
      throw HttpError.badRequest("این دسته دارای زیردسته است و قابل حذف نیست.");
    }

    await category.destroy();
    return { message: "دسته‌بندی با موفقیت حذف شد." };
  }

  async getCategoryFilters(categoryId?: string) {
    let listingWhere: WhereOptions<InferAttributes<Listing>> = {
      status: ListingStatus.ACTIVE,
    };

    if (categoryId) {
      const categoryIds = await getRecursiveCategoryIds(categoryId);
      listingWhere = { ...listingWhere, categoryId: { [Op.in]: categoryIds } };
    }

    const variants = await ListingVariant.findAll({
      attributes: ["specs", "colorHex"],
      include: [
        {
          model: Listing,
          as: "listing",
          attributes: [],
          where: listingWhere,
          required: true,
        },
      ],
    });

    const colorMap = new Map<string, string>();
    const variantOptions: Record<string, Set<string>> = {};

    for (const v of variants) {
      const specs = (v.specs || {}) as Record<string, string>;

      if (v.colorHex) {
        const colorName = specs.color || specs["رنگ"] || v.colorHex;
        if (!colorMap.has(v.colorHex.toLowerCase())) {
          colorMap.set(v.colorHex.toLowerCase(), colorName);
        }
      }

      for (const [key, val] of Object.entries(specs)) {
        if (!val) continue;
        if (!variantOptions[key]) variantOptions[key] = new Set();
        variantOptions[key].add(val);
      }
    }

    return {
      colors: Array.from(colorMap.entries()).map(([hex, name]) => ({ hex, name })),
      options: Object.fromEntries(
        Object.entries(variantOptions).map(([k, set]) => [k, Array.from(set)]),
      ),
    };
  }
}

export const categoryService = new CategoryService();
