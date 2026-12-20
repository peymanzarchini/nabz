import { validate } from "@/middlewares/validate.middleware.js";
import { Router } from "express";
import { createLocationSchema } from "../validations/location.schema.js";
import { locationController } from "../controllers/location.controller.js";

const router = Router();

router.post("/", validate(createLocationSchema), locationController.createLocation);

export default router;
