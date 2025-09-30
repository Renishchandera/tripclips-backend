const User = require("../models/User");
const Subscription = require("../models/Subscription");

// GET /api/users/profile  - get the current authenticated user's profile
exports.getCurrentUserProfile = async (req, res, next) => {
    try {   
    const userId = req.user.id;
    const user = await User.findById(userId).select("-password -email -__v");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    res.json(user);
    } catch (err) {
        next(err);
    }
};

// GET /api/users/:id/profile - get a user's profile by their ID
exports.getUserProfileById = async (req, res, next) => {
    try {
    const userId = req.params.id;
    const user = await User.findById(userId).select("-password -email -__v");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    res.json(user);
    }

    catch (err) {
        next(err);
    }
};

// PUT /api/users/profile - update the current authenticated user's profile
exports.updateCurrentUserProfile = async (req, res, next) => {
    try {
    const userId = req.user.id;
    const { username, avatarUrl, channelDescription } = req.body;
    
    const updatedData = {};
    if (username) updatedData.username = username;
    if (avatarUrl) updatedData.avatarUrl = avatarUrl;
    if (channelDescription) updatedData.channelDescription = channelDescription;
    
    const user = await User.findByIdAndUpdate(userId, updatedData, { new: true }).select("-password -email -__v");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    res.json(user);
    }
    catch (err) {
        next(err);
    }
};


// controllers/user.controller.js - Add these new functions

// controllers/user.controller.js

// GET /api/users/trail/:identifier - get user's trail by username OR ID
exports.getUserTrail = async (req, res, next) => {
  try {
    const { identifier } = req.params;
    
    let user;
    
    // Check if identifier is a valid MongoDB ObjectId (24 hex characters)
    if (identifier.match(/^[0-9a-fA-F]{24}$/)) {
      user = await User.findById(identifier).select("-password -email -__v");
    } else {
      // Treat as username
      user = await User.findOne({ username: identifier }).select("-password -email -__v");
    }
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    // Get subscription status if user is authenticated
    let isSubscribed = false;
    if (req.user) {
      isSubscribed = await Subscription.findOne({
        subscriber: req.user.id,
        creator: user._id
      });
    }
    
    // Get subscribers count
    const subscribersCount = await Subscription.countDocuments({ creator: user._id });
    
    const trailData = {
      ...user.toObject(),
      isSubscribed: !!isSubscribed,
      subscribersCount,
      // You can add videos, stats, etc. here
    };
    
    res.json(trailData);
  } catch (err) {
    next(err);
  }
};


// GET /api/users/my-trail - get current user's complete trail data
exports.getMyTrail = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    const user = await User.findById(userId).select("-password -email -__v");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    const trailData = {
      ...user.toObject(),
      subscribersCount: await Subscription.countDocuments({ creator: user._id }),
      // Add current user's videos, stats, etc.
      isCurrentUser: true
    };
    
    res.json(trailData);
  } catch (err) {
    next(err);
  }
};