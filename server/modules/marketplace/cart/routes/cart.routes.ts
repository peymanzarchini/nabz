import { Router } from "express";
import { cartController } from "../controllers/cart.controller.js";
import { addToCartSchema, updateCartQuantitySchema } from "../validations/cart.schema.js";
import { validate } from "@/middlewares/validate.middleware.js";

const router = Router();

router.get("/", cartController.getCart);
router.post("/items", validate(addToCartSchema), cartController.addToCart);
router.patch("/items/:itemId", validate(updateCartQuantitySchema), cartController.updateQuantity);
router.delete("/items/:itemId", cartController.removeFromCart);
router.delete("/", cartController.clearCart);
router.get("/count", cartController.getCartCount);

export default router;
