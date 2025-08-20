const express = require("express");
const router = express.Router();
const { authMiddleware, roleMiddleware } = require("../middlewares/auth");
const User = require("../models/User");
const Store = require("../models/Store");
const Rating = require("../models/Rating");
const bcrypt = require("bcryptjs");
const { buildPagination } = require("../utils/pagination");

// Protect all admin routes
router.use(authMiddleware, roleMiddleware("ADMIN"));

/**
 * Create new user (Admin can add USER, OWNER, or ADMIN)
 */
router.post("/users", async (req, res) => {
  try {
    const { name, email, password, role, address } = req.body;

    // Name validation (sync with User.js)
    if (!name || name.length < 3 || name.length > 50) {
      return res.status(400).json({ error: "Name must be 3–50 characters" });
    }

    // Address validation (sync with User.js)
    if (!address || address.length < 5 || address.length > 400) {
      return res.status(400).json({ error: "Address must be 5–400 characters" });
    }

    // Password validation
    if (!/^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,16}$/.test(password)) {
      return res
        .status(400)
        .json({
          error:
            "Password must be 8–16 chars, include at least 1 uppercase & 1 special character",
        });
    }

    // Check existing email
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: "Email already exists" });

    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      address,
      password: hashed,
      role,
    });

    // Exclude password from response
    const { password: _, ...safeUser } = user.toObject();
    res.json(safeUser);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * Create new store (linked to OWNER)
 */
router.post("/stores", async (req, res) => {
  try {
    const { name, address, ownerId } = req.body;

    if (!name || name.length < 3 || name.length > 100) {
      return res.status(400).json({ error: "Store name must be 3–100 characters" });
    }

    if (!address || address.length < 5 || address.length > 400) {
      return res.status(400).json({ error: "Address must be 5–400 characters" });
    }

    if (!ownerId) {
      return res.status(400).json({ error: "Owner ID is required" });
    }

    // Verify owner exists and is really an OWNER
    const owner = await User.findById(ownerId);
    if (!owner || owner.role !== "OWNER") {
      return res.status(400).json({ error: "Invalid owner" });
    }

    const store = await Store.create({ name, address, owner: ownerId });
    res.json({ message: "Store created successfully", store });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * Get user details (if OWNER → include their stores + avg rating)
 */
router.get("/users/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) return res.status(404).json({ error: "User not found" });

    let response = { ...user._doc };

    if (user.role === "OWNER") {
      const stores = await Store.aggregate([
        { $match: { owner: user._id } },
        {
          $lookup: {
            from: "ratings",
            localField: "_id",
            foreignField: "store",
            as: "ratings",
          },
        },
        {
          $addFields: {
            avgRating: { $avg: "$ratings.score" },
          },
        },
        { $project: { ratings: 0 } },
      ]);

      response.stores = stores;
    }

    res.json(response);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * List stores (with pagination, search, avg rating)
 */
router.get("/stores", async (req, res) => {
  try {
    const { skip, limit, sort, page } = buildPagination(req);
    const { q } = req.query;

    let match = {};
    if (q) {
      match.$or = [
        { name: { $regex: q, $options: "i" } },
        { address: { $regex: q, $options: "i" } },
      ];
    }

    const stores = await Store.aggregate([
      { $match: match },
      {
        $lookup: {
          from: "ratings",
          localField: "_id",
          foreignField: "store",
          as: "ratings",
        },
      },
      {
        $addFields: {
          avgRating: { $avg: "$ratings.score" },
        },
      },
      { $sort: sort },
      { $skip: skip },
      { $limit: limit },
    ]);

    const total = await Store.countDocuments(match);

    res.json({
      total,
      page,
      pages: Math.ceil(total / limit),
      stores,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * Dashboard counts
 */
router.get("/dashboard", async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalStores = await Store.countDocuments();
    const totalRatings = await Rating.countDocuments();
    res.json({ totalUsers, totalStores, totalRatings });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
