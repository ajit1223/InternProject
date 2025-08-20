// src/app.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const storeRoutes = require('./routes/stores');
const ownerRoutes = require('./routes/owner');
const userRoutes = require('./routes/users');

const app = express();

// Dashboard endpoint
app.get("/dashboard", async (req, res) => {
    try {
        // Replace these with your actual models
        const users = await User.countDocuments();
        const stores = await Store.countDocuments();
        const ratings = await Rating.countDocuments();

        res.json({ users, stores, ratings });
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch dashboard stats" });
    }
});
// this is the main entry point for the backend application 
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/stores", storeRoutes);
app.use("/api/owner", ownerRoutes);
app.use("/api/users", userRoutes);

app.get('/', (req, res) => res.json({ ok: true }));

// React Router routes
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "client/build/index.html"));
});

app.get("/login", (req, res) => {
    res.sendFile(path.join(__dirname, "client/build/index.html"));
});

module.exports = app;
