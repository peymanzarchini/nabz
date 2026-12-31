import { Router } from "express";
import { reviewController } from "../controllers/review.controller.js";
import { validate } from "@/middlewares/validate.middleware.js";
import { updateReviewStatusSchema } from "../validations/review.schema.js";

const router = Router();

router.get("/pending", reviewController.getPendingReviews);
router.patch(
  "/:id/status",
  validate(updateReviewStatusSchema),
  reviewController.updateReviewStatus,
);

export default router;
