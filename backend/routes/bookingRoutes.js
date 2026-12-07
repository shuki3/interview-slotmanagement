const express = require("express");
const router = express.Router();

const {
  bookSlot,
  getMyBookings,
  getRecruiterBookings,
  cancelBooking
} = require("../controllers/bookingController");

const {
  protect,
  authorizeRoles
} = require("../middleware/authMiddleware");

// Candidate books an interview slot
router.post(
  "/",
  protect,
  authorizeRoles("CANDIDATE"),
  bookSlot
);

// Candidate views their bookings
router.get(
  "/my-bookings",
  protect,
  authorizeRoles("CANDIDATE"),
  getMyBookings
);

// Recruiter views bookings for their slots
router.get(
  "/recruiter",
  protect,
  authorizeRoles("RECRUITER"),
  getRecruiterBookings
);

// Candidate cancels their own booking
router.patch(
  "/:bookingId/cancel",
  protect,
  authorizeRoles("CANDIDATE"),
  cancelBooking
);

module.exports = router;