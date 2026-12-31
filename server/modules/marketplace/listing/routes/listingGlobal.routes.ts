import { Router } from "express";
import { getListingQuerySchema, idOrSlugParamSchema } from "../validations/listing.schema.js";
import { listingController } from "../controllers/listing.controller.js";
import { validate } from "@/middlewares/validate.middleware.js";
import { categoryController } from "../../category/controllers/category.controller.js";

const router = Router();

router.get("/", validate(getListingQuerySchema), listingController.getAllListings);
router.get("/search-suggestions", listingController.searchSuggestions);
router.get("/filters", validate(getListingQuerySchema), categoryController.getCategoryFilters);
router.get("/:id", validate(idOrSlugParamSchema), listingController.getListingById);
// router.get("/:id/reviews", reviewController.getListingReviews);

export default router;
