const Place = require("../models/Place");
const VibeRating = require("../models/VibeRating");
const { validationResult } = require('express-validator');
const mongoose = require('mongoose');

// Get all places with filtering and pagination
exports.getAllPlaces = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      type,
      category,
      vibeType,
      minVibeScore,
      maxDistance,
      longitude,
      latitude,
      search,
      sortBy = 'popularityScore',
      sortOrder = 'desc'
    } = req.query;

    const skip = (page - 1) * limit;
    let query = { status: 'active' };

    // Filter by type
    if (type) {
      query.type = type;
    }

    // Filter by category
    if (category) {
      query.categories = category;
    }

    // Filter by vibe type and minimum score
    if (vibeType && minVibeScore) {
      const vibeField = `vibeRatings.${vibeType}.average`;
      query[vibeField] = { $gte: parseInt(minVibeScore) };
    }

    // Text search
    if (search) {
      query.$text = { $search: search };
    }

    // Build sort object
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    let places;
    let total;

    // Geospatial query if coordinates provided
    if (longitude && latitude && maxDistance) {
      places = await Place.find({
        ...query,
        location: {
          $near: {
            $geometry: {
              type: 'Point',
              coordinates: [parseFloat(longitude), parseFloat(latitude)]
            },
            $maxDistance: parseInt(maxDistance)
          }
        }
      })
        .populate('contributedBy', 'name profilePicture')
        .populate('nearbyPlaces', 'name type mainImage coordinates')
        .populate('similarPlaces', 'name type mainImage coordinates')
        .sort(sortOptions)
        .skip(skip)
        .limit(parseInt(limit));

      total = await Place.countDocuments({
        ...query,
        location: {
          $near: {
            $geometry: {
              type: 'Point',
              coordinates: [parseFloat(longitude), parseFloat(latitude)]
            },
            $maxDistance: parseInt(maxDistance)
          }
        }
      });
    } else {
      places = await Place.find(query)
        .populate('contributedBy', 'name profilePicture')
        .populate('nearbyPlaces', 'name type mainImage coordinates')
        .populate('similarPlaces', 'name type mainImage coordinates')
        .sort(sortOptions)
        .skip(skip)
        .limit(parseInt(limit));

      total = await Place.countDocuments(query);
    }

    res.json({
      places,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total,
      hasNext: page * limit < total,
      hasPrev: page > 1
    });
  } catch (error) {
    console.error('Error fetching places:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get single place by ID
exports.getPlaceById = async (req, res) => {
  try {
    const place = await Place.findById(req.params.id)
      .populate('contributedBy', 'name profilePicture')
      .populate('nearbyPlaces', 'name type mainImage coordinates vibeRatings')
      .populate('similarPlaces', 'name type mainImage coordinates vibeRatings')
      .populate('videos', 'title videoUrl thumbnailUrl duration avgRating')
      .populate('itineraries', 'title coverImage startDate endDate')
      

    if (!place) {
      return res.status(404).json({ message: 'Place not found' });
    }

    // Increment popularity score for views
    place.popularityScore += 1;
    await place.save();

    res.json(place);
  } catch (error) {
    console.error('Error fetching place:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Create new place
exports.createPlace = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const placeData = {
      ...req.body,
      contributedBy: req.userId,
      source: 'user_generated'
    };

    const place = new Place(placeData);
    const savedPlace = await place.save();

    await savedPlace.populate('contributedBy', 'name profilePicture');

    res.status(201).json(savedPlace);
  } catch (error) {
    console.error('Error creating place:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update place
exports.updatePlace = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // First, check if the place exists
    const place = await Place.findById(req.params.id);
    
    if (!place) {
      return res.status(404).json({ message: 'Place not found' });
    }

    // Check permissions
    const isOwner = place.contributedBy && place.contributedBy.toString() === req.userId;
    const isAdmin = req.user.role === 'admin'; // Assuming you have user role
    
    // Allow update if:
    // 1. User is the contributor, OR
    // 2. Place is not verified, OR  
    // 3. User is admin
    if (!isOwner && place.verified && !isAdmin) {
      return res.status(403).json({ message: 'Access denied. Only verified place owners or admins can update this place.' });
    }

    // Update fields
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined && key !== '_id') { // Prevent _id changes
        place[key] = req.body[key];
      }
    });

    // If user is admin updating someone else's place, don't change contributedBy
    if (isAdmin && !isOwner) {
      place.lastVerified = new Date();
      place.verified = true; // Admin can verify while updating
    } else {
      place.lastVerified = new Date();
      // Reset verified status if non-admin is editing (needs re-verification)
      place.verified = false;
    }

    const updatedPlace = await place.save();

    await updatedPlace.populate('contributedBy', 'username displayName avatarUrl');

    res.json(updatedPlace);
  } catch (error) {
    console.error('Error updating place:', error);
    
    // Handle Mongoose validation errors
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        message: 'Validation error', 
        errors: Object.values(error.errors).map(err => err.message) 
      });
    }
    
    // Handle duplicate key errors
    if (error.code === 11000) {
      return res.status(400).json({ 
        message: 'Duplicate value error', 
        field: Object.keys(error.keyPattern)[0]
      });
    }
    
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete place
exports.deletePlace = async (req, res) => {
  try {
    const place = await Place.findOneAndDelete({
      _id: req.params.id,
      contributedBy: req.userId
    });

    if (!place) {
      return res.status(404).json({ message: 'Place not found or access denied' });
    }

    res.json({ message: 'Place deleted successfully' });
  } catch (error) {
    console.error('Error deleting place:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Add vibe rating to place
exports.addVibeRating = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { ratings, comment } = req.body;
    const placeId = req.params.id;
    const userId = req.userId;

    // Check if user already rated this place
    const existingRating = await VibeRating.findOne({
      user: userId,
      place: placeId
    });

    if (existingRating) {
      return res.status(400).json({ message: 'You have already rated this place' });
    }

    // Create new vibe rating
    const vibeRating = new VibeRating({
      user: userId,
      place: placeId,
      ratings,
      comment
    });

    await vibeRating.save();

    // Update place's aggregated vibe ratings
    const place = await Place.findById(placeId);
    if (!place) {
      return res.status(404).json({ message: 'Place not found' });
    }

    // Update each vibe type with the new rating
    Object.keys(ratings).forEach(vibeType => {
      if (place.vibeRatings[vibeType] && ratings[vibeType] > 0) {
        place.vibeRatings[vibeType].total += ratings[vibeType];
        place.vibeRatings[vibeType].count += 1;
      }
    });

    // Recalculate averages
    place.updateVibeAverages();
    await place.save();

    await vibeRating.populate('user', 'name profilePicture');

    res.status(201).json({
      message: 'Vibe rating added successfully',
      vibeRating,
      placeVibeRatings: place.vibeRatings
    });
  } catch (error) {
    console.error('Error adding vibe rating:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update vibe rating
exports.updateVibeRating = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { ratings, comment } = req.body;
    const placeId = req.params.id;
    const userId = req.userId;

    // Find existing rating
    const vibeRating = await VibeRating.findOne({
      user: userId,
      place: placeId
    });

    if (!vibeRating) {
      return res.status(404).json({ message: 'Vibe rating not found' });
    }

    const place = await Place.findById(placeId);
    if (!place) {
      return res.status(404).json({ message: 'Place not found' });
    }

    // Remove old ratings from place totals
    Object.keys(vibeRating.ratings).forEach(vibeType => {
      if (place.vibeRatings[vibeType] && vibeRating.ratings[vibeType] > 0) {
        place.vibeRatings[vibeType].total -= vibeRating.ratings[vibeType];
        place.vibeRatings[vibeType].count -= 1;
      }
    });

    // Update vibe rating
    vibeRating.ratings = ratings;
    if (comment !== undefined) vibeRating.comment = comment;
    await vibeRating.save();

    // Add new ratings to place totals
    Object.keys(ratings).forEach(vibeType => {
      if (place.vibeRatings[vibeType] && ratings[vibeType] > 0) {
        place.vibeRatings[vibeType].total += ratings[vibeType];
        place.vibeRatings[vibeType].count += 1;
      }
    });

    // Recalculate averages
    place.updateVibeAverages();
    await place.save();

    await vibeRating.populate('user', 'name profilePicture');

    res.json({
      message: 'Vibe rating updated successfully',
      vibeRating,
      placeVibeRatings: place.vibeRatings
    });
  } catch (error) {
    console.error('Error updating vibe rating:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete vibe rating
exports.deleteVibeRating = async (req, res) => {
  try {
    const placeId = req.params.id;
    const userId = req.userId;

    // Find and delete vibe rating
    const vibeRating = await VibeRating.findOneAndDelete({
      user: userId,
      place: placeId
    });

    if (!vibeRating) {
      return res.status(404).json({ message: 'Vibe rating not found' });
    }

    // Update place's aggregated vibe ratings
    const place = await Place.findById(placeId);
    if (!place) {
      return res.status(404).json({ message: 'Place not found' });
    }

    // Remove ratings from place totals
    Object.keys(vibeRating.ratings).forEach(vibeType => {
      if (place.vibeRatings[vibeType] && vibeRating.ratings[vibeType] > 0) {
        place.vibeRatings[vibeType].total -= vibeRating.ratings[vibeType];
        place.vibeRatings[vibeType].count -= 1;
      }
    });

    // Recalculate averages
    place.updateVibeAverages();
    await place.save();

    res.json({
      message: 'Vibe rating deleted successfully',
      placeVibeRatings: place.vibeRatings
    });
  } catch (error) {
    console.error('Error deleting vibe rating:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get user's vibe rating for a place
exports.getUserVibeRating = async (req, res) => {
  try {
    const placeId = req.params.id;
    const userId = req.userId;

    const vibeRating = await VibeRating.findOne({
      user: userId,
      place: placeId
    }).populate('user', 'name profilePicture');

    if (!vibeRating) {
      return res.status(404).json({ message: 'No vibe rating found for this place' });
    }

    res.json(vibeRating);
  } catch (error) {
    console.error('Error fetching user vibe rating:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Search places by text
exports.searchPlaces = async (req, res) => {
  try {
    const { query, page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    if (!query) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const places = await Place.find(
      {
        $text: { $search: query },
        status: 'active'
      },
      { score: { $meta: 'textScore' } }
    )
      .sort({ score: { $meta: 'textScore' } })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('contributedBy', 'name avatarUrl');

    const total = await Place.countDocuments({
      $text: { $search: query },
      status: 'active'
    });

    res.json({
      places,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total,
      query
    });
  } catch (error) {
    console.error('Error searching places:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
//TODO: In Future!!, current implementation is using MongoDB's native text search which is good for:

// Simple to implement
// Built-in relevance scoring
// Good performance for moderate datasets
// No external dependencies

// For production apps with heavy search needs, consider:
// Adding more fields to the text index
// Implementing autocomplete with n-grams (Learn!)
// Using Elasticsearch or Algolia for advanced features (Learn!)
// Adding caching for frequent searches


// Get places by type/category
exports.getPlacesByType = async (req, res) => {
  try {
    const { type, page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    if (!type) {
      return res.status(400).json({ message: 'Type parameter is required' });
    }

    const places = await Place.find({
      type: type,
      status: 'active'
    })
      .sort({ popularityScore: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('contributedBy', 'name profilePicture');

    const total = await Place.countDocuments({
      type: type,
      status: 'active'
    });

    res.json({
      places,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total,
      type
    });
  } catch (error) {
    console.error('Error fetching places by type:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get trending places
exports.getTrendingPlaces = async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const places = await Place.find({ status: 'active' })
      .sort({ trendingScore: -1, popularityScore: -1 })
      .limit(parseInt(limit))
      .populate('contributedBy', 'name profilePicture');

    res.json(places);
  } catch (error) {
    console.error('Error fetching trending places:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get nearby places
exports.getNearbyPlaces = async (req, res) => {
  try {
    const { longitude, latitude, maxDistance = 5000, limit = 20 } = req.query;

    if (!longitude || !latitude) {
      return res.status(400).json({ message: 'Longitude and latitude are required' });
    }

    const places = await Place.find({
      status: 'active',
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(longitude), parseFloat(latitude)]
          },
          $maxDistance: parseInt(maxDistance)
        }
      }
    })
      .limit(parseInt(limit))
      .populate('contributedBy', 'name profilePicture');

    res.json(places);
  } catch (error) {
    console.error('Error fetching nearby places:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get places by vibe type
exports.getPlacesByVibe = async (req, res) => {
  try {
    const { vibeType, minScore = 70, page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    if (!vibeType) {
      return res.status(400).json({ message: 'Vibe type is required' });
    }

    const vibeField = `vibeRatings.${vibeType}.average`;

    const places = await Place.find({
      [vibeField]: { $gte: parseInt(minScore) },
      status: 'active'
    })
      .sort({ [vibeField]: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate('contributedBy', 'name profilePicture');

    const total = await Place.countDocuments({
      [vibeField]: { $gte: parseInt(minScore) },
      status: 'active'
    });

    res.json({
      places,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total,
      vibeType,
      minScore
    });
  } catch (error) {
    console.error('Error fetching places by vibe:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Toggle place as featured (admin only)
exports.toggleFeatured = async (req, res) => {
  try {
    const place = await Place.findById(req.params.id);

    if (!place) {
      return res.status(404).json({ message: 'Place not found' });
    }

    place.featured = !place.featured;
    await place.save();

    res.json({
      message: `Place ${place.featured ? 'featured' : 'unfeatured'} successfully`,
      featured: place.featured
    });
  } catch (error) {
    console.error('Error toggling featured status:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};


//get comments of place by pagination
// controllers/place.controller.js - Add these methods

// Get paginated comments for a place
exports.getPlaceComments = async (req, res) => {
  try {
    const placeId = req.params.id;
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    if (!mongoose.Types.ObjectId.isValid(placeId)) {
      return res.status(400).json({ message: 'Invalid place ID' });
    }

    const place = await Place.findById(placeId);
    if (!place) {
      return res.status(404).json({ message: 'Place not found' });
    }

    // Get vibe ratings with comments (where comment exists and is not empty)
    const comments = await VibeRating.find({
      place: placeId
    })
    .populate('user', 'username avatarUrl')
    .select('user ratings comment createdAt')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit))
    .lean();

    // Get total count for pagination
    const totalComments = await VibeRating.countDocuments({
      place: placeId
    });

    // Calculate average ratings for each comment
    const commentsWithAvg = comments.map(comment => ({
      ...comment,
      averageRating: Object.values(comment.ratings).reduce((sum, rating) => sum + rating, 0) / Object.values(comment.ratings).length
    }));

    res.json({
      comments: commentsWithAvg,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalComments / limit),
        totalComments,
        hasNext: (page * limit) < totalComments,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Error fetching place comments:', error);
    res.status(500).json({ message: 'Server error while fetching comments' });
  }
};

// Get vibe ratings summary for a place (without comments)
exports.getPlaceVibeRatings = async (req, res) => {
  try {
    const placeId = req.params.id;
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    if (!mongoose.Types.ObjectId.isValid(placeId)) {
      return res.status(400).json({ message: 'Invalid place ID' });
    }

    const place = await Place.findById(placeId);
    if (!place) {
      return res.status(404).json({ message: 'Place not found' });
    }

    // Get all vibe ratings (including those without comments)
    const vibeRatings = await VibeRating.find({ place: placeId })
      .populate('user', 'username avatarUrl')
      .select('user ratings comment createdAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    // Get total count for pagination
    const totalRatings = await VibeRating.countDocuments({ place: placeId });

    // Calculate average ratings for each rating
    const ratingsWithAvg = vibeRatings.map(rating => ({
      ...rating,
      averageRating: Object.values(rating.ratings).reduce((sum, rating) => sum + rating, 0) / Object.values(rating.ratings).length
    }));

    res.json({
      ratings: ratingsWithAvg,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalRatings / limit),
        totalRatings,
        hasNext: (page * limit) < totalRatings,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Error fetching place vibe ratings:', error);
    res.status(500).json({ message: 'Server error while fetching vibe ratings' });
  }
};



// Add to your place controller
exports.searchPlacesAutocomplete = async (req, res) => {
  try {
    const { query, limit = 10 } = req.query;
    
    if (!query || query.length < 2) {
      return res.json({ places: [] });
    }

    const places = await Place.find({
      status: 'active',
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { 'address.formatted': { $regex: query, $options: 'i' } },
        { 'address.city': { $regex: query, $options: 'i' } },
        { 'address.country': { $regex: query, $options: 'i' } }
      ]
    })
    .select('name address type mainImage coordinates popularityScore')
    .sort({ popularityScore: -1 })
    .limit(parseInt(limit));

    // Format the response for autocomplete
    const formattedPlaces = places.map(place => ({
      _id: place._id,
      name: place.name,
      displayName: `${place.name}, ${place.address?.city || place.address?.country || 'Unknown Location'}`,
      address: place.address,
      type: place.type,
      coordinates: place.coordinates
    }));

    res.json({ places: formattedPlaces });
  } catch (error) {
    console.error('Error in place autocomplete:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};