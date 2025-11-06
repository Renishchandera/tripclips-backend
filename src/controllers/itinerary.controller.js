// controllers/itinerary.controller.js
const Itinerary = require('../models/Itinerary');
const { validationResult } = require('express-validator');

// Helper function to check itinerary access
const checkItineraryAccess = async (itineraryId, userId) => {
  const itinerary = await Itinerary.findOne({
    _id: itineraryId,
    $or: [
      { user: userId },
      { 'collaborators.user': userId },
    ]
  });
  return itinerary;
};

// Helper function to check edit permissions
const checkEditPermissions = async (itineraryId, userId) => {
  const itinerary = await Itinerary.findOne({
    _id: itineraryId,
    $or: [
      { user: userId },
      { 'collaborators.user': userId, 'collaborators.role': 'editor' }
    ]
  });
  return itinerary;
};

// Get all itineraries for a user
exports.getUserItineraries = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, search } = req.query;
    const skip = (page - 1) * limit;

    // Build query based on user access
    let query = {
      $or: [
        { user: req.userId },
        { 'collaborators.user': req.userId },
      ]
    };

    // Status filtering
    if (status && status !== 'all') {
      const now = new Date();
      switch (status) {
        case 'planning':
          query.status = 'planning';
          break;
        case 'upcoming':
          query.status = 'upcoming';
          break;
        case 'in-progress':
          query.status = 'in-progress';
          break;
        case 'completed':
          query.status = 'completed';
          break;
      }
    }

    // Search functionality
    if (search) {
      query.$and = [
        query,
        {
          $or: [
            { title: { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } },
            { 'destinations.customDestination': { $regex: search, $options: 'i' } }
          ]
        }
      ];
    }

    const itineraries = await Itinerary.find(query)
      .populate('user', 'username avatarUrl')
      .populate('collaborators.user', 'username avatarUrl')
      .populate('destinations.place', 'name type address')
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
    const itinerary = await checkItineraryAccess(req.params.id, req.userId);

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found or access denied' });
    }

    // Populate all necessary fields
    await itinerary.populate([
      { path: 'user', select: 'username avatarUrl subscribersCount' },
      { path: 'collaborators.user', select: 'username avatarUrl' },
      { path: 'destinations.place', select: 'name type address' },
      { path: 'days.activities.place', select: 'name type address coordinates images' },
      { path: 'linkedVideos.video', select: 'title thumbnailUrl duration' }
    ]);

    // Increment view count if not the owner
    if (itinerary.user._id.toString() !== req.userId) {
      itinerary.views += 1;
      await itinerary.save();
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
      destinations = [],
      travelGroup,
      travelerCount,
      visibility = 'private',
      budget,
      collaborators = [],
      days = []
    } = req.body;

    // Validate date range
    if (new Date(startDate) > new Date(endDate)) {
      return res.status(400).json({ message: 'End date must be after start date' });
    }

    // Calculate duration
    const duration = Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)) + 1;

    const itinerary = new Itinerary({
      title,
      description,
      user: req.userId,
      startDate,
      endDate,
      duration,
      destinations: destinations.map((dest, index) => ({
        place: dest.place || null,
        customDestination: dest.customDestination || null,
        order: index
      })),
      travelGroup,
      travelerCount: travelerCount || { adults: 1, children: 0, infants: 0 },
      visibility,
      budget: budget || {
        totalEstimated: 0,
        currency: 'USD',
        breakdown: {
          accommodation: 0,
          transportation: 0,
          food: 0,
          activities: 0,
          shopping: 0,
          other: 0
        }
      },
      collaborators: collaborators.map(collab => ({
        user: collab.user,
        role: collab.role || 'viewer'
      })),
      days: days.length > 0 ? days : Array.from({ length: duration }, (_, i) => ({
        date: new Date(new Date(startDate).setDate(new Date(startDate).getDate() + i)),
        title: `Day ${i + 1}`,
        notes: '',
        activities: [],
        transportation: []
      }))
    });

    const savedItinerary = await itinerary.save();
    await savedItinerary.populate([
      { path: 'user', select: 'username avatarUrl' },
      { path: 'collaborators.user', select: 'username avatarUrl' },
      { path: 'destinations.place', select: 'name type address images' }
    ]);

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

    const itinerary = await checkEditPermissions(req.params.id, req.userId);

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found or edit access denied' });
    }

    const updateFields = [
      'title', 'description', 'startDate', 'endDate', 'destinations', 
      'travelGroup', 'travelerCount', 'visibility', 'budget', 'status', 
      'settings', 'coverImage'
    ];

    updateFields.forEach(field => {
      if (req.body[field] !== undefined) {
        itinerary[field] = req.body[field];
      }
    });

    // Handle destinations order
    if (req.body.destinations) {
      itinerary.destinations = req.body.destinations.map((dest, index) => ({
        place: dest.place || null,
        customDestination: dest.customDestination || null,
        order: index
      }));
    }

    const updatedItinerary = await itinerary.save();
    await updatedItinerary.populate([
      { path: 'user', select: 'username avatarUrl' },
      { path: 'collaborators.user', select: 'username avatarUrl' },
      { path: 'destinations.place', select: 'name type address images' }
    ]);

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
      return res.status(404).json({ message: 'Itinerary not found or delete access denied' });
    }

    res.json({ message: 'Itinerary deleted successfully' });
  } catch (error) {
    console.error('Error deleting itinerary:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Add collaborator to itinerary
exports.addCollaborator = async (req, res) => {
  try {
    const { userId, role = 'viewer' } = req.body;

    const itinerary = await Itinerary.findOne({
      _id: req.params.id,
      user: req.userId
    });

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found or access denied' });
    }

    // Check if user is already a collaborator
    const existingCollaborator = itinerary.collaborators.find(
      collab => collab.user.toString() === userId
    );

    if (existingCollaborator) {
      return res.status(400).json({ message: 'User is already a collaborator' });
    }

    // Cannot add yourself as collaborator
    if (userId === req.userId) {
      return res.status(400).json({ message: 'Cannot add yourself as collaborator' });
    }

    itinerary.collaborators.push({
      user: userId,
      role,
      addedAt: new Date()
    });

    const updatedItinerary = await itinerary.save();
    await updatedItinerary.populate('collaborators.user', 'username avatarUrl');

    res.json(updatedItinerary);
  } catch (error) {
    console.error('Error adding collaborator:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Remove collaborator
exports.removeCollaborator = async (req, res) => {
  try {
    const { userId } = req.body;

    const itinerary = await Itinerary.findOne({
      _id: req.params.id,
      user: req.userId
    });

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found or access denied' });
    }

    itinerary.collaborators = itinerary.collaborators.filter(
      collab => collab.user.toString() !== userId
    );

    const updatedItinerary = await itinerary.save();
    res.json(updatedItinerary);
  } catch (error) {
    console.error('Error removing collaborator:', error);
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
      .populate('user', 'username avatarUrl subscribersCount')
      .populate('destinations.place', 'name type address coordinates images')
      .populate('days.activities.place', 'name type address coordinates images')
      .populate('linkedVideos.video', 'title thumbnailUrl duration');

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found or not publicly accessible' });
    }

    // Increment view count
    itinerary.views += 1;
    await itinerary.save();

    res.json(itinerary);
  } catch (error) {
    console.error('Error fetching itinerary by token:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Duplicate itinerary
exports.duplicateItinerary = async (req, res) => {
  try {
    const originalItinerary = await checkItineraryAccess(req.params.id, req.userId);

    if (!originalItinerary) {
      return res.status(404).json({ message: 'Itinerary not found or access denied' });
    }

    // Create a deep copy with updated ownership
    const newItinerary = new Itinerary({
      ...originalItinerary.toObject(),
      _id: undefined,
      title: `${originalItinerary.title} (Copy)`,
      user: req.userId,
      collaborators: [],
      shareableLinkToken: null,
      visibility: 'private',
      status: 'planning',
      views: 0,
      likes: 0,
      shares: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      days: originalItinerary.days.map(day => ({
        ...day.toObject(),
        _id: undefined,
        activities: day.activities.map(activity => ({
          ...activity.toObject(),
          _id: undefined
        }))
      }))
    });

    const savedItinerary = await newItinerary.save();
    await savedItinerary.populate([
      { path: 'user', select: 'username avatarUrl' },
      { path: 'destinations.place', select: 'name type address images' }
    ]);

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
    const itinerary = await checkEditPermissions(req.params.id, req.userId);

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found or edit access denied' });
    }

    const { date, title, notes, location } = req.body;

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
      location: location || {},
      activities: [],
      transportation: []
    };

    itinerary.days.push(newDay);
    await itinerary.save();

    const addedDay = itinerary.days[itinerary.days.length - 1];
    res.status(201).json(addedDay);
  } catch (error) {
    console.error('Error adding day:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update a day in itinerary
exports.updateDay = async (req, res) => {
  try {
    const itinerary = await checkEditPermissions(req.params.id, req.userId);

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found or edit access denied' });
    }

    const dayId = req.params.dayId;
    const day = itinerary.days.id(dayId);

    if (!day) {
      return res.status(404).json({ message: 'Day not found' });
    }

    const { date, title, notes, location, estimatedBudget } = req.body;

    if (date !== undefined) day.date = date;
    if (title !== undefined) day.title = title;
    if (notes !== undefined) day.notes = notes;
    if (location !== undefined) day.location = location;
    if (estimatedBudget !== undefined) day.estimatedBudget = estimatedBudget;

    await itinerary.save();
    res.json(day);
  } catch (error) {
    console.error('Error updating day:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete day from itinerary
// Delete day from itinerary
exports.deleteDay = async (req, res) => {
  try {
    const itinerary = await checkEditPermissions(req.params.id, req.userId);

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found or edit access denied' });
    }

    const dayId = req.params.dayId;
    
    // Find the day index
    const dayIndex = itinerary.days.findIndex(day => day._id.toString() === dayId);
    
    if (dayIndex === -1) {
      return res.status(404).json({ message: 'Day not found' });
    }

    // Remove the day using splice
    itinerary.days.splice(dayIndex, 1);
    await itinerary.save();

    res.json({ message: 'Day deleted successfully' });
  } catch (error) {
    console.error('Error deleting day:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};


// Reorder days in itinerary
exports.reorderDays = async (req, res) => {
  try {
    const itinerary = await checkEditPermissions(req.params.id, req.userId);

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found or edit access denied' });
    }

    const { dayIds } = req.body;

    // Verify all day IDs belong to this itinerary
    const validDayIds = itinerary.days.map(day => day._id.toString());
    const invalidDayIds = dayIds.filter(id => !validDayIds.includes(id));

    if (invalidDayIds.length > 0) {
      return res.status(400).json({
        message: 'Invalid day IDs provided',
        invalidDayIds
      });
    }

    // Reorder days
    const dayMap = new Map();
    itinerary.days.forEach(day => {
      dayMap.set(day._id.toString(), day);
    });

    const reorderedDays = dayIds.map(id => dayMap.get(id)).filter(day => day);
    itinerary.days = reorderedDays;

    await itinerary.save();

    res.json({
      message: 'Days reordered successfully',
      days: itinerary.days
    });
  } catch (error) {
    console.error('Error reordering days:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ACTIVITY MANAGEMENT CONTROLLERS

// Add activity to a day
exports.addActivity = async (req, res) => {
  try {
    const itinerary = await checkEditPermissions(req.params.id, req.userId);

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found or edit access denied' });
    }

    const dayId = req.params.dayId;
    const day = itinerary.days.id(dayId);

    if (!day) {
      return res.status(404).json({ message: 'Day not found' });
    }

    const {
      place,
      customPlace,
      startTime,
      endTime,
      title,
      description,
      category,
      notes,
      transportation,
      estimatedCost,
      status,
      priority
    } = req.body;

    const newActivity = {
      place,
      customPlace,
      startTime,
      endTime,
      title: title || (customPlace?.name || 'Activity'),
      description,
      category: category || 'sightseeing',
      notes,
      transportation: transportation || { mode: '', duration: '' },
      estimatedCost: estimatedCost || 0,
      status: status || 'planned',
      priority: priority || 'must-do',
      order: day.activities.length
    };

    day.activities.push(newActivity);
    await itinerary.save();

    // Populate the newly added activity if it has a place
    if (place) {
      await itinerary.populate('days.activities.place', 'name type address coordinates images');
    }

    const addedActivity = day.activities[day.activities.length - 1];
    res.status(201).json(addedActivity);
  } catch (error) {
    console.error('Error adding activity:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update activity in a day
exports.updateActivity = async (req, res) => {
  try {
    const itinerary = await checkEditPermissions(req.params.id, req.userId);

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found or edit access denied' });
    }

    const dayId = req.params.dayId;
    const activityId = req.params.activityId;

    const day = itinerary.days.id(dayId);
    if (!day) {
      return res.status(404).json({ message: 'Day not found' });
    }

    const activity = day.activities.id(activityId);
    if (!activity) {
      return res.status(404).json({ message: 'Activity not found' });
    }

    const updateFields = [
      'place', 'customPlace', 'startTime', 'endTime', 'title', 'description', 
      'category', 'notes', 'transportation', 'estimatedCost', 'status', 'priority'
    ];

    updateFields.forEach(field => {
      if (req.body[field] !== undefined) {
        activity[field] = req.body[field];
      }
    });

    await itinerary.save();

    // Repopulate if place was updated
    if (req.body.place) {
      await itinerary.populate('days.activities.place', 'name type address coordinates images');
    }

    res.json(activity);
  } catch (error) {
    console.error('Error updating activity:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete activity from a day
exports.deleteActivity = async (req, res) => {
  try {
    const itinerary = await checkEditPermissions(req.params.id, req.userId);

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found or edit access denied' });
    }

    const dayId = req.params.dayId;
    const activityId = req.params.activityId;

    // Find the day
    const day = itinerary.days.id(dayId);
    if (!day) {
      return res.status(404).json({ message: 'Day not found' });
    }

    // Find the activity index within the day
    const activityIndex = day.activities.findIndex(activity => activity._id.toString() === activityId);
    
    if (activityIndex === -1) {
      return res.status(404).json({ message: 'Activity not found' });
    }

    // Remove the activity using splice
    day.activities.splice(activityIndex, 1);
    await itinerary.save();

    res.json({ message: 'Activity deleted successfully' });
  } catch (error) {
    console.error('Error deleting activity:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Reorder activities in a day
exports.reorderActivities = async (req, res) => {
  try {
    const itinerary = await checkEditPermissions(req.params.id, req.userId);

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found or edit access denied' });
    }

    const dayId = req.params.dayId;
    const day = itinerary.days.id(dayId);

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

    // Reorder activities
    const activityMap = new Map();
    day.activities.forEach(activity => {
      activityMap.set(activity._id.toString(), activity);
    });

    const reorderedActivities = activityIds.map(id => activityMap.get(id)).filter(activity => activity);
    
    // Update order property
    reorderedActivities.forEach((activity, index) => {
      activity.order = index;
    });

    day.activities = reorderedActivities;
    await itinerary.save();

    res.json({ 
      message: 'Activities reordered successfully', 
      activities: day.activities 
    });
  } catch (error) {
    console.error('Error reordering activities:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// PACKING LIST CONTROLLERS

// Add packing item to itinerary
exports.addPackingItem = async (req, res) => {
  try {
    const itinerary = await checkEditPermissions(req.params.id, req.userId);

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found or edit access denied' });
    }

    const { item, category, quantity, important, notes } = req.body;

    const newItem = {
      item,
      category: category || 'other',
      quantity: quantity || 1,
      important: important || false,
      notes: notes || '',
      isPacked: false
    };

    itinerary.packingList.push(newItem);
    await itinerary.save();

    const addedItem = itinerary.packingList[itinerary.packingList.length - 1];
    res.status(201).json(addedItem);
  } catch (error) {
    console.error('Error adding packing item:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update packing item
exports.updatePackingItem = async (req, res) => {
  try {
    const itinerary = await checkEditPermissions(req.params.id, req.userId);

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found or edit access denied' });
    }

    const itemId = req.params.itemId;
    const item = itinerary.packingList.id(itemId);

    if (!item) {
      return res.status(404).json({ message: 'Packing item not found' });
    }

    const { item: name, category, quantity, isPacked, important, notes } = req.body;

    if (name !== undefined) item.item = name;
    if (category !== undefined) item.category = category;
    if (quantity !== undefined) item.quantity = quantity;
    if (isPacked !== undefined) item.isPacked = isPacked;
    if (important !== undefined) item.important = important;
    if (notes !== undefined) item.notes = notes;

    await itinerary.save();
    res.json(item);
  } catch (error) {
    console.error('Error updating packing item:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete packing item
exports.deletePackingItem = async (req, res) => {
  try {
    const itinerary = await checkEditPermissions(req.params.id, req.userId);

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found or edit access denied' });
    }

    const itemId = req.params.itemId;
    const item = itinerary.packingList.id(itemId);

    if (!item) {
      return res.status(404).json({ message: 'Packing item not found' });
    }

    item.remove();
    await itinerary.save();

    res.json({ message: 'Packing item deleted successfully' });
  } catch (error) {
    console.error('Error deleting packing item:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// EXPENSE MANAGEMENT CONTROLLERS

// Add expense to itinerary
exports.addExpense = async (req, res) => {
  try {
    const itinerary = await checkEditPermissions(req.params.id, req.userId);

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found or edit access denied' });
    }

    const { category, description, amount, currency, date } = req.body;

    const newExpense = {
      category,
      description,
      amount,
      currency: currency || 'USD',
      date: date || new Date(),
      paidBy: req.userId
    };

    itinerary.expenses.push(newExpense);
    
    // Update total actual spent
    itinerary.budget.totalActual = (itinerary.budget.totalActual || 0) + amount;
    
    await itinerary.save();

    const addedExpense = itinerary.expenses[itinerary.expenses.length - 1];
    res.status(201).json(addedExpense);
  } catch (error) {
    console.error('Error adding expense:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Update expense
exports.updateExpense = async (req, res) => {
  try {
    const itinerary = await checkEditPermissions(req.params.id, req.userId);

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found or edit access denied' });
    }

    const expenseId = req.params.expenseId;
    const expense = itinerary.expenses.id(expenseId);

    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    const oldAmount = expense.amount;

    const { category, description, amount, currency, date } = req.body;

    if (category !== undefined) expense.category = category;
    if (description !== undefined) expense.description = description;
    if (amount !== undefined) expense.amount = amount;
    if (currency !== undefined) expense.currency = currency;
    if (date !== undefined) expense.date = date;

    // Update total actual spent
    if (amount !== undefined) {
      itinerary.budget.totalActual = (itinerary.budget.totalActual || 0) - oldAmount + amount;
    }

    await itinerary.save();
    res.json(expense);
  } catch (error) {
    console.error('Error updating expense:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Delete expense
exports.deleteExpense = async (req, res) => {
  try {
    const itinerary = await checkEditPermissions(req.params.id, req.userId);

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found or edit access denied' });
    }

    const expenseId = req.params.expenseId;
    const expense = itinerary.expenses.id(expenseId);

    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    const amount = expense.amount;
    expense.remove();
    
    // Update total actual spent
    itinerary.budget.totalActual = Math.max(0, (itinerary.budget.totalActual || 0) - amount);
    
    await itinerary.save();

    res.json({ message: 'Expense deleted successfully' });
  } catch (error) {
    console.error('Error deleting expense:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// VIDEO MANAGEMENT CONTROLLERS

// Add video to itinerary
exports.addVideo = async (req, res) => {
  try {
    const itinerary = await checkEditPermissions(req.params.id, req.userId);

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found or edit access denied' });
    }

    const { videoId } = req.body;

    // Check if video already linked
    const existingVideo = itinerary.linkedVideos.find(v => v.video.toString() === videoId);
    if (existingVideo) {
      return res.status(400).json({ message: 'Video already linked to this itinerary' });
    }

    itinerary.linkedVideos.push({
      video: videoId,
      addedAt: new Date()
    });

    await itinerary.save();
    await itinerary.populate('linkedVideos.video', 'title thumbnailUrl duration');

    const addedVideo = itinerary.linkedVideos[itinerary.linkedVideos.length - 1];
    res.status(201).json(addedVideo);
  } catch (error) {
    console.error('Error adding video:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Remove video from itinerary
exports.removeVideo = async (req, res) => {
  try {
    const itinerary = await checkEditPermissions(req.params.id, req.userId);

    if (!itinerary) {
      return res.status(404).json({ message: 'Itinerary not found or edit access denied' });
    }

    const { videoId } = req.body;

    itinerary.linkedVideos = itinerary.linkedVideos.filter(v => v.video.toString() !== videoId);
    await itinerary.save();

    res.json({ message: 'Video removed from itinerary' });
  } catch (error) {
    console.error('Error removing video:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};