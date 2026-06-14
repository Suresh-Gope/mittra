const bookingService = require("../services/bookingService");
const asyncHandler = require("../utils/asyncHandler");

// @desc    Create a new booking
// @route   POST /api/bookings
const createBooking = asyncHandler(async (req, res) => {
  const result = await bookingService.createBooking(req.user, req.body);
  res.status(201).json(result);
});

// @desc    Get customer's bookings
// @route   GET /api/bookings/customer/my-bookings
const getCustomerBookings = asyncHandler(async (req, res) => {
  const result = await bookingService.getCustomerBookings(req.user);
  res.json(result);
});

// @desc    Get worker's jobs
// @route   GET /api/bookings/worker/my-jobs
const getWorkerJobs = asyncHandler(async (req, res) => {
  const result = await bookingService.getWorkerJobs(req.user);
  res.json(result);
});

// @desc    Get all bookings (admin)
// @route   GET /api/bookings
const getAllBookings = asyncHandler(async (req, res) => {
  const result = await bookingService.getAllBookings();
  res.json(result);
});

// @desc    Get single booking
// @route   GET /api/bookings/:id
const getBookingById = asyncHandler(async (req, res) => {
  const result = await bookingService.getBookingById(req.params.id, req.user);
  res.json(result);
});

// @desc    Update booking status & rating
// @route   PUT /api/bookings/:id
const updateBooking = asyncHandler(async (req, res) => {
  const result = await bookingService.updateBooking(req.params.id, req.user, req.body);
  res.json(result);
});

// @desc    Delete a booking (admin)
// @route   DELETE /api/bookings/:id
const deleteBooking = asyncHandler(async (req, res) => {
  const result = await bookingService.deleteBooking(req.params.id);
  res.json(result);
});

// @desc    Get worker analytics data
// @route   GET /api/bookings/worker/analytics
const getWorkerAnalytics = asyncHandler(async (req, res) => {
  const result = await bookingService.getWorkerAnalytics(req.user);
  res.json(result);
});

// @desc    Get admin analytics data
// @route   GET /api/bookings/admin/analytics
const getAdminAnalytics = asyncHandler(async (req, res) => {
  const result = await bookingService.getAdminAnalytics(req.user);
  res.json(result);
});

// @desc    Process simulated payment
// @route   POST /api/bookings/:id/pay
const processPayment = asyncHandler(async (req, res) => {
  const result = await bookingService.processPayment(req.params.id, req.user, req.body);
  res.json(result);
});

module.exports = {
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
};
