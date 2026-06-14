const crypto = require("crypto");
const User = require("../models/User");
const ResetToken = require("../models/ResetToken");
const generateToken = require("../utils/generateToken");
const { sendPasswordResetEmail } = require("../config/emailService");
const { ROLES, DEFAULTS } = require("../constants");

const register = async ({ name, email, password }) => {
  const userExists = await User.findOne({ email });
  if (userExists) {
    const error = new Error("User already exists");
    error.statusCode = 409;
    throw error;
  }

  const user = await User.create({
    name,
    email,
    password,
    role: ROLES.CUSTOMER,
    image: DEFAULTS.AVATAR,
  });

  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    token: generateToken(user._id, user.role),
  };
};

const login = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+password");

  if (user && (await user.matchPassword(password))) {
    if (user.isDeleted) {
      const error = new Error("This account has been deleted.");
      error.statusCode = 403;
      throw error;
    }
    if (user.role === ROLES.WORKER && user.isSuspended) {
      const error = new Error("Your account has been suspended by an administrator.");
      error.statusCode = 403;
      throw error;
    }

    return {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      available: user.role === ROLES.WORKER ? user.available : undefined,
      isSuspended: user.role === ROLES.WORKER ? user.isSuspended : undefined,
      averageRating: user.role === ROLES.WORKER ? user.averageRating : undefined,
      totalReviews: user.role === ROLES.WORKER ? user.totalReviews : undefined,
      token: generateToken(user._id, user.role),
    };
  } else {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }
};

const forgotPassword = async ({ email }) => {
  const user = await User.findOne({ email: email.toLowerCase().trim() });

  if (!user || user.isDeleted) {
    return { message: "If the email exists, a reset link has been sent." };
  }

  await ResetToken.deleteMany({ userId: user._id });

  const rawToken = crypto.randomBytes(32).toString("hex");
  const hashedToken = crypto.createHash("sha256").update(rawToken).digest("hex");

  await ResetToken.create({
    userId: user._id,
    token: hashedToken,
    expiresAt: new Date(Date.now() + DEFAULTS.RESET_TOKEN_EXPIRY_MS),
  });

  const frontendUrl = process.env.FRONTEND_URL || "http://localhost:3000";
  const resetUrl = `${frontendUrl}/reset-password/${rawToken}`;

  await sendPasswordResetEmail(email, resetUrl);

  return { message: "If the email exists, a reset link has been sent." };
};

const resetPassword = async (token, { password }) => {
  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

  const resetToken = await ResetToken.findOne({
    token: hashedToken,
    expiresAt: { $gt: new Date() },
  });

  if (!resetToken) {
    const error = new Error("Invalid or expired reset token");
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findById(resetToken.userId);
  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  user.password = password;
  await user.save();

  await ResetToken.deleteMany({ userId: user._id });

  return { message: "Password reset successfully. You can now login." };
};

module.exports = { register, login, forgotPassword, resetPassword };
