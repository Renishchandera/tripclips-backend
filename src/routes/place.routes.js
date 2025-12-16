const express = require('express');
const router = express.Router();
const placeController = require('../controllers/place.controller');
const { body, param, query } = require('express-validator');
const auth = require('../middlewares/auth');
const {requireAdmin} = require("../middlewares/roles");
// Validation rules
const placeValidation = [
  body('name').trim().isLength({ min: 1 }).withMessage('Name is required'),
  body('type').isIn([
    'attraction', 'landmark', 'museum', 'park', 'beach', 'temple', 'church',
    'mosque', 'shopping', 'restaurant', 'cafe', 'bar', 'hotel', 'hostel',
    'viewpoint', 'hiking_trail', 'adventure', 'cultural', 'historical',
    'entertainment', 'sports', 'natural', 'educational', 'spiritual'
  ]).withMessage('Invalid place type'),
  body('coordinates.latitude').isFloat({ min: -90, max: 90 }).withMessage('Valid latitude is required'),
  body('coordinates.longitude').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude is required'),
  body('address.formatted').trim().isLength({ min: 1 }).withMessage('Formatted address is required')
];

// Validation middleware
const vibeRatingValidation = [
  body('ratings').isObject().withMessage('Ratings must be an object'),
  body('ratings.serene').optional().isInt({ min: 0, max: 100 }).withMessage('Serene rating must be between 0 and 100'),
  body('ratings.adventurous').optional().isInt({ min: 0, max: 100 }).withMessage('Adventurous rating must be between 0 and 100'),
  body('ratings.cultural').optional().isInt({ min: 0, max: 100 }).withMessage('Cultural rating must be between 0 and 100'),
  body('ratings.romantic').optional().isInt({ min: 0, max: 100 }).withMessage('Romantic rating must be between 0 and 100'),
  body('ratings.familyFriendly').optional().isInt({ min: 0, max: 100 }).withMessage('FamilyFriendly rating must be between 0 and 100'),
  body('ratings.luxury').optional().isInt({ min: 0, max: 100 }).withMessage('Luxury rating must be between 0 and 100'),
  body('ratings.photogenic').optional().isInt({ min: 0, max: 100 }).withMessage('Photogenic rating must be between 0 and 100'),
  body('ratings.authentic').optional().isInt({ min: 0, max: 100 }).withMessage('Authentic rating must be between 0 and 100'),
  body('ratings.mindBlowing').optional().isInt({ min: 0, max: 100 }).withMessage('MindBlowing rating must be between 0 and 100'),
  body('ratings.electrifying').optional().isInt({ min: 0, max: 100 }).withMessage('Electrifying rating must be between 0 and 100'),
  body('ratings.nature').optional().isInt({ min: 0, max: 100 }).withMessage('Nature rating must be between 0 and 100'),
  body('ratings.historical').optional().isInt({ min: 0, max: 100 }).withMessage('Historical rating must be between 0 and 100'),
  body('ratings.culinary').optional().isInt({ min: 0, max: 100 }).withMessage('Culinary rating must be between 0 and 100'),
  body('ratings.artistic').optional().isInt({ min: 0, max: 100 }).withMessage('Artistic rating must be between 0 and 100'),
  body('ratings.wellness').optional().isInt({ min: 0, max: 100 }).withMessage('Wellness rating must be between 0 and 100'),
  body('comment').optional().trim().isLength({ max: 500 }).withMessage('Comment must be less than 500 characters')
];

