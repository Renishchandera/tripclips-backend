// routes/save.routes.js
const express = require('express');
const router = express.Router();
const saveController = require('../controllers/save.controller');
const { body, param, query } = require('express-validator');
const auth = require('../middlewares/auth');

// Validation rules
const collectionValidation = [
  body('name')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Collection name must be between 1 and 50 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Description must be less than 200 characters'),
  body('visibility')
    .optional()
    .isIn(['private', 'shared', 'public'])
    .withMessage('Visibility must be private, shared, or public')
];

const saveEntityValidation = [
  body('entityType')
    .isIn(['Video', 'Place', 'Itinerary'])
    .withMessage('Entity type must be Video, Place, or Itinerary'),
  body('entityId')
    .isMongoId()
    .withMessage('Valid entity ID is required'),
  body('collectionId')
    .optional()
    .isMongoId()
    .withMessage('Valid collection ID is required'),
  body('note')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Note must be less than 500 characters')
];

// All routes require authentication
router.use(auth);

// Collection routes
router.post('/collections', collectionValidation, saveController.createCollection);
router.get('/collections', saveController.getUserCollections);
router.get('/collections/:collectionId', [
  param('collectionId').isMongoId().withMessage('Valid collection ID is required')
], saveController.getCollection);
router.put('/collections/:collectionId', [
  param('collectionId').isMongoId().withMessage('Valid collection ID is required'),
  ...collectionValidation
], saveController.updateCollection);
router.delete('/collections/:collectionId', [
  param('collectionId').isMongoId().withMessage('Valid collection ID is required')
], saveController.deleteCollection);

// Save entity routes
router.post('/save', saveEntityValidation, saveController.saveEntity);
router.delete('/save/:saveId', [
  param('saveId').isMongoId().withMessage('Valid save ID is required')
], saveController.unsaveEntity);
router.patch('/save/:saveId/note', [
  param('saveId').isMongoId().withMessage('Valid save ID is required'),
  body('note')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Note must be less than 500 characters')
], saveController.updateSaveNote);
router.patch('/save/:saveId/move', [
  param('saveId').isMongoId().withMessage('Valid save ID is required'),
  body('targetCollectionId')
    .isMongoId()
    .withMessage('Valid target collection ID is required')
], saveController.moveSave);

// Check save status
router.get('/check-save/:entityType/:entityId', [
  param('entityType').isIn(['Video', 'Place', 'Itinerary']).withMessage('Valid entity type is required'),
  param('entityId').isMongoId().withMessage('Valid entity ID is required')
], saveController.checkSavedStatus);

// Get all saves
router.get('/saves', [
  query('entityType').optional().isIn(['Video', 'Place', 'Itinerary']).withMessage('Valid entity type is required'),
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50')
], saveController.getAllSaves);

module.exports = router;