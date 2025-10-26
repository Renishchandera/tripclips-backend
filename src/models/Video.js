const mongoose = require("mongoose");

const VideoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String, // Contains hashtags, mentions, links
    categories: {
      type: [String],
      validate: {
        validator: function (val) {
          return val.length <= 3;
        },
        message: "A video can have at most 3 categories.",
      },
    },
    // REMOVED: tags field - now using hashtags from description
    location: String,
    videoUrl: { type: String, required: true },
    publicId: { type: String, required: true },
    duration: Number,
    thumbnailUrl: String,
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

    // Search optimization - extract hashtags automatically
    searchKeywords: [String],
    
    // Cached counts
    likesCount: { type: Number, default: 0 },
    viewsCount: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Auto-extract hashtags for search optimization
VideoSchema.pre('save', function(next) {
  const keywords = [];
  
   // Add title words (most important)
  const titleWords = this.title.toLowerCase()
    .split(/\s+/)
    .filter(word => word.length > 2); // Filter out short words
  keywords.push(...titleWords);
  
  
  // Extract hashtags from description (for search)
  const hashtags = (this.description?.match(/#[\w]+/g) || [])
    .map(tag => tag.slice(1).toLowerCase());
  keywords.push(...hashtags);
  
  
  // Add categories
  keywords.push(...this.categories.map(cat => cat.toLowerCase()));
  
  // Add location if provided
  if (this.location) {
    const locationWords = this.location.toLowerCase()
      .split(/\s*,\s*/)
      .filter(word => word.length > 2);
    keywords.push(...locationWords);
  }
  
  // Remove duplicates and empty strings
  this.searchKeywords = [...new Set(keywords.filter(k => k.length > 0))];
  
  next();
});

module.exports = mongoose.model("Video", VideoSchema);