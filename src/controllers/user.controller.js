// controllers/user.controller.js
const User = require("../models/User");
const Subscription = require("../models/Subscription");
const ImageUploadService = require("../services/imageUploadService");

// GET /api/users/profile - get the current authenticated user's profile
exports.getCurrentUserProfile = async (req, res, next) => {
  try {   
    const userId = req.user.id;
    const user = await User.findById(userId).select("-password -__v"); // Keep email for frontend display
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
  } catch (err) {
    next(err);
  }
};

// PUT /api/users/profile - update the current authenticated user's profile
exports.updateCurrentUserProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { username, channelDescription, website, displayName } = req.body;
    
    // Find user first to get current image public_ids
    const currentUser = await User.findById(userId);
    if (!currentUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const updatedData = {};
    if (username) updatedData.username = username;
    if (channelDescription !== undefined) updatedData.channelDescription = channelDescription;
    if (website !== undefined) updatedData.website = website;
    if(displayName !== undefined) updatedData.displayName = displayName;

    // Handle avatar upload if provided
    if (req.files && req.files.avatar) {
      try {
        const avatarResult = await ImageUploadService.uploadAvatar(req.files.avatar[0]);
        updatedData.avatarUrl = avatarResult.url;
        updatedData.avatarPublicId = avatarResult.publicId;
      } catch (error) {
        return res.status(400).json({ message: "Avatar upload failed: " + error.message });
      }
    }

    // Handle banner upload if provided
    if (req.files && req.files.banner) {
      try {
        const bannerResult = await ImageUploadService.uploadBanner(req.files.banner[0]);
        updatedData.bannerUrl = bannerResult.url;
        updatedData.bannerPublicId = bannerResult.publicId;
      } catch (error) {
        return res.status(400).json({ message: "Banner upload failed: " + error.message });
      }
    }

    // Update user
    const user = await User.findByIdAndUpdate(
      userId, 
      updatedData, 
      { new: true }
    ).select("-password -__v");

    // Clean up old images after successful update
    if (updatedData.avatarPublicId || updatedData.bannerPublicId) {
      await ImageUploadService.cleanupOldImages(
        currentUser, 
        updatedData.avatarPublicId, 
        updatedData.bannerPublicId
      );
    }
    
    res.json(user);
  } catch (err) {
    console.error("Update profile error:", err);
    next(err);
  }
};

// POST /api/users/upload-avatar - dedicated avatar upload endpoint
exports.uploadAvatar = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    if (!req.file) {
      return res.status(400).json({ message: "No image file provided" });
    }

    const currentUser = await User.findById(userId);
    if (!currentUser) {
      return res.status(404).json({ message: "User not found" });
    }

    // Upload new avatar
    const avatarResult = await ImageUploadService.uploadAvatar(req.file);
    
    // Update user
    const user = await User.findByIdAndUpdate(
      userId,
      {
        avatarUrl: avatarResult.url,
        avatarPublicId: avatarResult.publicId
      },
      { new: true }
    ).select("-password -__v");

    // Clean up old avatar
    await ImageUploadService.cleanupOldImages(currentUser, avatarResult.publicId, null);

    res.json({
      message: "Avatar uploaded successfully",
      user: user
    });
  } catch (err) {
    console.error("Avatar upload error:", err);
    next(err);
  }
};

// POST /api/users/upload-banner - dedicated banner upload endpoint
exports.uploadBanner = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    if (!req.file) {
      return res.status(400).json({ message: "No image file provided" });
    }

    const currentUser = await User.findById(userId);
    if (!currentUser) {
      return res.status(404).json({ message: "User not found" });
    }

    // Upload new banner
    const bannerResult = await ImageUploadService.uploadBanner(req.file);
    
    // Update user
    const user = await User.findByIdAndUpdate(
      userId,
      {
        bannerUrl: bannerResult.url,
        bannerPublicId: bannerResult.publicId
      },
      { new: true }
    ).select("-password -__v");

    // Clean up old banner
    await ImageUploadService.cleanupOldImages(currentUser, null, bannerResult.publicId);

    res.json({
      message: "Banner uploaded successfully",
      user: user
    });
  } catch (err) {
    console.error("Banner upload error:", err);
    next(err);
  }
};

// DELETE /api/users/avatar - remove avatar
exports.removeAvatar = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    const currentUser = await User.findById(userId);
    if (!currentUser) {
      return res.status(404).json({ message: "User not found" });
    }

    // Delete from Cloudinary
    if (currentUser.avatarPublicId) {
      await ImageUploadService.deleteImage(currentUser.avatarPublicId);
    }

    // Update user
    const user = await User.findByIdAndUpdate(
      userId,
      {
        avatarUrl: null,
        avatarPublicId: null
      },
      { new: true }
    ).select("-password -__v");

    res.json({
      message: "Avatar removed successfully",
      user: user
    });
  } catch (err) {
    console.error("Avatar removal error:", err);
    next(err);
  }
};

// DELETE /api/users/banner - remove banner
exports.removeBanner = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    const currentUser = await User.findById(userId);
    if (!currentUser) {
      return res.status(404).json({ message: "User not found" });
    }

    // Delete from Cloudinary
    if (currentUser.bannerPublicId) {
      await ImageUploadService.deleteImage(currentUser.bannerPublicId);
    }

    // Update user
    const user = await User.findByIdAndUpdate(
      userId,
      {
        bannerUrl: null,
        bannerPublicId: null
      },
      { new: true }
    ).select("-password -__v");

    res.json({
      message: "Banner removed successfully",
      user: user
    });
  } catch (err) {
    console.error("Banner removal error:", err);
    next(err);
  }
};

