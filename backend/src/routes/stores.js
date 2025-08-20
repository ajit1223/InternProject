const express = require("express");
const router = express.Router();
const { authMiddleware } = require("../middlewares/auth");
const Store = require("../models/Store");
const Rating = require("../models/Rating");
const { buildPagination } = require("../utils/pagination");

/**
 * Public: list stores with pagination + search + avg rating
 */
router.get("/", async (req, res) => {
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
      {
        $project: {
          "ratings.store": 0,
        },
      },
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
 * Public: get store details + ratings + avg rating
 */
router.get("/:id", async (req, res) => {
  try {
    const store = await Store.findById(req.params.id).populate("owner", "name email");
    if (!store) return res.status(404).json({ error: "Store not found" });

    const ratings = await Rating.find({ store: store._id }).populate("user", "name email");
    const avgRating = ratings.length
      ? (ratings.reduce((a, r) => a + r.score, 0) / ratings.length).toFixed(2)
      : null;

    res.json({ store, avgRating, ratings });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 🔒 Auth required below
router.use(authMiddleware);

/**
 * Add or update rating for a store
 */
router.post("/:id/rating", async (req, res) => {
  try {
    const { score, review } = req.body;
    if (score < 1 || score > 5) {
      return res.status(400).json({ error: "Score must be between 1 and 5" });
    }

    const reviewText = review ? review.trim().slice(0, 500) : undefined;

    const rating = await Rating.findOneAndUpdate(
      { user: req.user.id, store: req.params.id },
      { score, review: reviewText },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.json(rating);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
