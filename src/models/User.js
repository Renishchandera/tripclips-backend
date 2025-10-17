const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    avatarUrl: { type: String },
    avatarPublicId: { type: String }, // Cloudinary public_id for avatar
    bannerUrl: { type: String },
    bannerPublicId: { type: String }, // Cloudinary public_id for banner
    channelDescription: { type: String, default: "" },
    website: { type: String, default: "" },
    socialLinks: {
      youtube: { type: String, default: "" },
      twitter: { type: String, default: "" },
      instagram: { type: String, default: "" },
      facebook: { type: String, default: "" },
      tiktok: { type: String, default: "" },
      linkedin: { type: String, default: "" },
      github: { type: String, default: "" },
      twitch: { type: String, default: "" },
      discord: { type: String, default: "" },
      customLinks: [{
        title: { type: String, required: true },
        url: { type: String, required: true }
      }]
    },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    // Cached counts for performance
    subscribersCount: { type: Number, default: 0 },
    videosCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model("User", userSchema);