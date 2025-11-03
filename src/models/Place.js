const mongoose = require('mongoose');
const { Schema } = mongoose;

// Sub-schema for location/coordinates
const coordinatesSchema = new Schema({
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  plusCode: { type: String },
  accuracy: { 
    type: String, 
    enum: ['approximate', 'geometric_center', 'rooftop', 'range_interpolated'],
    default: 'approximate'
  }
});

// Sub-schema for address components
const addressComponentSchema = new Schema({
  type: { 
    type: String, 
    enum: [
      'street_number', 'route', 'neighborhood', 'locality', 
      'administrative_area_level_3', 'administrative_area_level_2',
      'administrative_area_level_1', 'country', 'postal_code', 'postal_town'
    ],
    required: true 
  },
  name: { type: String, required: true },
  shortName: { type: String },
  code: { type: String }
});

// Sub-schema for opening hours
const openingHoursSchema = new Schema({
  day: { 
    type: String, 
    enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
    required: true 
  },
  open: { type: String, required: true },
  close: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['standard', 'special', 'closed'],
    default: 'standard' 
  },
  description: { type: String }
});

// Sub-schema for pricing information
const pricingSchema = new Schema({
  level: { 
    type: String, 
    enum: ['free', 'very_cheap', 'cheap', 'moderate', 'expensive', 'very_expensive', 'luxury'],
    required: true 
  },
  currency: { type: String, default: 'USD' },
  approximateCost: { 
    adult: { type: Number },
    child: { type: Number },
    senior: { type: Number },
    student: { type: Number },
    family: { type: Number }
  },
  description: { type: String }
});

// Sub-schema for contact information
const contactSchema = new Schema({
  phone: {
    international: { type: String },
    local: { type: String }
  },
  email: { type: String },
  website: { type: String },
  socialMedia: {
    facebook: { type: String },
    instagram: { type: String },
    twitter: { type: String },
    youtube: { type: String }
  }
});

// Sub-schema for vibe-based ratings (aggregated from user votes)
const vibeRatingSchema = new Schema({
  serene: { 
    total: { type: Number, default: 0 },
    count: { type: Number, default: 0 },
    average: { type: Number, default: 0 }
  },
  adventurous: { 
    total: { type: Number, default: 0 },
    count: { type: Number, default: 0 },
    average: { type: Number, default: 0 }
  },
  cultural: { 
    total: { type: Number, default: 0 },
    count: { type: Number, default: 0 },
    average: { type: Number, default: 0 }
  },
  romantic: { 
    total: { type: Number, default: 0 },
    count: { type: Number, default: 0 },
    average: { type: Number, default: 0 }
  },
  familyFriendly: { 
    total: { type: Number, default: 0 },
    count: { type: Number, default: 0 },
    average: { type: Number, default: 0 }
  },
  luxury: { 
    total: { type: Number, default: 0 },
    count: { type: Number, default: 0 },
    average: { type: Number, default: 0 }
  },
  photogenic: { 
    total: { type: Number, default: 0 },
    count: { type: Number, default: 0 },
    average: { type: Number, default: 0 }
  },
  authentic: { 
    total: { type: Number, default: 0 },
    count: { type: Number, default: 0 },
    average: { type: Number, default: 0 }
  },
  mindBlowing: { 
    total: { type: Number, default: 0 },
    count: { type: Number, default: 0 },
    average: { type: Number, default: 0 }
  },
  electrifying: { 
    total: { type: Number, default: 0 },
    count: { type: Number, default: 0 },
    average: { type: Number, default: 0 }
  },
  nature: { 
    total: { type: Number, default: 0 },
    count: { type: Number, default: 0 },
    average: { type: Number, default: 0 }
  },
  historical: { 
    total: { type: Number, default: 0 },
    count: { type: Number, default: 0 },
    average: { type: Number, default: 0 }
  },
  culinary: { 
    total: { type: Number, default: 0 },
    count: { type: Number, default: 0 },
    average: { type: Number, default: 0 }
  },
  artistic: { 
    total: { type: Number, default: 0 },
    count: { type: Number, default: 0 },
    average: { type: Number, default: 0 }
  },
  wellness: { 
    total: { type: Number, default: 0 },
    count: { type: Number, default: 0 },
    average: { type: Number, default: 0 }
  }
});

// Sub-schema for booking information
const bookingOptionSchema = new Schema({
  provider: { 
    type: String, 
    enum: ['tripadvisor', 'getyourguide', 'viator', 'airbnb_experiences', 'local_provider', 'official_site'],
    required: true 
  },
  name: { type: String, required: true },
  url: { type: String, required: true },
  price: { 
    amount: { type: Number },
    currency: { type: String, default: 'USD' },
    originalAmount: { type: Number }
  },
  rating: { type: Number, min: 0, max: 5 },
  reviewCount: { type: Number },
  duration: { type: String },
  cancellationPolicy: { 
    type: String, 
    enum: ['free', 'strict', 'moderate', 'flexible'] 
  },
  instantConfirmation: { type: Boolean, default: false }
});

