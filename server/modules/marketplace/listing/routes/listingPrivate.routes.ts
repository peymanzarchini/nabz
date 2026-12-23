import { sellerAccess } from "@/middlewares/auth.middleware.js";
import { uploadListingImages } from "@/middlewares/upload.middleware.js";
import { validate } from "@/middlewares/validate.middleware.js";
import { Router } from "express";
import {
  createListingSchema,
  deleteListingImageSchema,
  idParamSchema,
  updateListingSchema,
} from "../validations/listing.schema.js";
import { listingController } from "../controllers/listing.controller.js";

const router = Router();

router.post(
  "/",
  sellerAccess,
  uploadListingImages,
  validate(createListingSchema),
  listingController.createListing,
);
router.patch(
  "/:id",
  sellerAccess,
  uploadListingImages,
  validate(updateListingSchema),
  listingController.updateListing,
);
router.delete("/:id", sellerAccess, validate(idParamSchema), listingController.deleteListing);
router.delete(
  "/:id/images",
  sellerAccess,
  validate(deleteListingImageSchema),
  listingController.deleteListingImage,
);

// router.post("/:id/reviews", validate(createReviewSchema), reviewController.createReview);

export default router;
