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
import reviewRoutes from "@/modules/marketplace/reviews/routes/review.routes.js";
import orderRoutes from "@/modules/marketplace/orders/routes/order.routes.js";
import conversationRoutes from "@/modules/marketplace/routes/marketplace.routes.js";

import { authenticate, moderatorAccess, adminOnly } from "@/middlewares/auth.middleware.js";
import { listingController } from "../listing/controllers/listing.controller.js";

const router = Router();

router.use("/categories", globalCategoryRoutes);
router.use("/locations", globalLocationRoutes);
router.use("/listings", globalListingRoutes);

router.use(authenticate);

router.get("/stats", listingController.getDashboardStats);
router.use("/conversation", conversationRoutes);

router.use("/listings", privateListingRoutes);

router.use("/wallet", walletRoutes);
router.use("/cart", cartRoutes);

router.use("/orders", orderRoutes);

router.use(moderatorAccess);

router.use("/reviews", reviewRoutes);

router.use("/listings", moderatorListingRoutes);

router.use(adminOnly);

router.use("/categories", privateCategoryRoutes);

router.use("/listings", adminListingRoutes);

router.use("/locations", privateLocationRoutes);

export default router;
