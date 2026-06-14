const notificationService = require("../services/notificationService");
const asyncHandler = require("../utils/asyncHandler");
const User = require("../models/User");

const getNotifications = asyncHandler(async (req, res) => {
  const notifications = await notificationService.getNotifications(req.user.id);
  res.json(notifications);
});

const markAsRead = asyncHandler(async (req, res) => {
  const notification = await notificationService.markAsRead(req.params.id, req.user.id);
  res.json(notification);
});

const markAllAsRead = asyncHandler(async (req, res) => {
  const result = await notificationService.markAllAsRead(req.user.id);
  res.json(result);
});

const subscribePush = asyncHandler(async (req, res) => {
  const { subscription } = req.body;

  if (!subscription) {
    const error = new Error("Subscription object is required");
    error.statusCode = 400;
    throw error;
  }

  const user = await User.findById(req.user.id);
  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;
    throw error;
  }

  // Check if subscription already exists
  const exists = user.pushSubscriptions.some(
    sub => sub.endpoint === subscription.endpoint
  );

  if (!exists) {
    user.pushSubscriptions.push(subscription);
    await user.save();
  }

  res.status(200).json({ message: "Subscription saved successfully" });
});

module.exports = { getNotifications, markAsRead, markAllAsRead, subscribePush };
