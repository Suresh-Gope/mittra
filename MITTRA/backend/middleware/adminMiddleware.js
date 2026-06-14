const adminOnly = (req, res, next) => {
  // We check if a user is logged in AND if their role is "admin"
  if (req.user && req.user.role === "admin") {
    next(); // They are an admin, let them proceed
  } else {
    res.status(403).json({
      message: "Not authorized as an admin. Access denied.",
    });
  }
};

module.exports = adminOnly;