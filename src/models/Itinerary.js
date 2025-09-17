// models/Itinerary.js
const mongoose = require('mongoose');

const daySchema = new mongoose.Schema({
  // Date for this specific day (e.g., "2023-10-28")
  date: {
    type: Date,
    required: true
  },
  // A title for the day (Optional, can be auto-generated: "Day 1: Exploring Rome")
  title: String,
  // Notes for the entire day (e.g., "Remember to buy museum tickets online")
  notes: String,
  // The list of activities for this day
  activities: [{
    // Reference to the Place from your database (if it exists)
    placeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Place'
    },
    // If the place is not in the DB, users can manually enter a name
    customPlaceName: String,
    // The time for this activity (e.g., "09:00", "14:30")
    // Storing as String is simpler for UI. Alternatively, use a Date object for precision.
    startTime: String,
    endTime: String,
    // Activity-specific notes (e.g., "Meet Sarah at the entrance", "Order the pasta")
    notes: String,
    // For custom ordering within a day (to handle drag & drop)
    order: Number,
    // Transportation mode to next activity (e.g., "walking", "taxi", "train", "15 min drive")
    transportation: {
      mode: String,
      duration: String // "15 mins"
    },
    // Estimated cost for this activity
    estimatedCost: Number,
    // Booking confirmation number or info
    bookingInfo: String,
    // Status (e.g., "confirmed", "idea", "booked")
    status: {
      type: String,
      enum: ['idea', 'planned', 'booked', 'completed'],
      default: 'idea'
    }
  }],
  // Total estimated budget for the day (can be calculated)
  estimatedBudget: Number
});

const itinerarySchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: String,
  // Reference to the creator
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Who is this trip with? (e.g., "Solo", "Family", "Friends - Alex & Sam")
  travelGroup: String,
  // Trip duration
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  // Destination(s) - could be a country, city, or multiple
  destinations: [String],
  // Privacy setting
  visibility: {
    type: String,
    enum: ['private', 'shared', 'public'],
    default: 'private'
  },
  // If shared, who has access? (Array of user IDs or shareable link token)
  sharedWith: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  shareableLinkToken: String, // A unique token for public sharing
  // The core of the itinerary - an array of days
  days: [daySchema],
  // Packing list (could be a separate schema, but simple is better here)
  packingList: [{
    item: String,
    category: String, // e.g., 'Clothing', 'Electronics', 'Toiletries'
    quantity: Number,
    isPacked: {
      type: Boolean,
      default: false
    }
  }],
  // Total estimated budget for the entire trip
  totalEstimatedBudget: Number,
  // Actual spent (could be tracked post-trip)
  totalActualSpent: Number,
  // Cover image for the itinerary
  coverImage: String,
  // Timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update the `updatedAt` field before saving
itinerarySchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Itinerary', itinerarySchema);