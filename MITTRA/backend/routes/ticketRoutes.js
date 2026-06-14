const express = require("express");
const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");
const {
  createTicket,
  getMyTickets,
  getAllTickets,
  getTicketById,
  addReply,
  updateTicketStatus
} = require("../controllers/ticketController");

const router = express.Router();

router.post("/", protect, createTicket);
router.get("/my-tickets", protect, getMyTickets);
router.get("/", protect, adminOnly, getAllTickets);
router.get("/:id", protect, getTicketById);
router.post("/:id/reply", protect, addReply);
router.put("/:id/status", protect, adminOnly, updateTicketStatus);

module.exports = router;
