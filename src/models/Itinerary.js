// models/Itinerary.js
const mongoose = require('mongoose');

const transportationSchema = new mongoose.Schema({
  mode: {
    type: String,
    enum: ['walking', 'driving', 'taxi', 'bus', 'train', 'flight', 'bicycle', 'boat', 'other'],
    required: true
  },
  duration: String, // "15 mins", "2 hours"
  distance: String, // "5 km", "200 miles"
  notes: String,
  estimatedCost: Number
});

const activitySchema = new mongoose.Schema({
  // Core activity information
  place: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Place',
    required: false // Can be null for custom activities
  },
  customPlaceName: String,
  customPlaceDetails: {
    address: String,
    type: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  
  // Timing
  startTime: String, // "09:00" - 24h format
  endTime: String,   // "11:30"
  duration: Number,  // in minutes (calculated)
  flexibleTiming: {
    type: Boolean,
    default: false
  },
  
  // Activity details
  title: String, // Auto-generated from place name or custom
  description: String,
  category: {
    type: String,
    enum: ['accommodation', 'dining', 'sightseeing', 'activity', 'shopping', 'transport', 'relaxation', 'other'],
    default: 'sightseeing'
  },
  
  // Status & booking
  status: {
    type: String,
    enum: ['planned', 'booked', 'confirmed', 'completed', 'cancelled'],
    default: 'planned'
  },
  bookingInfo: {
    confirmationNumber: String,
    provider: String,
    cost: Number,
    notes: String
  },
  
  // Costs
  estimatedCost: Number,
  actualCost: Number,
  currency: {
    type: String,
    default: 'USD'
  },
  
  // Metadata
  notes: String,
  priority: {
    type: String,
    enum: ['must-do', 'nice-to-have', 'optional'],
    default: 'must-do'
  },
  order: Number, // For drag & drop ordering
  
  // Media & attachments
  photos: [String],
  documents: [String],
  
  // Weather considerations
  weatherDependent: {
    type: Boolean,
    default: false
  },
  indoorActivity: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

const daySchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true
  },
  title: String,
  notes: String,
  
  // Location for the day (main destination)
  location: {
    place: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Place'
    },
    customLocation: String
  },
  
  // Activities with transportation between them
  activities: [activitySchema],
  
  // Transportation between activities
  transportation: [transportationSchema],
  
  // Daily summary
  estimatedBudget: Number,
  actualSpent: Number,
  dailySummary: String,
  
  // Weather data (can be populated from external API)
  weather: {
    high: Number,
    low: Number,
    condition: String,
    icon: String
  }
}, { timestamps: true });

const packingItemSchema = new mongoose.Schema({
  item: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['clothing', 'electronics', 'toiletries', 'documents', 'medications', 'outdoor', 'other'],
    required: true
  },
  quantity: {
    type: Number,
    default: 1
  },
  isPacked: {
    type: Boolean,
    default: false
  },
  important: {
    type: Boolean,
    default: false
  },
  notes: String
});

const expenseSchema = new mongoose.Schema({
  category: {
    type: String,
    enum: ['accommodation', 'food', 'transport', 'activities', 'shopping', 'other'],
    required: true
  },
  description: String,
  amount: Number,
  currency: {
    type: String,
    default: 'USD'
  },
  date: Date,
  paidBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  splitBetween: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    amount: Number
  }]
});

const itinerarySchema = new mongoose.Schema({
  // Basic info
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    maxlength: 500
  },
  
  // Ownership & sharing
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  collaborators: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    role: {
      type: String,
      enum: ['viewer', 'editor'],
      default: 'viewer'
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Trip details
  travelGroup: String,
  travelerCount: {
    adults: { type: Number, default: 1 },
    children: { type: Number, default: 0 },
    infants: { type: Number, default: 0 }
  },
  
  // Dates
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  duration: Number, // in days (calculated)
  
  // Destinations
  destinations: [{
    place: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Place'
    },
    customDestination: String,
    order: Number
  }],
  
  // Main places referenced in this itinerary (for quick queries)
  referencedPlaces: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Place'
  }],
  
  // Privacy
  visibility: {
    type: String,
    enum: ['private', 'shared', 'public'],
    default: 'private'
  },
  shareableLinkToken: String,
  
  // Content
  days: [daySchema],
  packingList: [packingItemSchema],
  expenses: [expenseSchema],
  
  // Budget
  budget: {
    totalEstimated: Number,
    totalActual: Number,
    currency: {
      type: String,
      default: 'USD'
    },
    breakdown: {
      accommodation: Number,
      transportation: Number,
      food: Number,
      activities: Number,
      shopping: Number,
      other: Number
    }
  },
  
  // Media
  coverImage: String,
  photos: [String],
  
  // Status
  status: {
    type: String,
    enum: ['planning', 'upcoming', 'in-progress', 'completed', 'cancelled'],
    default: 'planning'
  },
  
  // Settings
  settings: {
    autoCalculateDuration: { type: Boolean, default: true },
    showWeather: { type: Boolean, default: true },
    showBudget: { type: Boolean, default: true },
    timeFormat: { type: String, enum: ['12h', '24h'], default: '12h' }
  },
  
  // Analytics
  views: { type: Number, default: 0 },
  likes: { type: Number, default: 0 },
  shares: { type: Number, default: 0 }
  
}, {
  timestamps: true
});

// Virtual for duration calculation
itinerarySchema.virtual('tripDuration').get(function() {
  if (this.startDate && this.endDate) {
    const diffTime = Math.abs(this.endDate - this.startDate);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  }
  return 0;
});

// Pre-save middleware to update duration and referenced places
itinerarySchema.pre('save', function(next) {
  // Update duration
  if (this.startDate && this.endDate) {
    this.duration = this.tripDuration;
  }
  
  // Update referenced places from activities
  const placeIds = new Set();
  this.days.forEach(day => {
    day.activities.forEach(activity => {
      if (activity.place) {
        placeIds.add(activity.place.toString());
      }
    });
  });
  
  this.referencedPlaces = Array.from(placeIds);
  next();
});

// Index for better performance
itinerarySchema.index({ user: 1, createdAt: -1 });
itinerarySchema.index({ 'destinations.place': 1 });
itinerarySchema.index({ visibility: 1, createdAt: -1 });
itinerarySchema.index({ startDate: 1, endDate: 1 });

module.exports = mongoose.model('Itinerary', itinerarySchema);