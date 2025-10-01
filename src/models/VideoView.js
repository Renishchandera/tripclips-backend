// models/VideoView.js
const mongoose = require("mongoose");

const VideoViewSchema = new mongoose.Schema(
  {
    user: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User",
      default: null
    },
    video: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "Video", 
      required: true 
    },
    ipAddress: { type: String, required: true },
    userAgent: { type: String },
    sessionId: { type: String }, // Browser session
    watchDuration: { type: Number, default: 0 }, // Seconds watched
    completed: { type: Boolean, default: false }, // Watched significant portion
    isValidView: { type: Boolean, default: true }, // Mark suspicious views
    country: { type: String }, // Geographic data for analytics
    deviceType: { type: String }, // mobile, desktop, tablet
  },
  { timestamps: true }
);

// Index for frequent queries
VideoViewSchema.index({ video: 1, createdAt: -1 });
VideoViewSchema.index({ user: 1, video: 1 });
VideoViewSchema.index({ ipAddress: 1, video: 1 });
VideoViewSchema.index({ sessionId: 1, video: 1 });

// TTL for raw data (keep 30 days for analytics)
VideoViewSchema.index({ createdAt: 1 }, { expireAfterSeconds: 2592000 });

module.exports = mongoose.model("VideoView", VideoViewSchema);