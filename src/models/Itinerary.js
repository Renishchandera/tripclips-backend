// models/Itinerary.js
const mongoose = require('mongoose');

const transportationSchema = new mongoose.Schema({
  mode: {
    type: String,
    enum: ['walking', 'driving', 'taxi', 'bus', 'train', 'flight', 'bicycle', 'boat', 'other'],
    required: true
  },
  duration: String,
  distance: String,
  notes: String,
  estimatedCost: Number
}, { _id: false });

const activitySchema = new mongoose.Schema({
  // Unified place reference - can be from DB or custom
  place: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Place'
  },
  customPlace: {
    name: String,
    address: String,
    type: {
      type: String,
      enum: ['attraction', 'restaurant', 'accommodation', 'shopping', 'transport', 'other']
    },
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  
  // Timing
  startTime: String,
  endTime: String,
  duration: Number,
  
  // Core activity info
  title: {
    type: String,
    required: true
  },
  description: String,
  category: {
    type: String,
    enum: ['accommodation', 'dining', 'sightseeing', 'activity', 'shopping', 'transport', 'other'],
    default: 'sightseeing'
  },
  
  // Status
  status: {
    type: String,
    enum: ['planned', 'booked', 'confirmed', 'completed', 'cancelled'],
    default: 'planned'
  },
  
  // Costs
  estimatedCost: Number,
  actualCost: Number,
  currency: {
    type: String,
    default: 'USD'
  },
  
  // Additional info
  notes: String,
  priority: {
    type: String,
    enum: ['must-do', 'nice-to-have', 'optional'],
    default: 'must-do'
  },
  order: Number,
  
  // Media
  photos: [String],
  videos: [String],
  documents: [String]
}, { timestamps: true });

const daySchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true
  },
  title: String,
  notes: String,
  
  // Location for the day
  location: {
    place: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Place'
    },
    customLocation: String
  },
  
  activities: [activitySchema],
  transportation: [transportationSchema],
  
  // Daily budget
  estimatedBudget: Number,
  actualSpent: Number
}, { timestamps: true });

const packingItemSchema = new mongoose.Schema({
  item: String,
  category: {
    type: String,
    enum: ['clothing', 'electronics', 'toiletries', 'documents', 'medications', 'outdoor', 'other']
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
    enum: ['accommodation', 'food', 'transport', 'activities', 'shopping', 'other']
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
  }
}, { timestamps: true });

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
  startDate: Date,
  endDate: Date,
  duration: Number,
  
  // Destinations
  destinations: [{
    place: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Place'
    },
    customDestination: String,
    order: Number
  }],
  
  // Linked videos
  linkedVideos: [{
    video: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Video'
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Privacy & sharing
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
    totalEstimated: {
      type: Number,
      default: 0
    },
    totalActual: {
      type: Number,
      default: 0
    },
    currency: {
      type: String,
      default: 'USD'
    },
    breakdown: {
      accommodation: { type: Number, default: 0 },
      transportation: { type: Number, default: 0 },
      food: { type: Number, default: 0 },
      activities: { type: Number, default: 0 },
      shopping: { type: Number, default: 0 },
      other: { type: Number, default: 0 }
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

// Pre-save middleware
itinerarySchema.pre('save', function(next) {
  // Update duration
  if (this.startDate && this.endDate) {
    this.duration = this.tripDuration;
  }
  
  // Auto-update status based on dates
  if (this.startDate && this.endDate && !this.isModified('status')) {
    const now = new Date();
    const start = new Date(this.startDate);
    const end = new Date(this.endDate);
    
    if (now > end) {
      this.status = 'completed';
    } else if (now >= start && now <= end) {
      this.status = 'in-progress';
    } else if (now < start && this.status === 'planning') {
      this.status = 'upcoming';
    }
  }
  
  // Generate share token if public and doesn't have one
  if (this.visibility === 'public' && !this.shareableLinkToken) {
    this.shareableLinkToken = require('crypto').randomBytes(16).toString('hex');
  } else if (this.visibility !== 'public') {
    this.shareableLinkToken = null;
  }
  
  next();
});

// Indexes
itinerarySchema.index({ user: 1, createdAt: -1 });
itinerarySchema.index({ visibility: 1, createdAt: -1 });
itinerarySchema.index({ startDate: 1, endDate: 1 });
itinerarySchema.index({ 'collaborators.user': 1 });
itinerarySchema.index({ shareableLinkToken: 1 });

module.exports = mongoose.model('Itinerary', itinerarySchema);