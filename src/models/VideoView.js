// models/VideoView.js
const mongoose = require("mongoose");

const VideoViewSchema = new mongoose.Schema(
  {
    user: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User" 
    }, // Optional - can be null for anonymous views
    video: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "Video", 
      required: true 
    },
    ipAddress: { type: String }, // To prevent spam from same IP
  },
  { timestamps: true }
);

// Prevent duplicate views from same user/IP within a short time
VideoViewSchema.index({ video: 1, user: 1 }, { unique: true, sparse: true });
VideoViewSchema.index({ video: 1, ipAddress: 1 }, { unique: true, sparse: true });
VideoViewSchema.index({ createdAt: 1 }, { expireAfterSeconds: 86400 }); // Auto-delete after 24h for accurate daily counts

module.exports = mongoose.model("VideoView", VideoViewSchema);