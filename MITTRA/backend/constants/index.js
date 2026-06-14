// Centralized constants to eliminate magic strings throughout the app

const ROLES = {
  CUSTOMER: "customer",
  WORKER: "worker",
  ADMIN: "admin",
};

const BOOKING_STATUS = {
  PENDING: "Pending",
  ACCEPTED: "Accepted",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

const DEFAULTS = {
  WORKER_PRICE: 500,
  AVATAR: "default-avatar.png",
  TOKEN_EXPIRY: "7d",
  RESET_TOKEN_EXPIRY_MS: 60 * 60 * 1000, // 1 hour
  PASSWORD_MIN_LENGTH: 6,
  PAGINATION_LIMIT: 50,
};

module.exports = { ROLES, BOOKING_STATUS, DEFAULTS };
