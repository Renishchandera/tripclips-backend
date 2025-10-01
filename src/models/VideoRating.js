// models/VideoRating.js
const mongoose = require("mongoose");

const videoRatingSchema = new mongoose.Schema(
  {
    video: { type: mongoose.Schema.Types.ObjectId, ref: "Video", required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },


    // Vibe scores (0–5 each)
    vibes: {
      relaxing: { type: Number, min: 0, max: 5, default: 0 },
      adventurous: { type: Number, min: 0, max: 5, default: 0 },
      cultural: { type: Number, min: 0, max: 5, default: 0 },
      romantic: { type: Number, min: 0, max: 5, default: 0 },
      party: { type: Number, min: 0, max: 5, default: 0 },
    }
  },
  { timestamps: true }
);

// Prevent duplicate rating per user per video
videoRatingSchema.index({ video: 1, user: 1 }, { unique: true });

module.exports = mongoose.model("VideoRating", videoRatingSchema);
