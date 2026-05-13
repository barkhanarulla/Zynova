// config/database.js
// FIX: Changed MONGODB_URL to match the .env variable name MONGO_URI
// OR keep MONGODB_URL and rename the .env key (we chose to unify to MONGODB_URL)

const mongoose = require("mongoose");
require("dotenv").config();

const connectDB = async () => {
  try {
    // FIX: use MONGODB_URL consistently (update .env to use this key too)
    const mongoUri = process.env.MONGODB_URL || process.env.MONGO_URI;
    
    if (!mongoUri) {
      throw new Error("MongoDB URI not found in environment variables (MONGODB_URL)");
    }

    await mongoose.connect(mongoUri);
    // FIX: Removed deprecated useNewUrlParser and useUnifiedTopology options
    // These are no-ops in Mongoose 8.x and cause deprecation warnings

    console.log("✅ MongoDB Connected Successfully");
  } catch (error) {
    console.error("❌ MongoDB Connection Failed:", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
