
// routes/videoViews.js
const express = require('express');
const router = express.Router();
const videoViewController = require('../controllers/videoViewController');
const auth = require('../middlewares/auth');

// Record view (auth optional for anonymous views)
router.post('/videos/:id/view', auth.optional, videoViewController.recordView);

// Update watch duration
router.put('/views/:viewId/duration', auth.optional, videoViewController.updateViewDuration);

// Get view analytics (for creators)
router.get('/videos/:id/analytics', auth.required, videoViewController.getViewAnalytics);

module.exports = router;