const express = require("express");
const bcrypt = require("bcryptjs");
const { authMiddleware } = require("../middlewares/auth");
const User = require("../models/User");

const router = express.Router();

// Keep regex same as other places in your codebase
const PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,16}$/;

/**
 * Get current user's profile (safe: excludes password)
 */
router.get("/me", authMiddleware, async (req, res) => {
  try {
    const userId = req.user?.id || req.user?._id;
    const user = await User.findById(userId).select("-password");
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

/**
 * Update password
 * Requires current password + new password
 */
router.put("/me/password", authMiddleware, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: "Both currentPassword and newPassword are required" });
    }

    // Validate new password
    if (!PASSWORD_REGEX.test(newPassword)) {
      return res.status(400).json({
        error: "New password must be 8–16 chars, include at least one uppercase and one special character",
      });
    }

    const userId = req.user?.id || req.user?._id;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: "Current password is incorrect" });
    }

    // Optional: prevent setting same password
    const isSame = await bcrypt.compare(newPassword, user.password);
    if (isSame) {
      return res.status(400).json({ error: "New password must be different from current password" });
    }

    // Hash and save new password
    const saltRounds = parseInt(process.env.SALT_ROUNDS, 10) || 10;
    const hashed = await bcrypt.hash(newPassword, saltRounds);
    user.password = hashed;
    await user.save();

    res.json({ message: "Password updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
