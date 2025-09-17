const Like = require("../models/Like");
const Video = require("../models/Video");

// POST /api/videos/:id/like
exports.likeVideo = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const videoId = req.params.id;

    // Try inserting a like (unique index prevents duplicates)
    const like = await Like.findOneAndUpdate(
      { user: userId, video: videoId },
      { $setOnInsert: { user: userId, video: videoId } },
      { upsert: true, new: false } // new: false means it returns old doc if existed
    );

    if (like) {
      return res.status(200).json({ message: "Already liked" });
    }

    // Only increment if it was a new like
    await Video.findByIdAndUpdate(videoId, { $inc: { likesCount: 1 } });

    res.status(201).json({ message: "Liked successfully" });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/videos/:id/unlike
exports.unlikeVideo = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const videoId = req.params.id;

    const deleted = await Like.findOneAndDelete({ user: userId, video: videoId });

    if (!deleted) {
      return res.status(404).json({ message: "Like not found" });
    }

    // Decrement only if like existed
    await Video.findByIdAndUpdate(videoId, { $inc: { likesCount: -1 } });

    res.json({ message: "Unliked successfully" });
  } catch (err) {
    next(err);
  }
};

// GET /api/videos/:id/likes
exports.getVideoLikes = async (req, res, next) => {
  try {
    const videoId = req.params.id;
    const userId = req.user?.id;

    // Fetch video likesCount directly
    const video = await Video.findById(videoId).select("likesCount");
    if (!video) {
      return res.status(404).json({ message: "Video not found" });
    }

    // Check if this user liked it
    let likedByCurrentUser = false;
    if (userId) {
      const userLike = await Like.exists({ user: userId, video: videoId });
      likedByCurrentUser = !!userLike;
    }

    res.json({
      count: video.likesCount,
      likedByCurrentUser,
    });
  } catch (err) {
    next(err);
  }
};


// GET /api/users/:id/likes
exports.getUserLikedVideos = async (req, res, next) => {
  try {
    const userId = req.params.id;
    const { page = 1, limit = 20 } = req.query;

    const likes = await Like.find({ user: userId })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .populate("video");

    const count = await Like.countDocuments({ user: userId });

    res.json({
      count,
      page: Number(page),
      totalPages: Math.ceil(count / limit),
      videos: likes.map(l => l.video),
    });
  } catch (err) {
    next(err);
  }
};
