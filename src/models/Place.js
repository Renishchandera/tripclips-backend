const mongoose = require('mongoose');
const { Schema } = mongoose;

// Sub-schema for location/coordinates
const coordinatesSchema = new Schema({
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  plusCode: { type: String }, // Google Plus Code for easy sharing
  accuracy: { type: String, enum: ['approximate', 'geometric_center', 'rooftop', 'range_interpolated'] }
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
  code: { type: String } // ISO codes for countries, states, etc.
});

// Sub-schema for opening hours
const openingHoursSchema = new Schema({
  day: { 
    type: String, 
    enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
    required: true 
  },
  open: { type: String, required: true }, // Format: "09:00"
  close: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['standard', 'special', 'closed'],
    default: 'standard' 
  },
  description: { type: String } // For special hours like "Holiday hours"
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
  description: { type: String } // "Entrance fee", "Tour cost", etc.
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

// Sub-schema for vibe-based ratings (your unique feature)
const vibeRatingSchema = new Schema({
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
});

// Sub-schema for user reviews
const reviewSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, min: 1, max: 5, required: true },
  vibeRatings: { type: vibeRatingSchema },
  title: { type: String, maxlength: 100 },
  content: { type: String, maxlength: 2000 },
  visitDate: { type: Date },
  travelGroup: { 
    type: String, 
    enum: ['solo', 'couple', 'family', 'friends', 'business'] 
  },
  photos: [{ type: String }], // URLs to review photos
  helpfulVotes: { type: Number, default: 0 },
  isVerified: { type: Boolean, default: false } // Verified stay/visit
}, { timestamps: true });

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
    originalAmount: { type: Number } // For showing discounts
  },
  rating: { type: Number, min: 0, max: 5 },
  reviewCount: { type: Number },
  duration: { type: String }, // "2 hours", "Full day"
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
  details: { type: String } // Additional information
});

// Sub-schema for best times to visit
const bestTimeSchema = new Schema({
  period: { type: String, required: true }, // "January-March", "Weekends", "Morning"
  description: { type: String },
  crowdLevel: { 
    type: String, 
    enum: ['very_low', 'low', 'moderate', 'high', 'very_high'] 
  },
  weather: { type: String } // "Pleasant", "Hot", "Rainy"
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
  categories: [{ type: String, index: true }], // More specific categorization
  
  // Location Details
  coordinates: { type: coordinatesSchema, required: true },
  address: {
    formatted: { type: String, required: true },
    components: [addressComponentSchema]
  },
  timezone: { type: String },
  area: { type: String }, // Neighborhood/district
  elevation: { type: Number }, // In meters
  
  // Descriptive Information
  description: { type: String, maxlength: 5000 },
  shortDescription: { type: String, maxlength: 500 },
  history: { type: String, maxlength: 3000 },
  significance: { type: String, maxlength: 1000 },
  facts: [{ type: String }], // Interesting facts
  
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
    suggested: { type: String }, // "2-3 hours"
    min: { type: Number }, // in minutes
    max: { type: Number }  // in minutes
  },
  capacity: { type: Number }, // Maximum visitors
  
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
  
  // Ratings & Reviews
  averageRating: { type: Number, min: 0, max: 5, default: 0 },
  reviewCount: { type: Number, default: 0 },
  vibeRatings: { type: vibeRatingSchema, default: () => ({}) },
  reviews: [reviewSchema],
  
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
placeSchema.index({ type: 1, averageRating: -1 });
placeSchema.index({ 'address.components.name': 1 });
placeSchema.index({ popularityScore: -1 });
placeSchema.index({ trendingScore: -1 });

// Virtual for geospatial queries
placeSchema.virtual('location').get(function() {
  return {
    type: 'Point',
    coordinates: [this.coordinates.longitude, this.coordinates.latitude]
  };
});

placeSchema.index({ location: '2dsphere' });

// Pre-save middleware to update derived fields
placeSchema.pre('save', function(next) {
  // Calculate average rating from reviews
  if (this.reviews && this.reviews.length > 0) {
    const total = this.reviews.reduce((sum, review) => sum + review.rating, 0);
    this.averageRating = parseFloat((total / this.reviews.length).toFixed(1));
    this.reviewCount = this.reviews.length;
  }
  
  // Update popularity score based on various factors
  this.popularityScore = this.calculatePopularity();
  
  next();
});

// Method to calculate popularity score
placeSchema.methods.calculatePopularity = function() {
  const reviewWeight = this.reviewCount * 0.4;
  const ratingWeight = this.averageRating * 20;
  const videoWeight = this.videos ? this.videos.length * 5 : 0;
  const itineraryWeight = this.itineraries ? this.itineraries.length * 3 : 0;
  
  return reviewWeight + ratingWeight + videoWeight + itineraryWeight;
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
    }
  });
};


// Add text index for search
placeSchema.index({
  name: 'text',
  description: 'text',
  'address.formatted': 'text',
  categories: 'text',
  tags: 'text'
});

// You can also set weights for different fields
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

module.exports = mongoose.model('Place', placeSchema);