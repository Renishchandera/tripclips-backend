const Comment = require("../models/Comment");
const Video = require("../models/Video");
// Get comments by video with pagination
exports.getAllCommentsByVideoId = async (req, res, next) => {
  try {
    const { videoId } = req.params;
    const { cursor, limit = 10 } = req.query; // cursor = last commentId client has

    if (!videoId) return res.status(400).json({ message: "Bad request" });

    const query = { postedOn: videoId };
    if (cursor) {
      query._id = { $lt: cursor }; // fetch older comments
    }

    const comments = await Comment.find(query)
      .populate("postedBy", "username avatarUrl") // only fetch username + avatar
      .sort({ _id: -1 })
      .limit(parseInt(limit) + 1);

    const hasNextPage = comments.length > limit;
    const items = hasNextPage ? comments.slice(0, -1) : comments;
    res.json({
      items,
      nextCursor: hasNextPage ? items[items.length - 1]._id : null,  
    });
  } catch (e) {
    next(e);
  }
};

// Post comment
exports.create = async (req, res, next) => {
  try {
    const { commentText, videoId } = req.body;

    if (!commentText || !videoId) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const doc = await Comment.create({
      commentText,
      postedOn: videoId,
      postedBy: req.user.id, // from JWT
    });

    await Video.findByIdAndUpdate(videoId, { $inc: { commentsCount: 1 } });
    // repopulate with user data so frontend doesn't need another fetch
    await doc.populate("postedBy", "username avatarUrl");
    
    res.status(201).json(doc);
  } catch (e) {
    next(e);
  }
};

// Delete comment
exports.remove = async (req, res, next) => {
  try {
    const c = await Comment.findById(req.params.id);
    if (!c) return res.status(404).json({ message: "Comment not found" });

    if (c.postedBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not allowed" });
    }

    await c.deleteOne();
    await Video.findByIdAndUpdate(c.postedOn, { $inc: { commentsCount: -1 } });
    res.json({ message: "Deleted" });
  } catch (e) {
    next(e);
  }
};


