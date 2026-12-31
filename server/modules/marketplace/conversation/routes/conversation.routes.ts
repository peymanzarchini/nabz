import { validate } from "@/middlewares/validate.middleware.js";
import { Router } from "express";
import { conversationController } from "../controllers/conversation.controller.js";
import {
  getConversationMessagesSchema,
  sendMessageSchema,
  startConversationSchema,
} from "../validations/conversation.schema.js";

const router = Router();

router.post("/", validate(startConversationSchema), conversationController.startOrGetConversation);
router.get("/", conversationController.getUserConversations);
router.post(
  "/:conversationId/messages",
  validate(sendMessageSchema),
  conversationController.sendMessage,
);
router.get(
  "/:conversationId/messages",
  validate(getConversationMessagesSchema),
  conversationController.getConversationMessages,
);

router.get("/unread-count", conversationController.getUnreadCount);

export default router;
