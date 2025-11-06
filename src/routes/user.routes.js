// routes/user.routes.js
const express = require("express");
const auth = require("../middlewares/auth");
const { 
  getCurrentUserProfile, 
  getUserProfileById, 
  updateCurrentUserProfile,
  getMyTrail,
  getUserTrail,
  uploadAvatar,
  uploadBanner,
  removeAvatar,
  removeBanner,
  getMyUploadedVideos,        // Add this
  getUserUploadedVideos,
  getSocialLinks,
  updateSocialLinks,
  addCustomLink,
  removeCustomLink,
  searchUsersAutoComplete      // Add this
} = require("../controllers/user.controller");

const { uploadImages, uploadSingle, handleUploadError } = require("../middlewares/uploadMiddleware");

const router = express.Router();

// Public routes (no auth required)

// Protected routes (auth required)
router.use(auth);

// Profile routes
router.get("/profile", getCurrentUserProfile);
router.get("/my-trail", getMyTrail);
router.get("/:id/profile", getUserProfileById);
router.get("/trail/:identifier", getUserTrail);
//TODO: Make the public route functionality properly across whole backend to ensure the proper and secure guest/No auth borwsing!!!!
router.get("/:id/uploaded-videos", getUserUploadedVideos); // Public: get any user's videos - Now private


// Video routes
router.get("/uploaded-videos/my-videos", getMyUploadedVideos); // Current user's videos

//Search Users Auto Complete
router.get("/search/autocomplete", searchUsersAutoComplete);
// Update profile with image upload support
router.put("/profile", uploadImages, handleUploadError, updateCurrentUserProfile);

// Dedicated image upload routes
router.post("/upload-avatar", uploadSingle('avatar'), handleUploadError, uploadAvatar);
router.post("/upload-banner", uploadSingle('banner'), handleUploadError, uploadBanner);
router.delete("/avatar", removeAvatar);
router.delete("/banner", removeBanner);

// Social links routes
router.get("/social-links", getSocialLinks);
router.put("/social-links", updateSocialLinks);
router.post("/custom-link", addCustomLink);
router.delete("/custom-link/:index", removeCustomLink);

module.exports = router;