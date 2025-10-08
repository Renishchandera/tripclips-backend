require("dotenv").config();
const auth = require("./middlewares/auth");
const express = require("express");
const mongoose = require("mongoose");
const morgan = require("morgan");
const helmet = require("helmet");
const cors = require("cors");

const authRoutes = require("./routes/auth.routes");
const videoRoutes = require("./routes/video.routes");
const itineraryRoutes = require("./routes/itinerary.routes");
const commentRoutes = require("./routes/comment.routes");
const likeRoutes = require("./routes/like.routes");
const subscriptionRoutes = require("./routes/subscription.routes");
const adminRoutes = require("./routes/admin.routes");
const placeRoutes = require('./routes/place.routes');
const userRoutes = require("./routes/user.routes");
const saveRoutes = require('./routes/save.routes');



const app = express();

// Middlewares
app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(morgan("dev"));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/videos", auth, videoRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api", likeRoutes);
app.use('/api/admin', adminRoutes);
app.use("/api/subscriptions", subscriptionRoutes);
app.use('/api/itineraries', itineraryRoutes);
app.use('/api/places', placeRoutes);
app.use("/api/users", userRoutes);
app.use('/api/saves', saveRoutes);
// app.use("/api/itineraries", itineraryRoutes);
// app.use("/api/places", placeRoutes);
// app.use("/api/comments", commentRoutes);

// DB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.error(err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
