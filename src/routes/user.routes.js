// routes/user.routes.js
const express = require("express");
const auth = require("../middlewares/auth");
const { 
  getCurrentUserProfile, 
  getUserProfileById, 
  updateCurrentUserProfile,
  getMyTrail,
  getUserTrail  // Add this
} = require("../controllers/user.controller");

const router = express.Router();

// Public routes (no auth required) - FIXED: removed auth middleware
router.get("/trail/:identifier", getUserTrail); // Anyone can view any user's trail

// Protected routes (auth required)
router.use(auth);
router.get("/profile", getCurrentUserProfile);
router.get("/my-trail", getMyTrail);
router.get("/:id/profile", getUserProfileById);
router.put("/profile", updateCurrentUserProfile);

module.exports = router;