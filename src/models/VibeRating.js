const vibeRatingSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  place: { type: Schema.Types.ObjectId, ref: 'Place', required: true },
  ratings: {
    serene: { type: Number, min: 0, max: 100, default: 0 },
    electrifying: { type: Number, min: 0, max: 100, default: 0 },
    instaFamous: { type: Number, min: 0, max: 100, default: 0 },
    authentic: { type: Number, min: 0, max: 100, default: 0 },
    mindBlowing: { type: Number, min: 0, max: 100, default: 0 },
    romantic: { type: Number, min: 0, max: 100, default: 0 },
    adventurous: { type: Number, min: 0, max: 100, default: 0 },
    cultural: { type: Number, min: 0, max: 100, default: 0 },
    familyFriendly: { type: Number, min: 0, max: 100, default: 0 },
    luxury: { type: Number, min: 0, max: 100, default: 0 }
  },
  comment: { type: String, maxlength: 500 }
}, { timestamps: true });

vibeRatingSchema.index({ user: 1, place: 1 }, { unique: true });