const express = require('express');
const router = express.Router();
const itineraryController = require('../controllers/itinerary.controller');
const { body, param, query } = require('express-validator');
const auth = require('../middlewares/auth');
// Add this before all your itinerary routes to debug
router.use((req, res, next) => {
  if (req.method === 'PUT' && req.url.includes('/days/reorder')) {
    console.log('=== ITINERARY ROUTE DEBUG ===');
    console.log('Method:', req.method);
    console.log('URL:', req.url);
    console.log('Original URL:', req.originalUrl);
    console.log('Base URL:', req.baseUrl);
    console.log('Path:', req.path);
    console.log('Params:', req.params);
    console.log('Body:', req.body);
    console.log('=== END ROUTE DEBUG ===');
  }
  next();
});
// Validation rules
const itineraryValidation = [
  body('title').trim().isLength({ min: 1 }).withMessage('Title is required'),
  body('startDate').isISO8601().withMessage('Valid start date is required'),
  body('endDate').isISO8601().withMessage('Valid end date is required'),
  body('visibility').isIn(['private', 'shared', 'public']).withMessage('Invalid visibility setting')
];

const shareValidation = [
  body('userIds').isArray().withMessage('User IDs must be an array'),
  body('userIds.*').isMongoId().withMessage('Invalid user ID')
];

// All routes require authentication
router.use(auth);

// GET /api/itineraries - Get user's itineraries with optional filtering
router.get('/',
  [
    query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
    query('status').optional().isIn(['upcoming', 'current', 'completed']).withMessage('Invalid status filter')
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

// POST /api/itineraries/:id/share - Share itinerary with users
router.post('/:id/share',
  [
    param('id').isMongoId().withMessage('Invalid itinerary ID'),
    ...shareValidation
  ],
  itineraryController.shareItinerary
);

// POST /api/itineraries/:id/unshare - Remove sharing access
router.post('/:id/unshare',
  [
    param('id').isMongoId().withMessage('Invalid itinerary ID'),
    body('userId').isMongoId().withMessage('Invalid user ID')
  ],
  itineraryController.unshareItinerary
);

// POST /api/itineraries/:id/duplicate - Duplicate itinerary
router.post('/:id/duplicate',
  [
    param('id').isMongoId().withMessage('Invalid itinerary ID')
  ],
  itineraryController.duplicateItinerary
);

// Public route (no auth required)
// GET /api/itineraries/public/:token - Get itinerary by share token
router.get('/public/:token',
  [
    param('token').isLength({ min: 32 }).withMessage('Invalid share token')
  ],
  itineraryController.getItineraryByToken
);



//CRITICAL: These two like specific must come before general routes like /:id to avoid route conflicts
// PUT /api/itineraries/:id/days/reorder - Reorder days
router.put('/:id/days/reorder', [
  param('id').isMongoId().withMessage('Invalid itinerary ID'),
  body('dayIds').isArray().withMessage('Day IDs must be an array'),
  body('dayIds.*').isMongoId().withMessage('Invalid day ID')
],  itineraryController.reorderDays);
// PUT /api/itineraries/:id/days/:dayId/activities/reorder - Reorder activities
router.put('/:id/days/:dayId/activities/reorder', [
  param('id').isMongoId().withMessage('Invalid itinerary ID'),
  param('dayId').isMongoId().withMessage('Invalid day ID'),
  body('activityIds').isArray().withMessage('Activity IDs must be an array'),
  body('activityIds.*').isMongoId().withMessage('Invalid activity ID')
], itineraryController.reorderActivities);



// POST /api/itineraries/:id/days - Add a new day
router.post('/:id/days', [
  param('id').isMongoId().withMessage('Invalid itinerary ID'),
  body('date').isISO8601().withMessage('Valid date is required')
], itineraryController.addDay);

// PUT /api/itineraries/:id/days/:dayId - Update a day
router.put('/:id/days/:dayId', [
  param('id').isMongoId().withMessage('Invalid itinerary ID'),
  param('dayId').isMongoId().withMessage('Invalid day ID')
], itineraryController.updateDay);

// DELETE /api/itineraries/:id/days/:dayId - Delete a day
router.delete('/:id/days/:dayId', [
  param('id').isMongoId().withMessage('Invalid itinerary ID'),
  param('dayId').isMongoId().withMessage('Invalid day ID')
], itineraryController.deleteDay);




// POST /api/itineraries/:id/days/:dayId/activities - Add activity
router.post('/:id/days/:dayId/activities', [
  param('id').isMongoId().withMessage('Invalid itinerary ID'),
  param('dayId').isMongoId().withMessage('Invalid day ID')
], itineraryController.addActivity);



// PUT /api/itineraries/:id/days/:dayId/activities/:activityId - Update activity
router.put('/:id/days/:dayId/activities/:activityId', [
  param('id').isMongoId().withMessage('Invalid itinerary ID'),
  param('dayId').isMongoId().withMessage('Invalid day ID'),
  param('activityId').isMongoId().withMessage('Invalid activity ID')
], itineraryController.updateActivity);

// DELETE /api/itineraries/:id/days/:dayId/activities/:activityId - Delete activity
router.delete('/:id/days/:dayId/activities/:activityId', [
  param('id').isMongoId().withMessage('Invalid itinerary ID'),
  param('dayId').isMongoId().withMessage('Invalid day ID'),
  param('activityId').isMongoId().withMessage('Invalid activity ID')
], itineraryController.deleteActivity);


// POST /api/itineraries/:id/packing - Add packing item
router.post('/:id/packing', [
  param('id').isMongoId().withMessage('Invalid itinerary ID'),
  body('item').trim().isLength({ min: 1 }).withMessage('Item name is required')
], itineraryController.addPackingItem);

// PUT /api/itineraries/:id/packing/:itemId - Update packing item
router.put('/:id/packing/:itemId', [
  param('id').isMongoId().withMessage('Invalid itinerary ID'),
  param('itemId').isMongoId().withMessage('Invalid packing item ID')
], itineraryController.updatePackingItem);

// DELETE /api/itineraries/:id/packing/:itemId - Delete packing item
router.delete('/:id/packing/:itemId', [
  param('id').isMongoId().withMessage('Invalid itinerary ID'),
  param('itemId').isMongoId().withMessage('Invalid packing item ID')
], itineraryController.deletePackingItem);
module.exports = router;