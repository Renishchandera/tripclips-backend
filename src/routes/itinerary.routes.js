// routes/itinerary.routes.js
const express = require('express');
const router = express.Router();
const itineraryController = require('../controllers/itinerary.controller');
const { body, param, query } = require('express-validator');
const auth = require('../middlewares/auth');

// Validation rules
const itineraryValidation = [
  body('title').trim().isLength({ min: 1, max: 100 }).withMessage('Title is required (max 100 chars)'),
  body('description').optional().isLength({ max: 500 }).withMessage('Description too long (max 500 chars)'),
  body('startDate').isISO8601().withMessage('Valid start date is required'),
  body('endDate').isISO8601().withMessage('Valid end date is required'),
  body('visibility').isIn(['private', 'shared', 'public']).withMessage('Invalid visibility setting'),
  body('status').optional().isIn(['planning', 'upcoming', 'in-progress', 'completed', 'cancelled']).withMessage('Invalid status'),
  body('travelerCount.adults').optional().isInt({ min: 1 }).withMessage('At least 1 adult required'),
  body('travelerCount.children').optional().isInt({ min: 0 }).withMessage('Children count must be non-negative'),
  body('travelerCount.infants').optional().isInt({ min: 0 }).withMessage('Infants count must be non-negative')
];

const collaboratorValidation = [
  body('userId').isMongoId().withMessage('Invalid user ID'),
  body('role').isIn(['viewer', 'editor']).withMessage('Invalid role')
];

const activityValidation = [
  body('place').optional().isMongoId().withMessage('Invalid place ID'),
  body('customPlace.name').optional().isLength({ max: 100 }).withMessage('Custom place name too long'),
  body('startTime').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Invalid start time format (HH:MM)'),
  body('endTime').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Invalid end time format (HH:MM)'),
  body('category').optional().isIn(['accommodation', 'dining', 'sightseeing', 'activity', 'shopping', 'transport', 'other']).withMessage('Invalid category'),
  body('status').optional().isIn(['planned', 'booked', 'confirmed', 'completed', 'cancelled']).withMessage('Invalid status'),
  body('priority').optional().isIn(['must-do', 'nice-to-have', 'optional']).withMessage('Invalid priority')
];

const expenseValidation = [
  body('category').isIn(['accommodation', 'food', 'transport', 'activities', 'shopping', 'other']).withMessage('Invalid expense category'),
  body('description').trim().isLength({ min: 1 }).withMessage('Description is required'),
  body('amount').isFloat({ min: 0 }).withMessage('Amount must be a positive number'),
  body('currency').optional().isLength({ min: 3, max: 3 }).withMessage('Currency must be 3 characters'),
  body('date').optional().isISO8601().withMessage('Valid date required')
];

// All routes require authentication except public routes
router.use(auth);

// GET /api/itineraries - Get user's itineraries with filtering
router.get('/',
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
    query('status').optional().isIn(['all', 'planning', 'upcoming', 'in-progress', 'completed']).withMessage('Invalid status filter'),
    query('search').optional().isLength({ min: 1 }).withMessage('Search query required')
  ],
  itineraryController.getUserItineraries
);

// GET /api/itineraries/:id - Get specific itinerary
router.get('/:id',
  [
    param('id').isMongoId().withMessage('Invalid itinerary ID')
  ],
  itineraryController.getItineraryById
);

// POST /api/itineraries - Create new itinerary
router.post('/', itineraryValidation, itineraryController.createItinerary);

// PUT /api/itineraries/:id - Update itinerary
router.put('/:id',
  [
    param('id').isMongoId().withMessage('Invalid itinerary ID'),
    ...itineraryValidation
  ],
  itineraryController.updateItinerary
);

// DELETE /api/itineraries/:id - Delete itinerary
router.delete('/:id',
  [
    param('id').isMongoId().withMessage('Invalid itinerary ID')
  ],
  itineraryController.deleteItinerary
);

// COLLABORATOR ROUTES
router.post('/:id/collaborators',
  [
    param('id').isMongoId().withMessage('Invalid itinerary ID'),
    ...collaboratorValidation
  ],
  itineraryController.addCollaborator
);

router.delete('/:id/collaborators',
  [
    param('id').isMongoId().withMessage('Invalid itinerary ID'),
    body('userId').isMongoId().withMessage('Invalid user ID')
  ],
  itineraryController.removeCollaborator
);

// DUPLICATE ROUTE
router.post('/:id/duplicate',
  [
    param('id').isMongoId().withMessage('Invalid itinerary ID')
  ],
  itineraryController.duplicateItinerary
);

// VIDEO ROUTES
router.post('/:id/videos',
  [
    param('id').isMongoId().withMessage('Invalid itinerary ID'),
    body('videoId').isMongoId().withMessage('Invalid video ID')
  ],
  itineraryController.addVideo
);

