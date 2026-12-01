require("dotenv").config();
const connectDB = require("./config/db");
const User = require("./models/User");
const bcrypt = require("bcryptjs");
(async () => {
  try {
    await connectDB();
    const email = "admin@hr.local";
    const existing = await User.findOne({ email });
    if (existing) console.log("Admin already exists:", email);
    else {
      await User.create({
        name: "System Administrator",
        email,
        password: await bcrypt.hash("Admin@12345", 12),
        role: "ADMIN",
      });
      console.log("Admin created. Email:", email, "| Password: Admin@12345");
    }
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  } finally {
    const mongoose = require("mongoose");
    await mongoose.disconnect();
  }
})();
