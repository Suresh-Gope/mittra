const Notification = require("../models/Notification");
const User = require("../models/User");
const { getIo } = require("../socket"); 
const webpush = require("web-push");

webpush.setVapidDetails(
  process.env.VAPID_SUBJECT,
  process.env.VAPID_PUBLIC_KEY,
  process.env.VAPID_PRIVATE_KEY
);

const createNotification = async (userId, message, type, referenceId) => {
  const notification = await Notification.create({
    userId,
    message,
    type,
    referenceId
  });

  const io = getIo();
  if (io) {
    io.to(userId.toString()).emit("new_notification", notification);
  }

  // Send Web Push Notification
  try {
    const user = await User.findById(userId);
    if (user && user.pushSubscriptions && user.pushSubscriptions.length > 0) {
      const payload = JSON.stringify({
        title: "MITTRA Notification",
        body: message,
        url: type === "CHAT" ? "/chat" : "/dashboard"
      });

      // Send to all stored subscriptions
      const sendPromises = user.pushSubscriptions.map(sub => 
        webpush.sendNotification(sub, payload).catch(err => {
          if (err.statusCode === 404 || err.statusCode === 410) {
            // Subscription expired or unsubscribed, should be removed
            return { remove: sub };
          }
          console.error("Error sending web push:", err);
          return null;
        })
      );

      const results = await Promise.all(sendPromises);
      const toRemove = results.filter(r => r && r.remove).map(r => r.remove);
      
      // Clean up invalid subscriptions
      if (toRemove.length > 0) {
        user.pushSubscriptions = user.pushSubscriptions.filter(
          sub => !toRemove.includes(sub)
        );
        await user.save();
      }
    }
  } catch (error) {
    console.error("Failed to process web push:", error);
  }

  return notification;
};

const getNotifications = async (userId) => {
  const notifications = await Notification.find({ userId }).sort({ createdAt: -1 }).limit(20);
  return notifications;
};

const markAsRead = async (notificationId, userId) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: notificationId, userId },
    { isRead: true },
    { new: true }
  );
  return notification;
};

const markAllAsRead = async (userId) => {
  await Notification.updateMany({ userId, isRead: false }, { isRead: true });
  return { message: "All marked as read" };
};

module.exports = {
  createNotification,
  getNotifications,
  markAsRead,
  markAllAsRead
};
