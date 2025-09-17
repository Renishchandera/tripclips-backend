// controllers/videoViewController.js
const VideoView = require("../models/VideoView");
const Video = require("../models/Video");

exports.recordView = async (req, res, next) => {
  try {
    const videoId = req.params.id;
    const userId = req.user ? req.user.id : null;
    const ipAddress = req.ip; // Make sure your app is behind a proxy like nginx

    // Check if this view should be counted (prevent spam)
    const existingView = await VideoView.findOne({
      video: videoId,
      $or: [
        { user: userId },
        { ipAddress: ipAddress }
      ]
    });

    if (!existingView) {
      // Create new view record
      await VideoView.create({
        user: userId,
        video: videoId,
        ipAddress: ipAddress
      });

      // Increment view count
      await Video.findByIdAndUpdate(videoId, { $inc: { viewsCount: 1 } });
    }

    res.json({ message: "View recorded" });
  } catch (err) {
    next(err);
  }
};