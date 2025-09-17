// routes/subscription.js
const express = require("express");
const router = express.Router();
const subscriptionController = require("../controllers/subscription.controller");
const auth = require("../middlewares/auth"); // Your authentication middleware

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

module.exports = router;