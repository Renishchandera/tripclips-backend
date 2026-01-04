// const jwt = require("jsonwebtoken");
// const User = require("../models/User");
// module.exports = async (req, res, next) => {
//   const token = req.headers.authorization?.split(" ")[1];
//   console.log(token);
//   if (!token) return res.status(401).json({ message: "No token" });
  
//   try {
//     console.log("In Auth Middleware")
//     const decoded = jwt.verify(token, process.env.JWT_SECRET);
//     console.log(decoded);
//     req.userId = decoded.id;
//     req.user = await User.findById(decoded.id).select("_id username email avatarUrl");
//     if (!req.user) return res.status(401).json({ message: "User not found" });

//     next();
//   } catch(e) {
//     console.log(e);
//     res.status(401).json({ message: "Invalid or expired token" });
//   }
// };


// middleware/auth.js
const jwt = require("jsonwebtoken");
const User = require("../models/User");

module.exports = async (req, res, next) => {
  // const token = req.headers.authorization?.split(" ")[1];
  //read token from cookie instead of authorization header
  const token = req.cookies.token;
  if (!token) {
    return res.status(401).json({ message: "Authentication Required" });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Get fresh user data including role
    const user = await User.findById(decoded.id).select("_id username email avatarUrl role");
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    req.user = user; // Store full user object with role
    req.userId = user._id;
    
    next();
  } catch(error) {
    console.log("JWT Error:", error);
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: "Token expired" });
    }
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: "Invalid token" });
    }
    res.status(401).json({ message: "Authentication failed" });
  }
};