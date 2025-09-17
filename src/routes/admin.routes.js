const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const { requireAdmin } = require('../middlewares/roles');
const auth = require('../middlewares/auth');

// All admin routes require authentication and admin role
router.use(auth);
router.use(requireAdmin);

// User management
router.get('/users', adminController.getAllUsers);
router.get('/users/:id', adminController.getUser);
router.put('/users/:id', adminController.updateUser);
router.delete('/users/:id', adminController.deleteUser);
router.put('/users/:id/role', adminController.changeUserRole);

// Content moderation
router.get('/videos', adminController.getAllVideos);
router.delete('/videos/:id', adminController.forceDeleteVideo);
router.get('/comments', adminController.getAllComments);
router.delete('/comments/:id', adminController.forceDeleteComment);

// Analytics
router.get('/analytics', adminController.getAnalytics);
router.get('/analytics/videos', adminController.getVideoAnalytics);
router.get('/analytics/users', adminController.getUserAnalytics);

module.exports = router;