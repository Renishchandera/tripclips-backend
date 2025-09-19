// models/SaveCollection.js
const mongoose = require("mongoose");

const saveCollectionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true }, 
    description: { type: String, trim: true },

    // Owner of this collection
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    // Visibility settings
    visibility: {
      type: String,
      enum: ["private", "shared", "public"],
      default: "private",
    },

    // Optional cover image (could be first saved item's thumbnail, or user-uploaded)
    coverImage: String,

    // Cached stats
    savesCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// A user cannot have two collections with the same name
saveCollectionSchema.index({ user: 1, name: 1 }, { unique: true });

module.exports = mongoose.model("SaveCollection", saveCollectionSchema);
