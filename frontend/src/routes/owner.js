const express = require("express");
const router = express.Router();
const { authMiddleware, roleMiddleware } = require("../middlewares/auth");
const Store = require("../models/Store");
const Rating = require("../models/Rating");
const { buildPagination } = require("../utils/pagination");

// Protect all routes: must be OWNER
router.use(authMiddleware, roleMiddleware("OWNER"));

/**
 * Get all stores owned by logged-in owner (with avg ratings)
 */
router.get("/stores", async (req, res) => {
    try {
        const stores = await Store.aggregate([
            { $match: { owner: req.user._id } },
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
            {
                $project: {
                    "ratings.store": 0,
                },
            },
        ]);

        res.json({ stores });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/**
 * Get store details + ratings (only if owner owns this store)
 */
router.get("/stores/:id", async (req, res) => {
    try {
        const store = await Store.findOne({ _id: req.params.id, owner: req.user.id });
        if (!store) return res.status(404).json({ error: "Store not found or not yours" });

        const ratings = await Rating.find({ store: store._id }).populate("user", "name email");
        const avgRating = ratings.length
            ? (ratings.reduce((a, r) => a + r.score, 0) / ratings.length).toFixed(2)
            : null;

        res.json({ store, avgRating, ratings });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/**
 * Get list of users who rated a specific store (with pagination)
 */
router.get("/stores/:id/ratings", async (req, res) => {
    try {
        const { skip, limit, sort, page } = buildPagination(req);

        const store = await Store.findOne({ _id: req.params.id, owner: req.user.id });
        if (!store) return res.status(404).json({ error: "Store not found or not yours" });

        const ratings = await Rating.find({ store: store._id })
            .populate("user", "name email")
            .skip(skip)
            .limit(limit)
            .sort(sort);

        const total = await Rating.countDocuments({ store: store._id });

        res.json({
            total,
            page,
            pages: Math.ceil(total / limit),
            ratings,
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
