const express = require("express");
const upload = require("../config/multer");
const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");
const {
  getProfile,
  updateProfile,
  changePassword,
  getWorkers,
  getAdminWorkers,
  getWorkerById,
  getWorkerReviews,
  toggleAvailability,
  addWorker,
  deleteWorker,
  suspendWorker,
  restoreWorker,
  verifyWorker,
  addPortfolioItem,
  deletePortfolioItem,
} = require("../controllers/userController");

const router = express.Router();

// --- Profile ---
router.get("/profile", protect, getProfile);
router.put("/profile", protect, upload.single("image"), updateProfile);
router.put("/change-password", protect, changePassword);

// --- Public Worker Endpoints ---
router.get("/workers", getWorkers);
router.get("/worker/:id", getWorkerById);
router.get("/worker/:id/reviews", getWorkerReviews);

// --- Worker Self-Service ---
router.put("/availability", protect, toggleAvailability);
router.post("/portfolio", protect, upload.single("image"), addPortfolioItem);
router.delete("/portfolio/:itemId", protect, deletePortfolioItem);

// --- Admin Worker Management ---
router.get("/admin/workers", protect, adminOnly, getAdminWorkers);
router.post("/add-worker", protect, adminOnly, upload.single("image"), addWorker);
router.delete("/worker/:id", protect, adminOnly, deleteWorker);
router.put("/worker/:id/suspend", protect, adminOnly, suspendWorker);
router.put("/worker/:id/restore", protect, adminOnly, restoreWorker);
router.put("/worker/:id/verify", protect, adminOnly, verifyWorker);

module.exports = router;