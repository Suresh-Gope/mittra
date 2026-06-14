const jwt = require("jsonwebtoken");
const { DEFAULTS } = require("../constants");

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: DEFAULTS.TOKEN_EXPIRY,
  });
};

module.exports = generateToken;
