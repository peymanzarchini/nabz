import { Router } from "express";
import { walletController } from "../controllers/wallet.controller.js";
import { validate } from "@/middlewares/validate.middleware.js";
import { depositSchema, withdrawSchema } from "../validations/wallet.schema.js";

const router = Router();

router.get("/balance", walletController.getBalance);
router.post("/deposit", validate(depositSchema), walletController.deposit);
router.post("/withdraw", validate(withdrawSchema), walletController.withDraw);
router.get("/transactions", walletController.getTransactions);

export default router;
