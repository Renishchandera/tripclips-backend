// const router = require("express").Router();
// const cloudinary = require("../config/cloudinary");

// // Client will call this to get a time-bound signature
// router.get("/cloudinary-signature", (req, res) => {
//   const timestamp = Math.round((new Date).getTime() / 1000);
//   const paramsToSign = {
//     timestamp,
//     folder: "travel_videos",
//     resource_type: "video"
//   };
//   const signature = cloudinary.utils.api_sign_request(paramsToSign, process.env.CLOUDINARY_API_SECRET);
//   res.json({
//     timestamp,
//     signature,
//     cloudName: process.env.CLOUDINARY_CLOUD_NAME,
//     apiKey: process.env.CLOUDINARY_API_KEY
//   });
// });

// module.exports = router;
