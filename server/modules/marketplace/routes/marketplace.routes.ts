import { Router } from "express";
import cartRoutes from "@/modules/marketplace/cart/routes/cart.routes.js";
import walletRoutes from "@/modules/marketplace/wallet/routes/wallet.routes.js";
import globalCategoryRoutes from "@/modules/marketplace/category/routes/categoryGlobal.routes.js";
import privateCategoryRoutes from "@/modules/marketplace/category/routes/categoryPrivate.routes.js";
import globalLocationRoutes from "@/modules/marketplace/location/routes/locationGlobal.routes.js";
import privateLocationRoutes from "@/modules/marketplace/location/routes/locationPrivate.routes.js";
import globalListingRoutes from "@/modules/marketplace/listing/routes/listingGlobal.routes.js";
import privateListingRoutes from "@/modules/marketplace/listing/routes/listingPrivate.routes.js";
import moderatorListingRoutes from "@/modules/marketplace/listing/routes/listingModerator.routes.js";
import adminListingRoutes from "@/modules/marketplace/listing/routes/listingAdmin.routes.js";

import { authenticate, moderatorAccess, adminOnly } from "@/middlewares/auth.middleware.js";
import { validate } from "@/middlewares/validate.middleware.js";

import { reviewController } from "../controller/review.controller.js";
import { conversationController } from "../controller/conversation.controller.js";

import {
  getConversationMessagesSchema,
  sendMessageSchema,
  startConversationSchema,
} from "../validations/conversation.schema.js";
import { orderController } from "../controller/order.controller.js";
import { listingController } from "../listing/controllers/listing.controller.js";
import { checkoutSchema } from "../cart/validations/cart.schema.js";
import { updateReviewStatusSchema } from "../reviews/validations/review.schema.js";

const router = Router();

router.use("/categories", globalCategoryRoutes);
router.use("/locations", globalLocationRoutes);
router.use("/listings", globalListingRoutes);

router.use(authenticate);

router.get("/stats", listingController.getDashboardStats);
router.post(
  "/conversations",
  validate(startConversationSchema),
  conversationController.startOrGetConversation,
);
router.get("/conversations", conversationController.getUserConversations);
router.post(
  "/conversations/:conversationId/messages",
  validate(sendMessageSchema),
  conversationController.sendMessage,
);
router.get(
  "/conversations/:conversationId/messages",
  validate(getConversationMessagesSchema),
  conversationController.getConversationMessages,
);

router.get("/conversations/unread-count", conversationController.getUnreadCount);

router.use("/listings", privateListingRoutes);

router.use("/wallet", walletRoutes);
router.use("/cart", cartRoutes);

router.post("/orders/checkout", validate(checkoutSchema), orderController.checkout);
router.get("/orders", orderController.getOrders);
router.get("/orders/:id", orderController.getOrderById);

router.use(moderatorAccess);

router.get("/reviews/pending", reviewController.getPendingReviews);
router.patch(
  "/reviews/:id/status",
  validate(updateReviewStatusSchema),
  reviewController.updateReviewStatus,
);

router.use("/listings", moderatorListingRoutes);

router.use(adminOnly);

router.use("/categories", privateCategoryRoutes);

router.use("/listings", adminListingRoutes);

router.use("/locations", privateLocationRoutes);

export default router;
