const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const { getNotifications, markAsRead, markAllAsRead, subscribePush } = require("../controllers/notificationController");

router.use(protect);

router.get("/", getNotifications);
router.post("/subscribe", subscribePush);
router.put("/mark-all-read", markAllAsRead);
router.put("/:id/read", markAsRead);

module.exports = router;
