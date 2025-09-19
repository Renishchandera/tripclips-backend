const Place = require("../models/Place");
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
      minRating,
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

    // Filter by minimum rating
    if (minRating) {
      query.averageRating = { $gte: parseFloat(minRating) };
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
      .populate('reviews.user', 'name profilePicture')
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
        .populate('reviews.user', 'name profilePicture')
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
      .populate('reviews.user', 'name profilePicture')
      .populate('nearbyPlaces', 'name type mainImage averageRating coordinates')
      .populate('similarPlaces', 'name type mainImage averageRating coordinates')
      .populate('contributedBy', 'name profilePicture');

    if (!place) {
      return res.status(404).json({ message: 'Place not found' });
    }

    // Increment view count (for popularity)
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

    const place = await Place.findOne({
      _id: req.params.id,
      $or: [
        { contributedBy: req.userId },
        { verified: false } // Allow updates to unverified places
      ]
    });

    if (!place) {
      return res.status(404).json({ message: 'Place not found or access denied' });
    }

    // Update fields
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined) {
        place[key] = req.body[key];
      }
    });

    place.lastVerified = new Date();
    const updatedPlace = await place.save();
    
    await updatedPlace.populate('contributedBy', 'name profilePicture');
    await updatedPlace.populate('reviews.user', 'name profilePicture');

    res.json(updatedPlace);
  } catch (error) {
    console.error('Error updating place:', error);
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

// Add review to place
exports.addReview = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const place = await Place.findById(req.params.id);
    if (!place) {
      return res.status(404).json({ message: 'Place not found' });
    }

    // Check if user already reviewed this place
    const existingReview = place.reviews.find(
      review => review.user.toString() === req.userId
    );

    if (existingReview) {
      return res.status(400).json({ message: 'You have already reviewed this place' });
    }

    const newReview = {
      user: req.userId,
      ...req.body,
      isVerified: req.body.isVerified || false
    };

    place.reviews.push(newReview);
    await place.save();

    await place.populate('reviews.user', 'name profilePicture');

    res.status(201).json(place);
  } catch (error) {
    console.error('Error adding review:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update review
exports.updateReview = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const place = await Place.findById(req.params.id);
    if (!place) {
      return res.status(404).json({ message: 'Place not found' });
    }

    const reviewIndex = place.reviews.findIndex(
      review => review._id.toString() === req.params.reviewId && review.user.toString() === req.userId
    );

    if (reviewIndex === -1) {
      return res.status(404).json({ message: 'Review not found or access denied' });
    }

    // Update review fields
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined) {
        place.reviews[reviewIndex][key] = req.body[key];
      }
    });

    await place.save();
    await place.populate('reviews.user', 'name profilePicture');

    res.json(place);
  } catch (error) {
    console.error('Error updating review:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete review
exports.deleteReview = async (req, res) => {
  try {
    const place = await Place.findById(req.params.id);
    if (!place) {
      return res.status(404).json({ message: 'Place not found' });
    }

    const reviewIndex = place.reviews.findIndex(
      review => review._id.toString() === req.params.reviewId && review.user.toString() === req.userId
    );

    if (reviewIndex === -1) {
      return res.status(404).json({ message: 'Review not found or access denied' });
    }

    place.reviews.splice(reviewIndex, 1);
    await place.save();

    res.json({ message: 'Review deleted successfully' });
  } catch (error) {
    console.error('Error deleting review:', error);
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
    .populate('reviews.user', 'name profilePicture');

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
    .populate('reviews.user', 'name profilePicture');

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
      .populate('reviews.user', 'name profilePicture');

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
    .populate('reviews.user', 'name profilePicture');

    res.json(places);
  } catch (error) {
    console.error('Error fetching nearby places:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};