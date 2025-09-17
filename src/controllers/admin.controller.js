// controllers/admin.controller.js
const User = require('../models/User');
const Video = require('../models/Video');
const Comment = require('../models/Comment');

// User management
exports.getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const skip = (page - 1) * limit;
    
    let filter = {};
    if (search) {
      filter = {
        $or: [
          { username: new RegExp(search, 'i') },
          { email: new RegExp(search, 'i') }
        ]
      };
    }
    
    const [users, total] = await Promise.all([
      User.find(filter)
        .select('-password')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      User.countDocuments(filter)
    ]);
    
    res.json({
      users,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    next(error);
  }
};

exports.getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Get user's videos and comments count
    const [videosCount, commentsCount] = await Promise.all([
      Video.countDocuments({ uploadedBy: user._id }),
      Comment.countDocuments({ postedBy: user._id })
    ]);
    
    res.json({
      user: {
        ...user.toObject(),
        videosCount,
        commentsCount
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.updateUser = async (req, res, next) => {
  try {
    const { username, email, avatarUrl, channelDescription } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { username, email, avatarUrl, channelDescription },
      { new: true, runValidators: true }
    ).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json({ user });
  } catch (error) {
    next(error);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Optional: Delete user's content
    await Promise.all([
      Video.deleteMany({ uploadedBy: user._id }),
      Comment.deleteMany({ postedBy: user._id })
    ]);
    
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    next(error);
  }
};

exports.changeUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }
    
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json({ user });
  } catch (error) {
    next(error);
  }
};

// Content moderation
exports.getAllVideos = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;
    
    const [videos, total] = await Promise.all([
      Video.find()
        .populate('uploadedBy', 'username avatarUrl')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Video.countDocuments()
    ]);
    
    res.json({
      videos,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    next(error);
  }
};

exports.forceDeleteVideo = async (req, res, next) => {
  try {
    const video = await Video.findByIdAndDelete(req.params.id);
    if (!video) {
      return res.status(404).json({ message: 'Video not found' });
    }
    
    // Delete associated comments
    await Comment.deleteMany({ postedOn: video._id });
    
    // TODO: Delete from Cloudinary
    
    res.json({ message: 'Video deleted successfully' });
  } catch (error) {
    next(error);
  }
};

exports.getAllComments = async (req, res, next) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const skip = (page - 1) * limit;
    
    const [comments, total] = await Promise.all([
      Comment.find()
        .populate('postedBy', 'username avatarUrl')
        .populate('postedOn', 'title')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Comment.countDocuments()
    ]);
    
    res.json({
      comments,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    next(error);
  }
};

exports.forceDeleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findByIdAndDelete(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }
    
    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// Analytics
exports.getAnalytics = async (req, res, next) => {
  try {
    const [totalUsers, totalVideos, totalComments, latestUsers] = await Promise.all([
      User.countDocuments(),
      Video.countDocuments(),
      Comment.countDocuments(),
      User.find().sort({ createdAt: -1 }).limit(5).select('username createdAt')
    ]);
    
    res.json({
      totalUsers,
      totalVideos,
      totalComments,
      latestUsers
    });
  } catch (error) {
    next(error);
  }
};

exports.getVideoAnalytics = async (req, res, next) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));
    
    // Get video upload stats by day
    const uploadStats = await Video.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    // Get most viewed videos
    const mostViewed = await Video.find()
      .sort({ viewsCount: -1 })
      .limit(10)
      .select('title viewsCount createdAt');
    
    // Get most liked videos
    const mostLiked = await Video.find()
      .sort({ likesCount: -1 })
      .limit(10)
      .select('title likesCount createdAt');
    
    res.json({
      uploadStats,
      mostViewed,
      mostLiked
    });
  } catch (error) {
    next(error);
  }
};

exports.getUserAnalytics = async (req, res, next) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));
    
    // Get user registration stats by day
    const registrationStats = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    // Get most active users (by video uploads)
    const mostActiveUploaders = await Video.aggregate([
      {
        $group: {
          _id: "$uploadedBy",
          videoCount: { $sum: 1 }
        }
      },
      { $sort: { videoCount: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user"
        }
      },
      { $unwind: "$user" },
      {
        $project: {
          "user.password": 0,
          "user.email": 0
        }
      }
    ]);
    
    res.json({
      registrationStats,
      mostActiveUploaders
    });
  } catch (error) {
    next(error);
  }
};