const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const userSchema = new mongoose.Schema(
  {
    username: { 
      type: String, 
      required: true, 
      unique: true,
      minlength: [3, "Username must be at least 3 characters long"],
      maxlength: [20, "Username cannot exceed 20 characters"],
      match: [/^[a-zA-Z0-9]([a-zA-Z0-9_-]{1,18}[a-zA-Z0-9])?$/, "Username can only contain letters, numbers, underscores and hyphens, and must start and end with alphanumeric characters"]
    },
    displayName: {
      type: String, 
      required: true,
      minlength: [2, "Display name must be at least 2 characters long"],
      maxlength: [30, "Display name cannot exceed 30 characters"],
      match: [/^[a-zA-Z0-9]([a-zA-Z0-9 _-]{0,28}[a-zA-Z0-9])?$/, "Display name can only contain letters, numbers, spaces, underscores and hyphens, and must start and end with alphanumeric characters"]
    },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    avatarUrl: { type: String },
    avatarPublicId: { type: String },
    bannerUrl: { type: String },
    bannerPublicId: { type: String },
    channelDescription: { type: String, default: "",  maxlength: [800, "Channel description cannot exceed 800 characters"] },
    website: { type: String, default: "" },
    socialLinks: {
      youtube: { type: String, default: "" },
      twitter: { type: String, default: "" },
      instagram: { type: String, default: "" },
      facebook: { type: String, default: "" },
      tiktok: { type: String, default: "" },
      twitch: { type: String, default: "" },
      discord: { type: String, default: "" },
      customLinks: [{
        title: { type: String, required: true },
        url: { type: String, required: true }
      }]
    },
    role: { type: String, enum: ["user", "admin"], default: "user" },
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