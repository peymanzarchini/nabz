import { validate } from "@/middlewares/validate.middleware.js";
import { Router } from "express";
import { orderController } from "../controllers/order.controller.js";
import { checkoutSchema } from "../../cart/validations/cart.schema.js";

const router = Router();

router.post("/checkout", validate(checkoutSchema), orderController.checkout);
router.get("/", orderController.getOrders);
router.get("/:id", orderController.getOrderById);

export default router;
