// controllers/videoViewController.js
const VideoView = require("../models/VideoView");
const Video = require("../models/Video");
const ViewValidationService = require("../services/viewValidationService");

const getClientIP = (req) => {
  return req.headers['x-forwarded-for']?.split(',')[0]?.trim() || 
         req.headers['x-real-ip'] || 
         req.connection?.remoteAddress || 
         req.ip || 'unknown';
};

exports.recordView = async (req, res, next) => {
  try {
    const videoId = req.params.id;
    const userId = req.user ? req.user.id : null;
    const ipAddress = getClientIP(req);
    const userAgent = req.headers['user-agent'];
    const sessionId = ViewValidationService.generateSessionId(req);
    const country = ViewValidationService.extractCountry(req);
    const deviceType = ViewValidationService.detectDeviceType(userAgent);

    // Validate video exists
    const videoExists = await Video.exists({ _id: videoId });
    if (!videoExists) {
      return res.status(404).json({ message: "Video not found" });
    }

    // Check if view is eligible (YouTube-like rules)
    const validation = await ViewValidationService.isViewEligible(
      videoId, userId, ipAddress, sessionId, userAgent
    );

    if (!validation.eligible) {
      console.log(`⏭️ View rejected: ${validation.reason}`);
      return res.json({ 
        message: "View recorded", // Don't reveal rejection to user
        counted: false,
        reason: validation.reason
      });
    }

    // Create view record (always create for analytics, but mark validity)
    const viewRecord = await VideoView.create({
      user: userId,
      video: videoId,
      ipAddress: ipAddress,
      userAgent: userAgent,
      sessionId: sessionId,
      country: country,
      deviceType: deviceType,
      isValidView: true, // This view passed validation
      watchDuration: 0, // Will be updated later
      completed: false
    });

    // Increment view count (this is the actual counted view)
    await Video.findByIdAndUpdate(videoId, { 
      $inc: { viewsCount: 1 } 
    });

    console.log("✅ New view counted for video:", videoId);
    
    res.json({ 
      message: "View recorded",
      counted: true,
      viewId: viewRecord._id
    });

  } catch (err) {
    console.error("❌ View recording error:", err);
    
    // Handle duplicate key errors gracefully
    if (err.code === 11000) {
      return res.json({ message: "View already recorded", counted: false });
    }
    
    next(err);
  }
};

// Update view with watch duration (call this when user leaves video)
exports.updateViewDuration = async (req, res, next) => {
  try {
    const { viewId, duration, completed } = req.body;
    
    const updatedView = await VideoView.findByIdAndUpdate(
      viewId,
      {
        watchDuration: duration,
        completed: duration > 30 // Consider completed if watched >30 seconds
      },
      { new: true }
    );
    
    res.json({ 
      message: "View duration updated",
      completed: updatedView.completed
    });
    
  } catch (err) {
    console.error("Error updating view duration:", err);
    next(err);
  }
};

// Get view analytics (for dashboard)
exports.getViewAnalytics = async (req, res, next) => {
  try {
    const videoId = req.params.id;
    const twentyFourHoursAgo = new Date(Date.now() - (24 * 60 * 60 * 1000));
    
    const analytics = await VideoView.aggregate([
      { $match: { video: mongoose.Types.ObjectId(videoId), createdAt: { $gte: twentyFourHoursAgo } } },
      {
        $group: {
          _id: null,
          totalViews: { $sum: 1 },
          uniqueViewers: { $addToSet: { $ifNull: ["$user", "$ipAddress"] } },
          averageWatchTime: { $avg: "$watchDuration" },
          completionRate: { 
            $avg: { $cond: ["$completed", 1, 0] } 
          },
          byCountry: { $push: "$country" },
          byDevice: { $push: "$deviceType" }
        }
      }
    ]);
    
    res.json(analytics[0] || {
      totalViews: 0,
      uniqueViewers: 0,
      averageWatchTime: 0,
      completionRate: 0,
      byCountry: [],
      byDevice: []
    });
    
  } catch (err) {
    console.error("Error getting analytics:", err);
    next(err);
  }
};