// Public routes
router.get('/', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
  query('vibeType').optional().isIn([
    'serene', 'electrifying', 'instaFamous', 'authentic', 'mindBlowing',
    'romantic', 'adventurous', 'cultural', 'familyFriendly', 'luxury'
  ]).withMessage('Invalid vibe type'),
  query('minVibeScore').optional().isInt({ min: 0, max: 100 }).withMessage('Vibe score must be between 0 and 100'),
  query('maxDistance').optional().isInt({ min: 1 }).withMessage('Max distance must be a positive integer'),
  query('longitude').optional().isFloat({ min: -180, max: 180 }).withMessage('Valid longitude is required'),
  query('latitude').optional().isFloat({ min: -90, max: 90 }).withMessage('Valid latitude is required'),
  query('sortBy').optional().isIn(['popularityScore', 'trendingScore', 'createdAt', 'name']).withMessage('Invalid sort field'),
  query('sortOrder').optional().isIn(['asc', 'desc']).withMessage('Sort order must be asc or desc')
], placeController.getAllPlaces);


// Add to your place routes
router.get('/search/autocomplete', placeController.searchPlacesAutocomplete);



router.get('/search', [
  query('query').trim().isLength({ min: 1 }).withMessage('Search query is required'),
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50')
], placeController.searchPlaces);




router.get('/type', [
  query('type').isIn([
    'attraction', 'landmark', 'museum', 'park', 'beach', 'temple', 'church',
    'mosque', 'shopping', 'restaurant', 'cafe', 'bar', 'hotel', 'hostel',
    'viewpoint', 'hiking_trail', 'adventure', 'cultural', 'historical',
    'entertainment', 'sports', 'natural', 'educational', 'spiritual'
  ]).withMessage('Invalid place type'),
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50')
], placeController.getPlacesByType);

// Route validation
router.get('/vibe', [
  query('vibeType').isIn([
    'serene', 'adventurous', 'cultural', 'romantic', 'familyFriendly',
    'luxury', 'photogenic', 'authentic', 'mindBlowing', 'electrifying',
    'nature', 'historical', 'culinary', 'artistic', 'wellness'
  ]).withMessage('Invalid vibe type'),
  query('minScore').optional().isInt({ min: 0, max: 100 }).withMessage('Min score must be between 0 and 100'),
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50')
], placeController.getPlacesByVibe);


router.get('/trending', [
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50')
], placeController.getTrendingPlaces);

router.get('/nearby', [
  query('longitude').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude is required'),
  query('latitude').isFloat({ min: -90, max: 90 }).withMessage('Valid latitude is required'),
  query('maxDistance').optional().isInt({ min: 1 }).withMessage('Max distance must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50')
], placeController.getNearbyPlaces);

router.get('/:id', [
  param('id').isMongoId().withMessage('Invalid place ID')
], placeController.getPlaceById);

// Protected routes (require authentication)
router.use(auth);

// Place CRUD operations
router.post('/', placeValidation, placeController.createPlace);
router.put('/:id', [
  param('id').isMongoId().withMessage('Invalid place ID'),
  ...placeValidation
], requireAdmin , placeController.updatePlace);
router.delete('/:id', [
  param('id').isMongoId().withMessage('Invalid place ID')
], requireAdmin, placeController.deletePlace);

// Vibe rating operations
router.post('/:id/vibe-ratings', [
  param('id').isMongoId().withMessage('Invalid place ID'),
  ...vibeRatingValidation
], placeController.addVibeRating);

router.put('/:id/vibe-ratings', [
  param('id').isMongoId().withMessage('Invalid place ID'),
  ...vibeRatingValidation
], placeController.updateVibeRating);

router.delete('/:id/vibe-ratings', [
  param('id').isMongoId().withMessage('Invalid place ID')
], placeController.deleteVibeRating);

router.get('/:id/my-vibe-rating', [
  param('id').isMongoId().withMessage('Invalid place ID')
], placeController.getUserVibeRating);

// Admin operations
router.patch('/:id/featured', [
  param('id').isMongoId().withMessage('Invalid place ID')
], placeController.toggleFeatured);


// Comments and ratings routes
router.get('/:id/comments', [
  param('id').isMongoId().withMessage('Invalid place ID'),
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50')
], placeController.getPlaceComments);

router.get('/:id/vibe-ratings', [
  param('id').isMongoId().withMessage('Invalid place ID'),
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50')
], placeController.getPlaceVibeRatings);





module.exports = router;