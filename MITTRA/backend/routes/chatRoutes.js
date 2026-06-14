const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const { getConversations, getMessages, sendMessage, sendImageMessage } = require("../controllers/chatController");

const upload = require("../config/multer");

router.use(protect);

router.get("/conversations", getConversations);
router.get("/:userId", getMessages);
router.post("/:conversationId/message", sendMessage);
router.post("/:conversationId/image", upload.single("image"), sendImageMessage);

module.exports = router;
