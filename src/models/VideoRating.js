// models/VideoRating.js
const mongoose = require("mongoose");

const videoRatingSchema = new mongoose.Schema(
  {
    video: { type: mongoose.Schema.Types.ObjectId, ref: "Video", required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    // Classic 5-star rating
    stars: { type: Number, min: 1, max: 5 },

    // Vibe scores (0–5 each)
    vibes: {
      relaxing: { type: Number, min: 0, max: 5, default: 0 },
      adventurous: { type: Number, min: 0, max: 5, default: 0 },
      cultural: { type: Number, min: 0, max: 5, default: 0 },
      romantic: { type: Number, min: 0, max: 5, default: 0 },
      party: { type: Number, min: 0, max: 5, default: 0 },
    },

    // Optional review
    review: { type: String, trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);

// Prevent duplicate rating per user per video
videoRatingSchema.index({ video: 1, user: 1 }, { unique: true });

module.exports = mongoose.model("VideoRating", videoRatingSchema);
