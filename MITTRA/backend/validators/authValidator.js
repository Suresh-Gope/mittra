const { DEFAULTS } = require("../constants");

const validateRegister = (req, res, next) => {
  const { name, email, password } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).json({ message: "Name is required" });
  }
  if (!email || !email.trim()) {
    return res.status(400).json({ message: "Email is required" });
  }
  if (!/\S+@\S+\.\S+/.test(email)) {
    return res.status(400).json({ message: "Please enter a valid email" });
  }
  if (!password || password.length < DEFAULTS.PASSWORD_MIN_LENGTH) {
    return res.status(400).json({
      message: `Password must be at least ${DEFAULTS.PASSWORD_MIN_LENGTH} characters`,
    });
  }

  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !email.trim()) {
    return res.status(400).json({ message: "Email is required" });
  }
  if (!password) {
    return res.status(400).json({ message: "Password is required" });
  }

  next();
};

const validateForgotPassword = (req, res, next) => {
  if (!req.body.email || !req.body.email.trim()) {
    return res.status(400).json({ message: "Email is required" });
  }
  next();
};

const validateResetPassword = (req, res, next) => {
  const { password } = req.body;
  if (!password || password.length < DEFAULTS.PASSWORD_MIN_LENGTH) {
    return res.status(400).json({
      message: `Password must be at least ${DEFAULTS.PASSWORD_MIN_LENGTH} characters`,
    });
  }
  next();
};

module.exports = {
  validateRegister,
  validateLogin,
  validateForgotPassword,
  validateResetPassword,
};
