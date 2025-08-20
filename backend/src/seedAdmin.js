require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

async function seedAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    const email = "admin@example.com";
    const password = "Admin@123"; // must follow password rules
    const name = "This is the seeded admin account"; // ≥20 chars

    const existing = await User.findOne({ email });
    if (existing) {
      console.log("⚠️ Admin already exists");
      return process.exit(0);
    }

    const hashed = await bcrypt.hash(password, 10);

    const admin = new User({
      name,
      email,
      password: hashed,
      role: "ADMIN",
      address: "Admin HQ Address",
    });

    await admin.save();
    console.log(" Admin seeded:", { email, password });
    process.exit(0);
  } catch (err) {
    console.error("Error seeding admin:", err.message);
    process.exit(1);
  }
}

seedAdmin();
