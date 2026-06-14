const userService = require("../services/userService");
const asyncHandler = require("../utils/asyncHandler");

// @desc    Get user profile
// @route   GET /api/users/profile
const getProfile = asyncHandler(async (req, res) => {
  const result = await userService.getProfile(req.user.id);
  res.json(result);
});

// @desc    Update user profile
// @route   PUT /api/users/profile
const updateProfile = asyncHandler(async (req, res) => {
  const result = await userService.updateProfile(req.user.id, req.body, req.file);
  res.json(result);
});

// @desc    Change password
// @route   PUT /api/users/change-password
const changePassword = asyncHandler(async (req, res) => {
  const result = await userService.changePassword(req.user.id, req.body);
  res.json(result);
});

// @desc    Get all workers (public, paginated & filtered)
// @route   GET /api/users/workers
const getWorkers = asyncHandler(async (req, res) => {
  const result = await userService.getWorkers(req.query);
  res.json(result);
});

// @desc    Get all workers for admin (includes suspended/deleted)
// @route   GET /api/users/admin/workers
const getAdminWorkers = asyncHandler(async (req, res) => {
  const result = await userService.getAdminWorkers();
  res.json(result);
});

// @desc    Get single worker (public)
// @route   GET /api/users/worker/:id
const getWorkerById = asyncHandler(async (req, res) => {
  const result = await userService.getWorkerById(req.params.id);
  res.json(result);
});

// @desc    Get worker reviews
// @route   GET /api/users/worker/:id/reviews
const getWorkerReviews = asyncHandler(async (req, res) => {
  const result = await userService.getWorkerReviews(req.params.id);
  res.json(result);
});

// @desc    Toggle worker availability
// @route   PUT /api/users/availability
const toggleAvailability = asyncHandler(async (req, res) => {
  const result = await userService.toggleAvailability(req.user.id, req.user.role);
  res.json(result);
});

// @desc    Add new worker (admin)
// @route   POST /api/users/add-worker
const addWorker = asyncHandler(async (req, res) => {
  const result = await userService.addWorker(req.body, req.file);
  res.status(201).json(result);
});

// @desc    Soft delete worker (admin)
// @route   DELETE /api/users/worker/:id
const deleteWorker = asyncHandler(async (req, res) => {
  const result = await userService.deleteWorker(req.params.id);
  res.json(result);
});

// @desc    Suspend/unsuspend worker (admin)
// @route   PUT /api/users/worker/:id/suspend
const suspendWorker = asyncHandler(async (req, res) => {
  const result = await userService.suspendWorker(req.params.id);
  res.json(result);
});

// @desc    Restore deleted worker (admin)
// @route   PUT /api/users/worker/:id/restore
const restoreWorker = asyncHandler(async (req, res) => {
  const result = await userService.restoreWorker(req.params.id);
  res.json(result);
});

// @desc    Verify/Unverify worker (admin)
// @route   PUT /api/users/worker/:id/verify
const verifyWorker = asyncHandler(async (req, res) => {
  const result = await userService.verifyWorker(req.params.id);
  res.json(result);
});

// @desc    Add portfolio item (worker only)
// @route   POST /api/users/portfolio
const addPortfolioItem = asyncHandler(async (req, res) => {
  const result = await userService.addPortfolioItem(req.user.id, req.body, req.file);
  res.status(201).json(result);
});

// @desc    Delete portfolio item (worker only)
// @route   DELETE /api/users/portfolio/:itemId
const deletePortfolioItem = asyncHandler(async (req, res) => {
  const result = await userService.deletePortfolioItem(req.user.id, req.params.itemId);
  res.json(result);
});

module.exports = {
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
};