// Sub-schema for amenities/facilities
const amenitySchema = new Schema({
  category: { 
    type: String, 
    enum: [
      'accessibility', 'parking', 'transportation', 'services', 
      'facilities', 'dining', 'payment', 'sustainability'
    ],
    required: true 
  },
  name: { type: String, required: true },
  available: { type: Boolean, default: true },
  details: { type: String }
});

// Sub-schema for best times to visit
const bestTimeSchema = new Schema({
  period: { type: String, required: true },
  description: { type: String },
  crowdLevel: { 
    type: String, 
    enum: ['very_low', 'low', 'moderate', 'high', 'very_high'] 
  },
  weather: { type: String }
});

// Main Place Schema
const placeSchema = new Schema({
  // Basic Identification
  name: { type: String, required: true, index: true },
  type: { 
    type: String, 
    required: true,
    enum: [
      'attraction', 'landmark', 'museum', 'park', 'beach', 'temple', 'church',
      'mosque', 'shopping', 'restaurant', 'cafe', 'bar', 'hotel', 'hostel',
      'viewpoint', 'hiking_trail', 'adventure', 'cultural', 'historical',
      'entertainment', 'sports', 'natural', 'educational', 'spiritual'
    ]
  },
  categories: [{ type: String, index: true }],
  
  // Location Details
  coordinates: { type: coordinatesSchema, required: true },
  address: {
    formatted: { type: String, required: true },
    components: [addressComponentSchema]
  },
  timezone: { type: String },
  area: { type: String },
  elevation: { type: Number },
  
  // Descriptive Information
  description: { type: String, maxlength: 5000 },
  shortDescription: { type: String, maxlength: 500 },
  history: { type: String, maxlength: 3000 },
  significance: { type: String, maxlength: 1000 },
  facts: [{ type: String }],
  
  // Media
  mainImage: { type: String, required: true },
  images: [{ 
    url: { type: String, required: true },
    caption: { type: String },
    credit: { type: String }
  }],
  videos: [{ type: Schema.Types.ObjectId, ref: 'Video' }],
  virtualTours: [{ 
    url: { type: String },
    type: { type: String, enum: ['360', 'video', 'interactive'] }
  }],
  
  // Operational Details
  openingHours: [openingHoursSchema],
  bestTimesToVisit: [bestTimeSchema],
  pricing: { type: pricingSchema },
  duration: { 
    suggested: { type: String },
    min: { type: Number },
    max: { type: Number }
  },
  capacity: { type: Number },
  
  // Contact & Booking
  contact: { type: contactSchema },
  bookingOptions: [bookingOptionSchema],
  reservationRequired: { type: Boolean, default: false },
  
  // Amenities & Facilities
  amenities: [amenitySchema],
  accessibility: {
    wheelchair: { type: Boolean, default: false },
    visuallyImpaired: { type: Boolean, default: false },
    hearingImpaired: { type: Boolean, default: false },
    details: { type: String }
  },
  
  // Vibe Ratings (Aggregated from user votes)
  vibeRatings: { 
    type: vibeRatingSchema, 
     default: () => ({
    serene: { total: 0, count: 0, average: 0 },
    adventurous: { total: 0, count: 0, average: 0 },
    cultural: { total: 0, count: 0, average: 0 },
    romantic: { total: 0, count: 0, average: 0 },
    familyFriendly: { total: 0, count: 0, average: 0 },
    luxury: { total: 0, count: 0, average: 0 },
    photogenic: { total: 0, count: 0, average: 0 },
    authentic: { total: 0, count: 0, average: 0 },
    mindBlowing: { total: 0, count: 0, average: 0 },
    electrifying: { total: 0, count: 0, average: 0 },
    nature: { total: 0, count: 0, average: 0 },
    historical: { total: 0, count: 0, average: 0 },
    culinary: { total: 0, count: 0, average: 0 },
    artistic: { total: 0, count: 0, average: 0 },
    wellness: { total: 0, count: 0, average: 0 }
  })
  },
  
  // Social Proof
  popularityScore: { type: Number, default: 0 },
  trendingScore: { type: Number, default: 0 },
  featured: { type: Boolean, default: false },
  
  // Related Content
  nearbyPlaces: [{ type: Schema.Types.ObjectId, ref: 'Place' }],
  similarPlaces: [{ type: Schema.Types.ObjectId, ref: 'Place' }],
  itineraries: [{ type: Schema.Types.ObjectId, ref: 'Itinerary' }],
  
  // Metadata
  source: { 
    type: String, 
    enum: ['user_generated', 'official', 'partner', 'curated'],
    default: 'user_generated'
  },
  verified: { type: Boolean, default: false },
  lastVerified: { type: Date },
  contributedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  tags: [{ type: String, index: true }],
  
  // Administrative
  status: { 
    type: String, 
    enum: ['active', 'closed_temporarily', 'closed_permanently', 'under_renovation'],
    default: 'active'
  },
  seasonality: {
    type: String,
    enum: ['year_round', 'seasonal', 'weather_dependent']
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for optimal querying
placeSchema.index({ 'coordinates.latitude': 1, 'coordinates.longitude': 1 });
placeSchema.index({ type: 1, popularityScore: -1 });
placeSchema.index({ 'address.formatted': 'text' });
placeSchema.index({ popularityScore: -1 });
placeSchema.index({ trendingScore: -1 });

// Virtual for geospatial queries
placeSchema.virtual('location').get(function() {
  if (!this.coordinates || 
      typeof this.coordinates.longitude === 'undefined' || 
      typeof this.coordinates.latitude === 'undefined') {
    return null;
  }
  
  return {
    type: 'Point',
    coordinates: [this.coordinates.longitude, this.coordinates.latitude]
  };
});
placeSchema.index({ location: '2dsphere' });

// Text search index
placeSchema.index({
  name: 'text',
  description: 'text',
  'address.formatted': 'text',
  categories: 'text',
  tags: 'text'
}, {
  weights: {
    name: 10,
    categories: 5,
    tags: 5,
    description: 3,
    'address.formatted': 2
  },
  name: 'text_search_index'
});

// Pre-save middleware to update derived fields
placeSchema.pre('save', function(next) {
  // Update popularity score
  this.popularityScore = this.calculatePopularity();
  
  // Update vibe rating averages
  this.updateVibeAverages();
  
  next();
});

// Method to calculate popularity score
// Update the calculatePopularity method (around line 310) to include all vibes:
placeSchema.methods.calculatePopularity = function() {
  const baseScore = 100;
  const allVibes = [
    'serene', 'adventurous', 'cultural', 'romantic', 'familyFriendly',
    'luxury', 'photogenic', 'authentic', 'mindBlowing', 'electrifying',
    'nature', 'historical', 'culinary', 'artistic', 'wellness'
  ];
  
  const vibeWeight = allVibes.reduce((sum, vibe) => {
    return sum + (this.vibeRatings[vibe]?.average || 0);
  }, 0) / allVibes.length;
  
  const mediaWeight = (this.images?.length || 0) * 2;
  const videoWeight = (this.videos?.length || 0) * 5;
  
  return baseScore + vibeWeight + mediaWeight + videoWeight;
};

// Method to update vibe rating averages

placeSchema.methods.updateVibeAverages = function() {
  const vibeTypes = [
    'serene', 'adventurous', 'cultural', 'romantic', 'familyFriendly',
    'luxury', 'photogenic', 'authentic', 'mindBlowing', 'electrifying',
    'nature', 'historical', 'culinary', 'artistic', 'wellness'
  ];
  
  vibeTypes.forEach(vibe => {
    if (this.vibeRatings[vibe].count > 0) {
      this.vibeRatings[vibe].average = Math.round(
        this.vibeRatings[vibe].total / this.vibeRatings[vibe].count
      );
    }
  });
};

// Method to add a vibe rating
placeSchema.methods.addVibeRating = function(vibeType, rating, userId) {
  if (!this.vibeRatings) {
    this.vibeRatings = {};
  }
  
  if (!this.vibeRatings[vibeType]) {
    this.vibeRatings[vibeType] = { total: 0, count: 0, average: 0 };
  }
  
  this.vibeRatings[vibeType].total += rating;
  this.vibeRatings[vibeType].count += 1;
  this.vibeRatings[vibeType].average = Math.round(
    this.vibeRatings[vibeType].total / this.vibeRatings[vibeType].count
  );
  
  return this.save();
};

// Static method for nearby places search
placeSchema.statics.findNearby = function(longitude, latitude, maxDistance = 5000) {
  return this.find({
    location: {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: [longitude, latitude]
        },
        $maxDistance: maxDistance
      }
    },
    status: 'active'
  });
};

// Static method to get places by vibe
placeSchema.statics.findByVibe = function(vibeType, minScore = 70, limit = 20) {
  const vibeField = `vibeRatings.${vibeType}.average`;
  
  return this.find({
    [vibeField]: { $gte: minScore },
    status: 'active'
  })
  .sort({ [vibeField]: -1 })
  .limit(limit);
};




module.exports = mongoose.model('Place', placeSchema);