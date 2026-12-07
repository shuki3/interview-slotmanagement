
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();
const { protect, authorizeRoles } = require("./middleware/authMiddleware");
const slotRoutes = require("./routes/slotRoutes");
const authRoutes = require("./routes/authRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const app = express();

app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
  res.send("Interview Slot Management API is running!");
});
app.get("/api/auth/me", protect, (req, res) => {
  res.status(200).json({
    message: "Protected route accessed successfully",
    user: req.user
  });
});
app.get(
  "/api/test/candidate",
  protect,
  authorizeRoles("CANDIDATE"),
  (req, res) => {
    res.json({ message: "Candidate access granted" });
  }
);

app.get(
  "/api/test/recruiter",
  protect,
  authorizeRoles("RECRUITER"),
  (req, res) => {
    res.json({ message: "Recruiter access granted" });
  }
);

// Authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/slots", slotRoutes);
app.use("/api/bookings", bookingRoutes);
// Database connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected successfully!");

    app.listen(process.env.PORT || 5000, () => {
      console.log("Server running on port 5000");
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  });
