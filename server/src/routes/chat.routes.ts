import { Router } from "express";
import { ChatController } from "../controllers/chat.controller";
import { protect } from "../middleware/auth.middleware";
import { UploadController } from "../controllers/upload.controller";

const router = Router();

router.get("/conversations", protect, ChatController.getConversations);
router.post("/conversations", protect, ChatController.createConversation);
router.get("/messages/:conversationId", protect, ChatController.getMessages);
router.post("/upload", protect, UploadController.uploadMiddleware, ChatController.uploadFile);
router.get("/users", protect, ChatController.getUsers);

export default router;
