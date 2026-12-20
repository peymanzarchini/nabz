import { Router } from "express";
import { categoryController } from "../controllers/category.controller.js";
import { validate } from "@/middlewares/validate.middleware.js";
import { createCategorySchema, updateCategorySchema } from "../validations/category.schema.js";

const router = Router();

router.get("/all", categoryController.getAllCategoriesForAdmin);
router.post("/", validate(createCategorySchema), categoryController.createCategory);
router.patch("/:id", validate(updateCategorySchema), categoryController.updateCategory);
router.delete("/:id", categoryController.deleteCategory);

export default router;
