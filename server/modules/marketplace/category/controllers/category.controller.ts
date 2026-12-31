import { Request, Response, NextFunction } from "express";
import { categoryService } from "../services/category.service.js";
import { CreateCategoryInput, UpdateCategoryInput } from "../validations/category.schema.js";

class CategoryController {
  async createCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await categoryService.createCategory(req.body as CreateCategoryInput);
      res.success("دسته‌بندی با موفقیت ایجاد شد.", result, 201);
    } catch (error) {
      next(error);
    }
  }

  async getAllCategories(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await categoryService.getAllCategories();
      res.success("لیست دسته‌بندی‌ها.", result || []);
    } catch (error) {
      next(error);
    }
  }

  async getAllCategoriesForAdmin(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await categoryService.getAllCategoriesForAdmin();
      res.success("لیست تمام دسته‌بندی‌ها.", result);
    } catch (error) {
      next(error);
    }
  }

  async updateCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      const result = await categoryService.updateCategory(id, req.body as UpdateCategoryInput);
      res.success("دسته‌بندی با موفقیت ویرایش شد.", result);
    } catch (error) {
      next(error);
    }
  }

  async deleteCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      const result = await categoryService.deleteCategory(id);
      res.success(result.message, null);
    } catch (error) {
      next(error);
    }
  }

  async getCategoryFilters(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { categoryId } = req.query as { categoryId?: string };
      const filters = await categoryService.getCategoryFilters(categoryId);
      res.success("Category filters", filters);
    } catch (error) {
      next(error);
    }
  }
}

export const categoryController = new CategoryController();
