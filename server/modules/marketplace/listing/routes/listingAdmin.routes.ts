import { validate } from "@/middlewares/validate.middleware.js";
import { Router } from "express";
import { toggleAmazingOfferSchema } from "../validations/listing.schema.js";
import { listingController } from "../controllers/listing.controller.js";

const router = Router();

router.patch(
  "/:id/offer",
  validate(toggleAmazingOfferSchema),
  listingController.toggleAmazingOffer,
);

export default router;
