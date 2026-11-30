
const mongoose = require("mongoose");
const dns = require("node:dns");

// Configure DNS for MongoDB Atlas
dns.setServers(["1.1.1.1", "8.8.8.8"]);

module.exports = async function connectDB() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing. Create server/.env.");
  }

  await mongoose.connect(process.env.MONGO_URI);

  console.log("MongoDB connected successfully");
};
