const express = require("express");
const { authenticate, authorize } = require("../middleware/auth");
const { getDatabase } = require("../config/database");

const router = express.Router();

router.get("/users", authenticate, authorize("admin"), async (req, res, next) => {
  try {
    const users = await getDatabase().collection("users")
      .find({}, { projection: { passwordHash: 0 } })
      .sort({ createdAt: -1 }).toArray();
    res.json({ count: users.length, users });
  } catch (error) { next(error); }
});

module.exports = router;
