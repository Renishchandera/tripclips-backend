const Video = require("../models/Video");
const cloudinary = require("../config/cloudinary");
const Like = require("../models/Like");
const Subscription = require("../models/Subscription");
const VideoView = require("../models/VideoView");
const Place = require("../models/Place");
const User = require("../models/User");
// Save metadata after Cloudinary upload
// Update your video controller
exports.createFromCloudinary = async (req, res, next) => {
  try {
    const { title, description, categories, places, location, publicId, videoUrl, duration } = req.body;

    if (!title || !publicId || !videoUrl) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    let finalDuration = 0;

    // Always fetch duration from Cloudinary for verification
    try {
      console.log('Fetching video duration from Cloudinary for verification...');

      const cloudinaryResult = await cloudinary.api.resource(publicId, {
        resource_type: 'video'
      });

      if (cloudinaryResult && cloudinaryResult.duration) {
        finalDuration = Math.round(cloudinaryResult.duration);
        console.log(`Cloudinary duration: ${finalDuration} seconds`);

        if (duration && duration !== finalDuration) {
          console.warn(`Duration mismatch - Frontend: ${duration}s, Cloudinary: ${finalDuration}s`);
        } else if (duration) {
          console.log(`Duration verified - Frontend: ${duration}s, Cloudinary: ${finalDuration}s`);
        } else {
          console.log(`No duration provided from frontend, using Cloudinary: ${finalDuration}s`);
        }
      } else {
        console.log('Could not retrieve duration from Cloudinary, using fallback');
        finalDuration = duration || 0;
      }
    } catch (cloudinaryError) {
      console.error('Error fetching duration from Cloudinary:', cloudinaryError);
      finalDuration = duration || 0;
      console.log(`Using frontend duration as fallback: ${finalDuration}s`);
    }

    // Validate that places exist in database
    let validPlaces = [];
    if (places && places.length > 0) {
      const placeDocs = await Place.find({ _id: { $in: places } });
      validPlaces = placeDocs.map(place => place._id);

      if (validPlaces.length !== places.length) {
        console.warn(`Some place IDs were invalid. Expected: ${places.length}, Found: ${validPlaces.length}`);
      }
    }

    const doc = await Video.create({
      title,
      description,
      categories,
      places: validPlaces, // Store valid place references
      location: location || (validPlaces.length > 0 ?
        validPlaces.map(p => p.name).join(', ') : ''), // Generate location string
      publicId,
      videoUrl,
      duration: finalDuration,
      thumbnailUrl: cloudinary.url(publicId, {
        resource_type: "video",
        format: "jpg",
        transformation: [{ width: 640, height: 360, crop: "fill" }],
      }),
      uploadedBy: req.user?._id,
    });

    await User.findByIdAndUpdate(
      req.user.id,
      { $inc: { videosCount: 1 } },
    );
    // Populate the places and uploadedBy fields
    await doc.populate([
      { path: "uploadedBy", select: "username avatarUrl" },
      { path: "places", select: "name type address coordinates" }
    ]);

    res.status(201).json(doc);
  } catch (e) {
    next(e);
  }
};
// In video.controller.js - update to remove tags filtering
exports.list = async (req, res, next) => {
  try {
    const { q, category, page = 1, limit = 12 } = req.query;

    const filter = {};

    if (q) {
      const searchRegex = new RegExp(q, "i");

      // Special handling for hashtag searches
      if (q.startsWith('#')) {
        // Exact hashtag search (without the #)
        const hashtag = q.slice(1);
        filter.searchKeywords = new RegExp(`^${hashtag}$`, "i");
      } else {
        // Regular search across important fields
        filter.$or = [
          { title: searchRegex },
          { categories: searchRegex },
          { searchKeywords: { $in: [searchRegex] } },
        ];

        // Add location search for short, location-like queries
        if (q.length > 2 && q.split(' ').length <= 2) {
          filter.$or.push({ location: searchRegex });
        }
      }
    }

    // Filter by specific category
    if (category && category !== "All") {
      filter.categories = category;
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [items, total] = await Promise.all([
      Video.find(filter)
        .populate("uploadedBy", "username avatarUrl displayName subscribersCount")
        .populate("places", "name type")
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

exports.getOne = async (req, res, next) => {
  try {
    const video = await Video.findById(req.params.id)
      .populate("uploadedBy", "username avatarUrl displayName subscribersCount")
      .populate("places", "name type");

    if (!video) return res.status(404).json({ message: "Video not found" });

    // Record view with YouTube-like rules (don't await)
    //this.recordViewAsync(req.params.id, req.user?.id, req);

    // Check user engagement
    let likedByUser = false;
    let subscribedByUser = false;

    if (req.user) {
      const [like, subscription] = await Promise.all([
        Like.findOne({ user: req.user.id, video: video._id }),
        Subscription.findOne({
          subscriber: req.user.id,
          channel: video.uploadedBy._id
        })
      ]);

      likedByUser = !!like;
      subscribedByUser = !!subscription;
    }

    res.json({
      ...video.toObject(),
      likedByUser,
      subscribedByUser
    });
  } catch (e) {
    next(e);
  }
};

//NOT NEEDED: this will be handled in videoView.controller.js
//and frontend calls that directly.
exports.recordViewAsync = async (videoId, userId, req) => {
  try {
    const ipAddress = getClientIP(req);
    const userAgent = req.headers['user-agent'];
    const sessionId = ViewValidationService.generateSessionId(req);
    const country = ViewValidationService.extractCountry(req);
    const deviceType = ViewValidationService.detectDeviceType(userAgent);

    // Check view eligibility
    const validation = await ViewValidationService.isViewEligible(
      videoId, userId, ipAddress, sessionId, userAgent
    );

    if (!validation.eligible) {
      console.log(`⏭️ Async view rejected: ${validation.reason}`);
      return;
    }

    // Create view record
    const viewRecord = await VideoView.create({
      user: userId,
      video: videoId,
      ipAddress: ipAddress,
      userAgent: userAgent,
      sessionId: sessionId,
      country: country,
      deviceType: deviceType,
      isValidView: true
    });

    // Increment view count
    await Video.findByIdAndUpdate(videoId, {
      $inc: { viewsCount: 1 }
    });

    console.log("✅ Async view counted for video:", videoId);

  } catch (err) {
    console.error("Async view recording error:", err);
  }
};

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