// ... keep your existing trail functions as they are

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
    let isSubscribed = null;
    console.log("Request.user", req.user);
    //user will be undefined if this is public route, and it is pblic route.
    if (req.user) {
      isSubscribed = await Subscription.findOne({
        subscriber: req.user._id,
        channel: user._id
      });
      
    }else{
      //user is not signed in and send that to frontend.
   
    }
    
    // Get subscribers count
    // const subscribersCount = await Subscription.countDocuments({ creator: user._id });
    
    const trailData = {
      ...user.toObject(),
      isSignedIn: !!req.user,
      isSubscribed: !!isSubscribed,
      //subscribersCount,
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



// controllers/user.controller.js - Add these functions

// GET /api/users/uploaded-videos - get current user's uploaded videos
exports.getMyUploadedVideos = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 12 } = req.query;
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [videos, total] = await Promise.all([
      Video.find({ uploadedBy: userId })
        .populate("uploadedBy", "username avatarUrl")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Video.countDocuments({ uploadedBy: userId })
    ]);
    
    res.json({
      items: videos,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    next(err);
  }
};


const Video = require("../models/Video");
// GET /api/users/:id/uploaded-videos - get any user's uploaded videos
exports.getUserUploadedVideos = async (req, res, next) => {
  try {
    const userId = req.params.id;
    const { page = 1, limit = 12 } = req.query;
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [videos, total] = await Promise.all([
      Video.find({ uploadedBy: userId })
        .populate("uploadedBy", "username avatarUrl")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Video.countDocuments({ uploadedBy: userId })
    ]);
    
    res.json({
      items: videos,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    next(err);
  }
};


//--------LINKS------

// PUT /api/users/social-links - update social links and website
exports.updateSocialLinks = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { website, socialLinks, customLinks } = req.body;
    
    const updateData = {};
    
    if (website !== undefined) updateData.website = website;
    
    if (socialLinks) {
      updateData.socialLinks = {};
      
      // Update individual social platforms
      const socialPlatforms = ['youtube', 'twitter', 'instagram', 'facebook', 'tiktok', 'linkedin', 'github', 'twitch', 'discord'];
      socialPlatforms.forEach(platform => {
        if (socialLinks[platform] !== undefined) {
          updateData.socialLinks[platform] = socialLinks[platform];
        }
      });
    }
    
    if (customLinks !== undefined) {
      // Validate custom links
      if (Array.isArray(customLinks)) {
        const validLinks = customLinks.filter(link => 
          link && 
          typeof link.title === 'string' && 
          link.title.trim() !== '' &&
          typeof link.url === 'string' && 
          link.url.trim() !== ''
        );
        
        // Limit to 5 custom links
        updateData.socialLinks = updateData.socialLinks || {};
        updateData.socialLinks.customLinks = validLinks.slice(0, 5);
      }
    }

    const user = await User.findByIdAndUpdate(
      userId, 
      updateData, 
      { new: true }
    ).select("-password -__v");

    res.json({
      message: "Social links updated successfully",
      user: user
    });
  } catch (err) {
    console.error("Update social links error:", err);
    next(err);
  }
};

// GET /api/users/social-links - get current user's social links
exports.getSocialLinks = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    const user = await User.findById(userId).select("website socialLinks");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    res.json({
      website: user.website,
      socialLinks: user.socialLinks
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/users/custom-link - add a custom link
exports.addCustomLink = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { title, url } = req.body;
    
    if (!title || !url) {
      return res.status(400).json({ message: "Title and URL are required" });
    }
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    // Initialize socialLinks if it doesn't exist
    if (!user.socialLinks) {
      user.socialLinks = { customLinks: [] };
    }
    
    // Initialize customLinks array if it doesn't exist
    if (!user.socialLinks.customLinks) {
      user.socialLinks.customLinks = [];
    }
    
    // Check if maximum limit reached (5 links)
    if (user.socialLinks.customLinks.length >= 5) {
      return res.status(400).json({ message: "Maximum of 5 custom links allowed" });
    }
    
    // Add new link
    user.socialLinks.customLinks.push({ title, url });
    
    await user.save();
    
    res.json({
      message: "Custom link added successfully",
      customLinks: user.socialLinks.customLinks
    });
  } catch (err) {
    console.error("Add custom link error:", err);
    next(err);
  }
};

// DELETE /api/users/custom-link/:index - remove a custom link by index
exports.removeCustomLink = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const linkIndex = parseInt(req.params.index);
    
    if (isNaN(linkIndex) || linkIndex < 0) {
      return res.status(400).json({ message: "Invalid link index" });
    }
    
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    
    if (!user.socialLinks?.customLinks || linkIndex >= user.socialLinks.customLinks.length) {
      return res.status(400).json({ message: "Link not found" });
    }
    
    // Remove the link
    user.socialLinks.customLinks.splice(linkIndex, 1);
    await user.save();
    
    res.json({
      message: "Custom link removed successfully",
      customLinks: user.socialLinks.customLinks
    });
  } catch (err) {
    console.error("Remove custom link error:", err);
    next(err);
  }
};

//GET /api/users/search/autocomplete
exports.searchUsersAutoComplete = async (req, res) => {
  try {
    const { query, limit = 10 } = req.query;
    
    if (!query || query.length < 2) {
      return res.json({ places: [] });
    }

    const users = await User.find({
      $or: [
        { username: { $regex: query, $options: 'i' } },
      ]
    })
    .select('displayName username subscribersCount')
    .limit(parseInt(limit));

    // Format the response for autocomplete

    res.json({ users});
  } catch (error) {
    console.error('Error in user autocomplete:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};