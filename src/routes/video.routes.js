const express = require("express");
const cloudinary = require("../config/cloudinary");
const { createFromCloudinary, list, getOne, remove } = require("../controllers/video.controller");
const { recordView } = require("../controllers/videoView.controller");
const router = express.Router();

// Client requests a signature for direct Cloudinary upload
router.get("/cloudinary-signature", (req, res) => {
  const timestamp = Math.round(Date.now() / 1000);

  const paramsToSign = {
    timestamp,
    folder: "travel_videos",
  };

  const signature = cloudinary.utils.api_sign_request(
    paramsToSign,
    process.env.CLOUDINARY_API_SECRET
  );

  res.json({
    timestamp,
    signature,
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
  });
});

// Save metadata after successful Cloudinary upload
router.post("/", createFromCloudinary);

// List videos (with optional search)
router.get("/", list);

// Get one by ID
router.get("/:id", getOne);

// Delete by ID (DB + Cloudinary cleanup)
router.delete("/:id", remove);



router.post("/:id/view", recordView);
module.exports = router;
