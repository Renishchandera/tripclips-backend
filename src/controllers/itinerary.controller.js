const Itinerary = require('../models/Itinerary');
const { validationResult } = require('express-validator');

// Get all itineraries for a user
exports.getUserItineraries = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const skip = (page - 1) * limit;

    // Build query based on status filter
    let query = { user: req.userId };

    if (status) {
      const now = new Date();
      switch (status) {
        case 'upcoming':
          query.startDate = { $gt: now };
          break;
        case 'current':
          query.startDate = { $lte: now };
          query.endDate = { $gte: now };
          break;
        case 'completed':
          query.endDate = { $lt: now };
          break;
      }
    }

    const itineraries = await Itinerary.find(query)
      .populate('user', 'name email')
      .populate('sharedWith', 'name email')
      .populate('days.activities.placeId', 'name location images')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Itinerary.countDocuments(query);

    res.json({
      itineraries,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    console.error('Error fetching itineraries:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get single itinerary by ID
exports.getItineraryById = async (req, res) => {
  try {
    const itinerary = await Itinerary.findOne({
      _id: req.params.id,
      $or: [
        { user: req.userId },
        { sharedWith: req.userId },
        { visibility: 'public' }
      ]
    })
      .populate('user', 'name email profilePicture')
      .populate('sharedWith', 'name email profilePicture')
      .populate('days.activities.placeId', 'name location images rating priceLevel');

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found or access denied' });
    }

    res.json(itinerary);
  } catch (error) {
    console.error('Error fetching itinerary:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Create new itinerary
exports.createItinerary = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      title,
      description,
      startDate,
      endDate,
      destinations,
      travelGroup,
      visibility,
      days,
      packingList,
      totalEstimatedBudget
    } = req.body;

    // Validate date range
    if (new Date(startDate) > new Date(endDate)) {
      return res.status(400).json({ message: 'End date must be after start date' });
    }

    const itinerary = new Itinerary({
      title,
      description,
      user: req.userId,
      startDate,
      endDate,
      destinations: destinations || [],
      travelGroup,
      visibility: visibility || 'private',
      days: days || [],
      packingList: packingList || [],
      totalEstimatedBudget,
      // Generate share token for public itineraries
      shareableLinkToken: visibility === 'public' ? require('crypto').randomBytes(16).toString('hex') : null
    });

    const savedItinerary = await itinerary.save();
    await savedItinerary.populate('user', 'name email');

    res.status(201).json(savedItinerary);
  } catch (error) {
    console.error('Error creating itinerary:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update itinerary
exports.updateItinerary = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const itinerary = await Itinerary.findOne({
      _id: req.params.id,
      user: req.userId
    });

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found' });
    }

    const {
      title,
      description,
      startDate,
      endDate,
      destinations,
      travelGroup,
      visibility,
      days,
      packingList,
      totalEstimatedBudget,
      totalActualSpent
    } = req.body;

    // Update fields if provided
    if (title !== undefined) itinerary.title = title;
    if (description !== undefined) itinerary.description = description;
    if (startDate !== undefined) itinerary.startDate = startDate;
    if (endDate !== undefined) itinerary.endDate = endDate;
    if (destinations !== undefined) itinerary.destinations = destinations;
    if (travelGroup !== undefined) itinerary.travelGroup = travelGroup;
    if (visibility !== undefined) {
      itinerary.visibility = visibility;
      // Regenerate token if changing to public
      if (visibility === 'public' && !itinerary.shareableLinkToken) {
        itinerary.shareableLinkToken = require('crypto').randomBytes(16).toString('hex');
      } else if (visibility !== 'public') {
        itinerary.shareableLinkToken = null;
      }
    }
    if (days !== undefined) itinerary.days = days;
    if (packingList !== undefined) itinerary.packingList = packingList;
    if (totalEstimatedBudget !== undefined) itinerary.totalEstimatedBudget = totalEstimatedBudget;
    if (totalActualSpent !== undefined) itinerary.totalActualSpent = totalActualSpent;

    const updatedItinerary = await itinerary.save();
    await updatedItinerary.populate('user', 'name email');
    await updatedItinerary.populate('sharedWith', 'name email');

    res.json(updatedItinerary);
  } catch (error) {
    console.error('Error updating itinerary:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete itinerary
exports.deleteItinerary = async (req, res) => {
  try {
    const itinerary = await Itinerary.findOneAndDelete({
      _id: req.params.id,
      user: req.userId
    });

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found' });
    }

    res.json({ message: 'Itinerary deleted successfully' });
  } catch (error) {
    console.error('Error deleting itinerary:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Share itinerary with other users
exports.shareItinerary = async (req, res) => {
  try {
    const { userIds } = req.body;

    const itinerary = await Itinerary.findOne({
      _id: req.params.id,
      user: req.userId
    });

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found' });
    }

    // Add users to sharedWith array, avoiding duplicates
    const uniqueUserIds = [...new Set([...itinerary.sharedWith.map(id => id.toString()), ...userIds])];
    itinerary.sharedWith = uniqueUserIds;

    const updatedItinerary = await itinerary.save();
    await updatedItinerary.populate('sharedWith', 'name email');

    res.json(updatedItinerary);
  } catch (error) {
    console.error('Error sharing itinerary:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Remove shared access
exports.unshareItinerary = async (req, res) => {
  try {
    const { userId } = req.body;

    const itinerary = await Itinerary.findOne({
      _id: req.params.id,
      user: req.userId
    });

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found' });
    }

    itinerary.sharedWith = itinerary.sharedWith.filter(id => id.toString() !== userId);

    const updatedItinerary = await itinerary.save();
    await updatedItinerary.populate('sharedWith', 'name email');

    res.json(updatedItinerary);
  } catch (error) {
    console.error('Error unsharing itinerary:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get itinerary by share token (public access)
exports.getItineraryByToken = async (req, res) => {
  try {
    const { token } = req.params;

    const itinerary = await Itinerary.findOne({
      shareableLinkToken: token,
      visibility: 'public'
    })
      .populate('user', 'name email profilePicture')
      .populate('days.activities.placeId', 'name location images rating priceLevel');

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found or not publicly accessible' });
    }

    res.json(itinerary);
  } catch (error) {
    console.error('Error fetching itinerary by token:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Duplicate itinerary
exports.duplicateItinerary = async (req, res) => {
  try {
    const originalItinerary = await Itinerary.findOne({
      _id: req.params.id,
      $or: [
        { user: req.userId },
        { sharedWith: req.userId },
        { visibility: 'public' }
      ]
    });

    if (!originalItinerary) {
      return res.status(404).json({ message: 'Itinerary not found or access denied' });
    }

    // Create a deep copy without the _id and with updated dates
    const newItinerary = new Itinerary({
      ...originalItinerary.toObject(),
      _id: undefined,
      title: `${originalItinerary.title} (Copy)`,
      user: req.userId,
      sharedWith: [],
      shareableLinkToken: null,
      visibility: 'private',
      createdAt: new Date(),
      updatedAt: new Date()
    });

    const savedItinerary = await newItinerary.save();
    await savedItinerary.populate('user', 'name email');

    res.status(201).json(savedItinerary);
  } catch (error) {
    console.error('Error duplicating itinerary:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// DAY MANAGEMENT CONTROLLERS

// Add a new day to itinerary
exports.addDay = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const itinerary = await Itinerary.findOne({
      _id: req.params.id,
      $or: [
        { user: req.userId },
        { sharedWith: req.userId }
      ]
    });

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found or access denied' });
    }

    const { date, title, notes } = req.body;

    // Check if day with this date already exists
    const existingDay = itinerary.days.find(d =>
      new Date(d.date).toDateString() === new Date(date).toDateString()
    );

    if (existingDay) {
      return res.status(400).json({ message: 'Day with this date already exists' });
    }

    const newDay = {
      date,
      title: title || `Day ${itinerary.days.length + 1}`,
      notes: notes || '',
      activities: []
    };

    itinerary.days.push(newDay);
    await itinerary.save();

    res.status(201).json(newDay);
  } catch (error) {
    console.error('Error adding day:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update a day in itinerary
// Fix updateDay controller
exports.updateDay = async (req, res) => {
  try {
    const itinerary = await Itinerary.findOne({
      _id: req.params.id,
      $or: [
        { user: req.userId },
        { sharedWith: req.userId }
      ]
    });

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found or access denied' });
    }

    const dayId = req.params.dayId;

    // FIX: Use Mongoose's subdocument id method
    const day = itinerary.days.id(dayId);

    if (!day) {
      return res.status(404).json({ message: 'Day not found' });
    }

    const { date, title, notes } = req.body;

    // Update day fields
    if (date !== undefined) day.date = date;
    if (title !== undefined) day.title = title;
    if (notes !== undefined) day.notes = notes;

    await itinerary.save();

    res.json(day);
  } catch (error) {
    console.error('Error updating day:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Fix deleteDay controller
exports.deleteDay = async (req, res) => {
  try {
    const itinerary = await Itinerary.findOne({
      _id: req.params.id,
      $or: [
        { user: req.userId },
        { sharedWith: req.userId }
      ]
    });

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found or access denied' });
    }

    const dayId = req.params.dayId;

    // FIX: Use Mongoose's subdocument id method
    const day = itinerary.days.id(dayId);

    if (!day) {
      return res.status(404).json({ message: 'Day not found' });
    }

    day.remove(); // Use remove() method for subdocuments
    await itinerary.save();

    res.json({ message: 'Day deleted successfully' });
  } catch (error) {
    console.error('Error deleting day:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
// Reorder days in itinerary
// In itinerary.controller.js - Fix reorderDays
// In itinerary.controller.js - Fix reorderDays completely
exports.reorderDays = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    console.log("Reordering days for itinerary:", req.params.id);
    console.log("Day IDs received:", req.body.dayIds);

    const itinerary = await Itinerary.findOne({
      _id: req.params.id,
      $or: [
        { user: req.userId },
        { sharedWith: req.userId }
      ]
    });

    if (!itinerary) {
      console.log("Itinerary not found or access denied");
      return res.status(404).json({ message: 'Itinerary not found or access denied' });
    }

    const { dayIds } = req.body;

    console.log("Current days in itinerary:", itinerary.days.map(d => d._id.toString()));

    // Verify all day IDs belong to this itinerary
    const validDayIds = itinerary.days.map(day => day._id.toString());
    const invalidDayIds = dayIds.filter(id => !validDayIds.includes(id));

    if (invalidDayIds.length > 0) {
      console.log("Invalid day IDs:", invalidDayIds);
      return res.status(400).json({
        message: 'Invalid day IDs provided',
        invalidDayIds
      });
    }

    // Create a map for quick lookup
    const dayMap = new Map();
    itinerary.days.forEach(day => {
      dayMap.set(day._id.toString(), day);
    });

    // Reorder days based on the provided order
    const reorderedDays = dayIds.map(id => {
      const day = dayMap.get(id);
      if (!day) {
        console.log("Day not found in map:", id);
      }
      return day;
    }).filter(day => day !== undefined);

    console.log("Reordered days count:", reorderedDays.length);

    if (reorderedDays.length !== dayIds.length) {
      return res.status(400).json({
        message: 'Some days could not be found',
        expected: dayIds.length,
        found: reorderedDays.length
      });
    }

    // Update the days array
    itinerary.days = reorderedDays;

    // Mark as modified
    itinerary.markModified('days');

    await itinerary.save();

    console.log("Days reordered successfully");
    res.json({
      message: 'Days reordered successfully',
      days: itinerary.days.map(d => ({ id: d._id, title: d.title }))
    });
  } catch (error) {
    console.error('Error reordering days:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ACTIVITY MANAGEMENT CONTROLLERS

// Add activity to a day
// Fix addActivity controller
exports.addActivity = async (req, res) => {
  try {
    const itinerary = await Itinerary.findOne({
      _id: req.params.id,
      $or: [
        { user: req.userId },
        { sharedWith: req.userId }
      ]
    });

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found or access denied' });
    }

    const dayId = req.params.dayId;

    // FIX: Use Mongoose's subdocument id method
    const day = itinerary.days.id(dayId);

    if (!day) {
      return res.status(404).json({ message: 'Day not found' });
    }

    const {
      customPlaceName,
      placeId,
      startTime,
      endTime,
      notes,
      transportation,
      estimatedCost,
      bookingInfo,
      status
    } = req.body;

    const newActivity = {
      customPlaceName,
      placeId,
      startTime,
      endTime,
      notes,
      transportation: transportation || { mode: '', duration: '' },
      estimatedCost: estimatedCost || 0,
      bookingInfo,
      status: status || 'planned',
      order: day.activities.length
    };

    day.activities.push(newActivity);
    await itinerary.save();

    // Get the newly added activity
    const addedActivity = day.activities[day.activities.length - 1];
    res.status(201).json(addedActivity);
  } catch (error) {
    console.error('Error adding activity:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Fix updateActivity controller
exports.updateActivity = async (req, res) => {
  try {
    const itinerary = await Itinerary.findOne({
      _id: req.params.id,
      $or: [
        { user: req.userId },
        { sharedWith: req.userId }
      ]
    });

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found or access denied' });
    }

    const dayId = req.params.dayId;
    const activityId = req.params.activityId;

    // FIX: Use Mongoose's subdocument id method
    const day = itinerary.days.id(dayId);
    if (!day) {
      return res.status(404).json({ message: 'Day not found' });
    }

    const activity = day.activities.id(activityId);
    if (!activity) {
      return res.status(404).json({ message: 'Activity not found' });
    }

    const {
      customPlaceName,
      placeId,
      startTime,
      endTime,
      notes,
      transportation,
      estimatedCost,
      bookingInfo,
      status
    } = req.body;

    // Update activity fields
    if (customPlaceName !== undefined) activity.customPlaceName = customPlaceName;
    if (placeId !== undefined) activity.placeId = placeId;
    if (startTime !== undefined) activity.startTime = startTime;
    if (endTime !== undefined) activity.endTime = endTime;
    if (notes !== undefined) activity.notes = notes;
    if (transportation !== undefined) activity.transportation = transportation;
    if (estimatedCost !== undefined) activity.estimatedCost = estimatedCost;
    if (bookingInfo !== undefined) activity.bookingInfo = bookingInfo;
    if (status !== undefined) activity.status = status;

    await itinerary.save();

    res.json(activity);
  } catch (error) {
    console.error('Error updating activity:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Fix deleteActivity controller
exports.deleteActivity = async (req, res) => {
  try {
    const itinerary = await Itinerary.findOne({
      _id: req.params.id,
      $or: [
        { user: req.userId },
        { sharedWith: req.userId }
      ]
    });

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found or access denied' });
    }

    const dayId = req.params.dayId;
    const activityId = req.params.activityId;

    // FIX: Use Mongoose's subdocument id method
    const day = itinerary.days.id(dayId);
    if (!day) {
      return res.status(404).json({ message: 'Day not found' });
    }

    const activity = day.activities.id(activityId);
    if (!activity) {
      return res.status(404).json({ message: 'Activity not found' });
    }

    activity.remove(); // Use remove() method for subdocuments
    await itinerary.save();

    res.json({ message: 'Activity deleted successfully' });
  } catch (error) {
    console.error('Error deleting activity:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
// Reorder activities in a day
// In itinerary.controller.js - Fix reorderActivities
exports.reorderActivities = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const itinerary = await Itinerary.findOne({
      _id: req.params.id,
      $or: [
        { user: req.userId },
        { sharedWith: req.userId }
      ]
    });

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found or access denied' });
    }

    const dayId = req.params.dayId;

    // FIX: Use toString() for proper comparison
    const day = itinerary.days.id(dayId); // Use Mongoose's subdocument id method

    if (!day) {
      return res.status(404).json({ message: 'Day not found' });
    }

    const { activityIds } = req.body;

    // Verify all activity IDs belong to this day
    const validActivityIds = day.activities.map(activity => activity._id.toString());
    const invalidActivityIds = activityIds.filter(id => !validActivityIds.includes(id));

    if (invalidActivityIds.length > 0) {
      return res.status(400).json({ message: 'Invalid activity IDs provided' });
    }

    // Reorder activities based on the provided order
    const reorderedActivities = activityIds.map(id =>
      day.activities.find(activity => activity._id.toString() === id)
    ).filter(activity => activity !== undefined);

    // Update order property and set the activities
    reorderedActivities.forEach((activity, index) => {
      activity.order = index;
    });

    day.activities = reorderedActivities;
    await itinerary.save();

    res.json({ message: 'Activities reordered successfully', activities: day.activities });
  } catch (error) {
    console.error('Error reordering activities:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
// PACKING LIST CONTROLLERS

// Add packing item to itinerary
exports.addPackingItem = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const itinerary = await Itinerary.findOne({
      _id: req.params.id,
      $or: [
        { user: req.userId },
        { sharedWith: req.userId }
      ]
    });

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found or access denied' });
    }

    const { item, category, quantity } = req.body;

    const newItem = {
      item,
      category: category || 'Other',
      quantity: quantity || 1,
      isPacked: false
    };

    itinerary.packingList.push(newItem);
    await itinerary.save();

    res.status(201).json(newItem);
  } catch (error) {
    console.error('Error adding packing item:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update packing item
exports.updatePackingItem = async (req, res) => {
  try {
    const itinerary = await Itinerary.findOne({
      _id: req.params.id,
      $or: [
        { user: req.userId },
        { sharedWith: req.userId }
      ]
    });

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found or access denied' });
    }

    const itemId = req.params.itemId;
    const itemIndex = itinerary.packingList.findIndex(item => item._id.toString() === itemId);

    if (itemIndex === -1) {
      return res.status(404).json({ message: 'Packing item not found' });
    }

    const { item, category, quantity, isPacked } = req.body;

    // Update item fields
    if (item !== undefined) itinerary.packingList[itemIndex].item = item;
    if (category !== undefined) itinerary.packingList[itemIndex].category = category;
    if (quantity !== undefined) itinerary.packingList[itemIndex].quantity = quantity;
    if (isPacked !== undefined) itinerary.packingList[itemIndex].isPacked = isPacked;

    await itinerary.save();

    res.json(itinerary.packingList[itemIndex]);
  } catch (error) {
    console.error('Error updating packing item:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete packing item
exports.deletePackingItem = async (req, res) => {
  try {
    const itinerary = await Itinerary.findOne({
      _id: req.params.id,
      $or: [
        { user: req.userId },
        { sharedWith: req.userId }
      ]
    });

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found or access denied' });
    }

    const itemId = req.params.itemId;
    const itemIndex = itinerary.packingList.findIndex(item => item._id.toString() === itemId);

    if (itemIndex === -1) {
      return res.status(404).json({ message: 'Packing item not found' });
    }

    itinerary.packingList.splice(itemIndex, 1);
    await itinerary.save();

    res.json({ message: 'Packing item deleted successfully' });
  } catch (error) {
    console.error('Error deleting packing item:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};