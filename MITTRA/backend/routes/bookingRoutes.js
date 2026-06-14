const express = require("express");
const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");
const { validateCreateBooking } = require("../validators/bookingValidator");
const {
  createBooking,
  getCustomerBookings,
  getWorkerJobs,
  getAllBookings,
  getBookingById,
  updateBooking,
  deleteBooking,
  getWorkerAnalytics,
  getAdminAnalytics,
  processPayment,
} = require("../controllers/bookingController");

const router = express.Router();

router.post("/", protect, validateCreateBooking, createBooking);
router.get("/customer/my-bookings", protect, getCustomerBookings);
router.get("/worker/my-jobs", protect, getWorkerJobs);
router.get("/worker/analytics", protect, getWorkerAnalytics);
router.get("/admin/analytics", protect, adminOnly, getAdminAnalytics);
router.get("/", protect, adminOnly, getAllBookings);
router.get("/:id", protect, getBookingById);
router.put("/:id", protect, updateBooking);
router.post("/:id/pay", protect, processPayment);
router.delete("/:id", protect, adminOnly, deleteBooking);

module.exports = router;