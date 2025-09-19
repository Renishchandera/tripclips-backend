// models/Save.js
const mongoose = require("mongoose");

const saveSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    // Dynamic entity reference
    entityType: {
      type: String,
      enum: ["Video", "Place", "Itinerary"],
      required: true,
    },
    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      refPath: "entityType",
    },

    // Which collection this belongs to
    collection: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SaveCollection",
    },

    // Allow custom notes (like "Watch later", "Go here next trip")
    note: String,
  },
  { timestamps: true }
);

// Ensure uniqueness: same user cannot save the same entity twice in the same collection
saveSchema.index(
  { user: 1, entityType: 1, entityId: 1, collection: 1 },
  { unique: true }
);

module.exports = mongoose.model("Save", saveSchema);
