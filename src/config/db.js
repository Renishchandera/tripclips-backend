const mongoose = require("mongoose");

async function connectDB() {
  await mongoose.connect(process.env.MONGO_URI, { maxPoolSize: 20 });
  console.log("✅ MongoDB connected");
}
module.exports = connectDB;
