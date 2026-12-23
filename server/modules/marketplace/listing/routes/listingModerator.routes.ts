import { validate } from "@/middlewares/validate.middleware.js";
import { Router } from "express";
import { updateListingStatusSchema } from "../validations/listing.schema.js";
import { listingController } from "../controllers/listing.controller.js";

const router = Router();

router.patch(
  "/:id/status",
  validate(updateListingStatusSchema),
  listingController.updateListingStatus,
);

export default router;
