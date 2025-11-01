// models/VibeRating.js
const mongoose = require('mongoose');
const { Schema } = mongoose;

const vibeRatingSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  place: { type: Schema.Types.ObjectId, ref: 'Place', required: true },
  ratings: {
    serene: { type: Number, min: 0, max: 100, default: 0 },
    adventurous: { type: Number, min: 0, max: 100, default: 0 },
    cultural: { type: Number, min: 0, max: 100, default: 0 },
    romantic: { type: Number, min: 0, max: 100, default: 0 },
    familyFriendly: { type: Number, min: 0, max: 100, default: 0 },
    luxury: { type: Number, min: 0, max: 100, default: 0 },
    photogenic: { type: Number, min: 0, max: 100, default: 0 },
    authentic: { type: Number, min: 0, max: 100, default: 0 },
    mindBlowing: { type: Number, min: 0, max: 100, default: 0 },
    electrifying: { type: Number, min: 0, max: 100, default: 0 },
    nature: { type: Number, min: 0, max: 100, default: 0 },
    historical: { type: Number, min: 0, max: 100, default: 0 },
    culinary: { type: Number, min: 0, max: 100, default: 0 },
    artistic: { type: Number, min: 0, max: 100, default: 0 },
    wellness: { type: Number, min: 0, max: 100, default: 0 }
  },
  comment: { type: String, maxlength: 500 }
}, { 
  timestamps: true 
});

// Compound index to ensure one rating per user per place
vibeRatingSchema.index({ user: 1, place: 1 }, { unique: true });

// Index for querying by place
vibeRatingSchema.index({ place: 1 });

// Method to calculate total vibe score
vibeRatingSchema.methods.getTotalScore = function() {
  const ratings = Object.values(this.ratings).filter(score => score > 0);
  return ratings.length > 0 ? ratings.reduce((sum, score) => sum + score, 0) / ratings.length : 0;
};

module.exports = mongoose.model('VibeRating', vibeRatingSchema);