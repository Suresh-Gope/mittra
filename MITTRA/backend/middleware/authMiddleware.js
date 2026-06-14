const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  let token = req.headers.authorization;

  if (token) {
    try {
      token = token.split(" ")[1];

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Security improvement: Fetch latest user details from DB to capture role updates
      req.user = await User.findById(decoded.id).select("-password");

      next();
    } catch (error) {
      res.status(401).json({
        message: "Token Invalid",
      });
    }
  } else {
    res.status(401).json({
      message: "No Token",
    });
  }
};

module.exports = protect;