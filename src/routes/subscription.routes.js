// routes/subscription.js
const express = require("express");
const router = express.Router();
const subscriptionController = require("../controllers/subscription.controller");
const auth = require("../middlewares/auth"); // Your authentication middleware
const Subscription = require("../models/Subscription");
const Video = require("../models/Video");

// All routes require authentication
router.use(auth);

// Subscribe to a channel
router.post("/:channelId/subscribe", subscriptionController.subscribe);

// Unsubscribe from a channel
router.delete("/:channelId/unsubscribe", subscriptionController.unsubscribe);

// Check subscription status
router.get("/:channelId/check", subscriptionController.checkSubscription);

// Get user's subscriptions
router.get("/user/:userId/subscriptions", subscriptionController.getUserSubscriptions);

// Get channel's subscribers
router.get("/trail/:channelId/subscribers", subscriptionController.getChannelSubscribers);

// routes/subscriptionRoutes.js

// Get current user's subscriptions (uses req.user.id)
router.get("/my-subscriptions", async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 20 } = req.query;

    const subscriptions = await Subscription.find({ subscriber: userId })
      .populate("channel", "username avatarUrl subscribersCount")
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const count = await Subscription.countDocuments({ subscriber: userId });

    res.json({
      count,
      page: Number(page),
      totalPages: Math.ceil(count / limit),
      subscriptions,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get videos from channels current user is subscribed to
router.get("/my-subscriptions/videos", async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 20 } = req.query;
    
    // Get user's subscriptions
    const subscriptions = await Subscription.find({ subscriber: userId })
      .select('channel');
    
    const channelIds = subscriptions.map(sub => sub.channel);
    
    if (channelIds.length === 0) {
      return res.json({
        videos: [],
        page: Number(page),
        totalPages: 0,
        totalVideos: 0
      });
    }
    
    // Get videos from subscribed channels
    const videos = await Video.find({ uploadedBy: { $in: channelIds } })
      .populate('uploadedBy', 'username avatarUrl subscribersCount')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    
    const total = await Video.countDocuments({ uploadedBy: { $in: channelIds } });
    
    res.json({
      videos,
      page: Number(page),
      totalPages: Math.ceil(total / limit),
      totalVideos: total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;