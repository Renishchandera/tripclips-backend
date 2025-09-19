const express = require('express');
const router = express.Router();
const placeController = require('../controllers/place.controller');
const { body, param, query } = require('express-validator');
const auth = require('../middlewares/auth');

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

const reviewValidation = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('title').optional().trim().isLength({ max: 100 }).withMessage('Title must be less than 100 characters'),
  body('content').optional().trim().isLength({ max: 2000 }).withMessage('Content must be less than 2000 characters'),
  body('vibeRatings').optional().isObject().withMessage('Vibe ratings must be an object')
];

// Public routes
router.get('/', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
  query('minRating').optional().isFloat({ min: 0, max: 5 }).withMessage('Rating must be between 0 and 5'),
  query('maxDistance').optional().isInt({ min: 1 }).withMessage('Max distance must be a positive integer'),
  query('longitude').optional().isFloat({ min: -180, max: 180 }).withMessage('Valid longitude is required'),
  query('latitude').optional().isFloat({ min: -90, max: 90 }).withMessage('Valid latitude is required'),
  query('sortBy').optional().isIn(['popularityScore', 'averageRating', 'trendingScore', 'createdAt', 'name']).withMessage('Invalid sort field'),
  query('sortOrder').optional().isIn(['asc', 'desc']).withMessage('Sort order must be asc or desc')
], placeController.getAllPlaces);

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

router.post('/', placeValidation, placeController.createPlace);

router.put('/:id', [
  param('id').isMongoId().withMessage('Invalid place ID'),
  ...placeValidation
], placeController.updatePlace);

router.delete('/:id', [
  param('id').isMongoId().withMessage('Invalid place ID')
], placeController.deletePlace);

router.post('/:id/reviews', [
  param('id').isMongoId().withMessage('Invalid place ID'),
  ...reviewValidation
], placeController.addReview);

router.put('/:id/reviews/:reviewId', [
  param('id').isMongoId().withMessage('Invalid place ID'),
  param('reviewId').isMongoId().withMessage('Invalid review ID'),
  ...reviewValidation
], placeController.updateReview);

router.delete('/:id/reviews/:reviewId', [
  param('id').isMongoId().withMessage('Invalid place ID'),
  param('reviewId').isMongoId().withMessage('Invalid review ID')
], placeController.deleteReview);

module.exports = router;