const jwt = require("jsonwebtoken");
const env = require("../config/env");

function createToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), username: user.username, role: user.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn, issuer: "secure-connect" }
  );
}

function verifyToken(token) {
  return jwt.verify(token, env.jwtSecret, { issuer: "secure-connect" });
}

module.exports = { createToken, verifyToken };