router.delete('/:id/videos',
  [
    param('id').isMongoId().withMessage('Invalid itinerary ID'),
    body('videoId').isMongoId().withMessage('Invalid video ID')
  ],
  itineraryController.removeVideo
);

// DAY MANAGEMENT ROUTES
router.post('/:id/days',
  [
    param('id').isMongoId().withMessage('Invalid itinerary ID'),
    body('date').isISO8601().withMessage('Valid date is required'),
    body('title').optional().isLength({ max: 100 }).withMessage('Title too long')
  ],
  itineraryController.addDay
);


router.put('/:id/days/reorder',
  [
    param('id').isMongoId().withMessage('Invalid itinerary ID'),
    body('dayIds').isArray({ min: 1 }).withMessage('Day IDs must be a non-empty array'),
    body('dayIds.*').isMongoId().withMessage('Invalid day ID')
  ],
  itineraryController.reorderDays
);
router.put('/:id/days/:dayId/activities/reorder',
  [
    param('id').isMongoId().withMessage('Invalid itinerary ID'),
    param('dayId').isMongoId().withMessage('Invalid day ID'),
    body('activityIds').isArray({ min: 1 }).withMessage('Activity IDs must be a non-empty array'),
    body('activityIds.*').isMongoId().withMessage('Invalid activity ID')
  ],
  itineraryController.reorderActivities
);

router.put('/:id/days/:dayId',
  [
    param('id').isMongoId().withMessage('Invalid itinerary ID'),
    param('dayId').isMongoId().withMessage('Invalid day ID')
  ],
  itineraryController.updateDay
);




router.delete('/:id/days/:dayId',
  [
    param('id').isMongoId().withMessage('Invalid itinerary ID'),
    param('dayId').isMongoId().withMessage('Invalid day ID')
  ],
  itineraryController.deleteDay
);



// ACTIVITY MANAGEMENT ROUTES
router.post('/:id/days/:dayId/activities',
  [
    param('id').isMongoId().withMessage('Invalid itinerary ID'),
    param('dayId').isMongoId().withMessage('Invalid day ID'),
    ...activityValidation
  ],
  itineraryController.addActivity
);

router.put('/:id/days/:dayId/activities/:activityId',
  [
    param('id').isMongoId().withMessage('Invalid itinerary ID'),
    param('dayId').isMongoId().withMessage('Invalid day ID'),
    param('activityId').isMongoId().withMessage('Invalid activity ID'),
    ...activityValidation
  ],
  itineraryController.updateActivity
);

router.delete('/:id/days/:dayId/activities/:activityId',
  [
    param('id').isMongoId().withMessage('Invalid itinerary ID'),
    param('dayId').isMongoId().withMessage('Invalid day ID'),
    param('activityId').isMongoId().withMessage('Invalid activity ID')
  ],
  itineraryController.deleteActivity
);



// PACKING LIST ROUTES
router.post('/:id/packing',
  [
    param('id').isMongoId().withMessage('Invalid itinerary ID'),
    body('item').trim().isLength({ min: 1, max: 100 }).withMessage('Item name is required (max 100 chars)'),
    body('category').isIn(['clothing', 'electronics', 'toiletries', 'documents', 'medications', 'outdoor', 'other']).withMessage('Invalid category'),
    body('quantity').optional().isInt({ min: 1 }).withMessage('Quantity must be at least 1')
  ],
  itineraryController.addPackingItem
);

router.put('/:id/packing/:itemId',
  [
    param('id').isMongoId().withMessage('Invalid itinerary ID'),
    param('itemId').isMongoId().withMessage('Invalid packing item ID')
  ],
  itineraryController.updatePackingItem
);

router.delete('/:id/packing/:itemId',
  [
    param('id').isMongoId().withMessage('Invalid itinerary ID'),
    param('itemId').isMongoId().withMessage('Invalid packing item ID')
  ],
  itineraryController.deletePackingItem
);

// EXPENSE MANAGEMENT ROUTES
router.post('/:id/expenses',
  [
    param('id').isMongoId().withMessage('Invalid itinerary ID'),
    ...expenseValidation
  ],
  itineraryController.addExpense
);

router.put('/:id/expenses/:expenseId',
  [
    param('id').isMongoId().withMessage('Invalid itinerary ID'),
    param('expenseId').isMongoId().withMessage('Invalid expense ID'),
    ...expenseValidation
  ],
  itineraryController.updateExpense
);

router.delete('/:id/expenses/:expenseId',
  [
    param('id').isMongoId().withMessage('Invalid itinerary ID'),
    param('expenseId').isMongoId().withMessage('Invalid expense ID')
  ],
  itineraryController.deleteExpense
);

// PUBLIC ROUTES (no auth required)
router.get('/public/:token',
  [
    param('token').isLength({ min: 32 }).withMessage('Invalid share token')
  ],
  itineraryController.getItineraryByToken
);

module.exports = router;