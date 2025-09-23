// controllers/subscription.controller.js
const Subscription = require("../models/Subscription");
const User = require("../models/User");

// Subscribe to a channel
exports.subscribe = async (req, res, next) => {
  try {
    const subscriberId = req.user.id;
    const channelId = req.params.channelId;

    // Can't subscribe to yourself
    if (subscriberId === channelId) {
      return res.status(400).json({ message: "Cannot subscribe to your own channel" });
    }

    // Check if channel exists
    const channel = await User.findById(channelId);
    if (!channel) {
      return res.status(404).json({ message: "Channel not found" });
    }

    // Try to create subscription
    const subscription = await Subscription.findOneAndUpdate(
      { subscriber: subscriberId, channel: channelId },
      { $setOnInsert: { subscriber: subscriberId, channel: channelId } },
      { upsert: true, new: false }
    );

    // If subscription already existed
    if (subscription) {
      return res.status(200).json({ message: "Already subscribed" });
    }

    // Increment subscriber count
    await User.findByIdAndUpdate(channelId, { $inc: { subscribersCount: 1 } });

    res.status(201).json({ message: "Subscribed successfully" });
  } catch (err) {
    next(err);
  }
};

// Unsubscribe from a channel
exports.unsubscribe = async (req, res, next) => {
  try {
    const subscriberId = req.user.id;
    const channelId = req.params.channelId;

    const deleted = await Subscription.findOneAndDelete({
      subscriber: subscriberId,
      channel: channelId
    });

    if (!deleted) {
      return res.status(404).json({ message: "Subscription not found" });
    }

    // Decrement subscriber count
    await User.findByIdAndUpdate(channelId, { $inc: { subscribersCount: -1 } });

    res.json({ message: "Unsubscribed successfully" });
  } catch (err) {
    next(err);
  }
};

// Check if user is subscribed to a channel
exports.checkSubscription = async (req, res, next) => {
  try {
    const subscriberId = req.user.id;
    const channelId = req.params.channelId;

    const subscription = await Subscription.findOne({
      subscriber: subscriberId,
      channel: channelId
    });

    res.json({ isSubscribed: !!subscription });
  } catch (err) {
    next(err);
  }
};

// Get user's subscriptions
exports.getUserSubscriptions = async (req, res, next) => {
  try {
    const userId = req.params.userId;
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
    next(err);
  }
};

// Get channel's subscribers
exports.getChannelSubscribers = async (req, res, next) => {
  try {
    const channelId = req.params.channelId;
    const { page = 1, limit = 20 } = req.query;

    const subscriptions = await Subscription.find({ channel: channelId })
      .populate("subscriber", "username avatarUrl")
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const count = await Subscription.countDocuments({ channel: channelId });

    res.json({
      count,
      page: Number(page),
      totalPages: Math.ceil(count / limit),
      subscribers: subscriptions.map(sub => sub.subscriber),
    });
  } catch (err) {
    next(err);
  }
};

