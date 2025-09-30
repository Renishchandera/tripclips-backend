const Video = require("../models/Video");
const cloudinary = require("../config/cloudinary");
const Like = require("../models/Like");
const Subscription = require("../models/Subscription");
const VideoView = require("../models/VideoView");
// Save metadata after Cloudinary upload
exports.createFromCloudinary = async (req, res, next) => {
  try {
    const { title, description, categories, tags, location, publicId, videoUrl, duration } = req.body;

    if (!title || !publicId || !videoUrl) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const doc = await Video.create({
      title,
      description,
      categories,
      tags, // frontend sends array
      location,
      publicId,
      videoUrl,
      duration,
      thumbnailUrl: cloudinary.url(publicId, {
        resource_type: "video",
        format: "jpg",
        transformation: [{ width: 640, height: 360, crop: "fill" }],
      }),
      uploadedBy: req.user?._id, // if you add auth
    });
    // Populate the uploadedBy field before sending response
    await doc.populate("uploadedBy", "username avatarUrl");
    
    res.status(201).json(doc);
  } catch (e) {
    next(e);
  }
};

// controllers/video.controller.js
exports.list = async (req, res, next) => {
  try {
    const { q, category, page = 1, limit = 12 } = req.query;

    const filter = {};
    if (q) {
      filter.title = new RegExp(q, "i"); // search by title
    }
    if (category && category !== "All") {
      filter.category = category;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [items, total] = await Promise.all([
      Video.find(filter)
        .populate("uploadedBy", "username avatarUrl") 
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Video.countDocuments(filter),
    ]);

    res.json({
      items,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit),
    });
  } catch (e) {
    next(e);
  }
};


// // Update the getOne method to increment views and populate uploader
// exports.getOne = async (req, res, next) => {
//   try {
//     const v = await Video.findByIdAndUpdate(
//       req.params.id,
//       { $inc: { viewsCount: 1 } }, // Increment view count
//       { new: true } // Return the updated document
//     ).populate("uploadedBy", "username avatarUrl"); // Populate uploader info
    
//     if (!v) return res.status(404).json({ message: "Not found" });
    
//     res.json(v);
//   } catch (e) {
//     next(e);
//   }
// };
// Update the getOne method in video.controller.js
exports.getOne = async (req, res, next) => {
  try {
    // First get the video and populate uploader info
    const v = await Video.findById(req.params.id)
      .populate("uploadedBy", "username avatarUrl subscribersCount"); // Populate uploader info
    
    if (!v) return res.status(404).json({ message: "Not found" });
    
    // Record the view (but don't wait for it to complete)
    // This prevents the view counting from slowing down the response
    recordViewAsync(req.params.id, req.user ? req.user.id : null, req.ip);
    

    // 2. Check if user has liked it
    let likedByUser = false;
    if (req.user) {
      const like = await Like.findOne({
        user: req.user.id,
        video: v._id
      });
      likedByUser = !!like;
    }
     // subscribed?
      const sub = await Subscription.findOne({
        subscriber: req.user.id,
        channel: v.uploadedBy._id
      });
      subscribedByUser = !!sub;


    res.json({
      ...v.toObject(),
      likedByUser,
      subscribedByUser
    });
  } catch (e) {
    next(e);
  }
};

// Helper function to record views asynchronously
async function recordViewAsync(videoId, userId, ipAddress) {
  try {
    const existingView = await VideoView.findOne({
      video: videoId,
      $or: [
        { user: userId },
        { ipAddress: ipAddress }
      ]
    });

    if (!existingView) {
      await VideoView.create({
        user: userId,
        video: videoId,
        ipAddress: ipAddress
      });

      await Video.findByIdAndUpdate(videoId, { $inc: { viewsCount: 1 } });
      console.log("View Recorded");
    }else{
      console.log("View Existing");
    }
  } catch (err) {
    console.error("Error recording view:", err);
  }
}

// Remove from DB + Cloudinary
exports.remove = async (req, res, next) => {
  try {
    const v = await Video.findById(req.params.id);
    if (!v) return res.status(404).json({ message: "Not found" });

    await cloudinary.uploader.destroy(v.publicId, { resource_type: "video" });
    await v.deleteOne();

    res.json({ message: "Deleted" });
  } catch (e) {
    next(e);
  }
};
