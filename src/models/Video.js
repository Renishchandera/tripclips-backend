const mongoose = require("mongoose");

const VideoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    categories: {
      type: [String],
      validate: {
        validator: function (val) {
          return val.length <= 3; // max 3 categories
        },
        message: "A video can have at most 3 categories.",
      },
    },
    tags: [String],
    location: String,
    videoUrl: { type: String, required: true },
    publicId: { type: String, required: true },
    duration: Number,
    thumbnailUrl: String,
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

    // cached counts (fast read)
    likesCount: { type: Number, default: 0 },
    viewsCount: {type: Number, default: 0},
    commentsCount: { type: Number, default: 0 },
    
  }
,
  { timestamps: true }
);

module.exports = mongoose.model("Video", VideoSchema);
