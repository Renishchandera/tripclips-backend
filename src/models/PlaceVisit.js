const placeVisitSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  place: { type: Schema.Types.ObjectId, ref: 'Place', required: true },
  visitDate: { type: Date, required: true },
  rating: { type: Number, min: 1, max: 5 },
  photos: [{ type: String }],
  notes: { type: String, maxlength: 1000 },
  travelGroup: { 
    type: String, 
    enum: ['solo', 'couple', 'family', 'friends', 'business'] 
  },
  isPublic: { type: Boolean, default: false }
}, { timestamps: true });

placeVisitSchema.index({ user: 1, place: 1, visitDate: 1 });