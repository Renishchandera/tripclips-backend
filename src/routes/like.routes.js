const express = require("express");
const {
  likeVideo,
  unlikeVideo,
  getVideoLikes,
  getUserLikedVideos,
} = require("../controllers/like.controller");
const auth = require("../middlewares/auth");

const router = express.Router();

// Video likes
router.post("/videos/:id/like", auth, likeVideo);
router.delete("/videos/:id/unlike", auth, unlikeVideo);
router.get("/videos/:id/likes", getVideoLikes);

// User’s liked videos
router.get("/users/:id/likes", getUserLikedVideos);

module.exports = router;
