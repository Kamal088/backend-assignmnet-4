const express = require("express");
const bcrypt = require("bcrypt");
const { getDatabase } = require("../config/database");
const env = require("../config/env");
const { validateRegistration, cleanString } = require("../utils/validation");
const { createToken } = require("../utils/token");
const events = require("../services/events");

const router = express.Router();

router.post("/signup", async (req, res, next) => {
  try {
    const checked = validateRegistration(req.body || {});
    if (checked.errors.length) {
      return res.status(400).json({ message: "Please correct the submitted details.", errors: checked.errors });
    }

    const users = getDatabase().collection("users");
    const existing = await users.findOne({
      $or: [{ email: checked.email }, { username: checked.username }]
    });
    if (existing) {
      return res.status(409).json({ message: "That email or username is already registered." });
    }

    const passwordHash = await bcrypt.hash(req.body.password, env.bcryptRounds);
    const role = env.adminEmail && checked.email === env.adminEmail ? "admin" : "user";
    const user = {
      username: checked.username,
      email: checked.email,
      passwordHash,
      role,
      createdAt: new Date()
    };

    const result = await users.insertOne(user);
    user._id = result.insertedId;
    events.emit("user:registered", { username: user.username, email: user.email });

    return res.status(201).json({
      message: "User registered successfully.",
      user: { id: user._id, username: user.username, email: user.email, role: user.role }
    });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "That email or username is already registered." });
    next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const email = cleanString(req.body?.email).toLowerCase();
    const password = req.body?.password;
    if (!email || typeof password !== "string") {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const user = await getDatabase().collection("users").findOne({ email });
    const passwordMatches = user && await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) return res.status(401).json({ message: "Invalid email or password." });

    const token = createToken(user);
    return res.json({
      message: "Login successful.",
      token,
      tokenType: "Bearer",
      expiresIn: env.jwtExpiresIn,
      user: { id: user._id, username: user.username, email: user.email, role: user.role }
    });
  } catch (error) {
    next(error);
  }
});

router.get("/me", require("../middleware/auth").authenticate, (req, res) => {
  res.json({
    user: {
      id: req.user._id,
      username: req.user.username,
      email: req.user.email,
      role: req.user.role,
      createdAt: req.user.createdAt
    }
  });
});

module.exports = router;
