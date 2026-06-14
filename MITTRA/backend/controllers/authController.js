const authService = require("../services/authService");
const asyncHandler = require("../utils/asyncHandler");

// @desc    Register a new customer
// @route   POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);
  res.status(201).json(result);
});

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body);
  res.json(result);
});

// @desc    Send password reset email
// @route   POST /api/auth/forgot-password
const forgotPassword = asyncHandler(async (req, res) => {
  const result = await authService.forgotPassword(req.body);
  res.json(result);
});

// @desc    Reset password using token
// @route   POST /api/auth/reset-password/:token
const resetPassword = asyncHandler(async (req, res) => {
  const result = await authService.resetPassword(req.params.token, req.body);
  res.json(result);
});

module.exports = { register, login, forgotPassword, resetPassword };
