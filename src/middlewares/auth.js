const jwt = require("jsonwebtoken");
const User = require("../models/User");
module.exports = async (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  console.log(token);
  if (!token) return res.status(401).json({ message: "No token" });

  try {
    console.log("In Auth Middleware")
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log(decoded);
    req.userId = decoded.id;
    req.user = await User.findById(decoded.id).select("_id username email avatarUrl");
    if (!req.user) return res.status(401).json({ message: "User not found" });

    next();
  } catch(e) {
    console.log(e);
    res.status(401).json({ message: "Invalid or expired token" });
  }
};
