const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const InterviewSlot = require("../models/InterviewSlot");

// 1. Candidate books an interview slot
const bookSlot = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { slotId } = req.body;

    if (!slotId || !mongoose.Types.ObjectId.isValid(slotId)) {
      return res.status(400).json({
        message: "A valid interview slot ID is required"
      });
    }

    let booking;

    await session.withTransaction(async () => {
      // Check whether candidate already has an active booking
      const existingBooking = await Booking.findOne({
        candidate: req.user.id,
        status: "ACTIVE"
      }).session(session);

      if (existingBooking) {
        const error = new Error("You already have an active interview booking");
        error.statusCode = 409;
        throw error;
      }

      // Atomically reserve the slot if it is still available
      const slot = await InterviewSlot.findOneAndUpdate(
        {
          _id: slotId,
          status: "AVAILABLE"
        },
        {
          $set: { status: "BOOKED" }
        },
        {
          new: true,
          session
        }
      );

      if (!slot) {
        const error = new Error("This interview slot is unavailable");
        error.statusCode = 409;
        throw error;
      }

      // Create booking record
      const createdBookings = await Booking.create(
        [
          {
            candidate: req.user.id,
            interviewSlot: slot._id,
            status: "ACTIVE"
          }
        ],
        { session }
      );

      booking = createdBookings[0];
    });

    const populatedBooking = await Booking.findById(booking._id)
      .populate("candidate", "name email")
      .populate("interviewSlot");

    res.status(201).json({
      message: "Interview slot booked successfully",
      booking: populatedBooking
    });
  } catch (error) {
    console.error("Book slot error:", error.message);

    if (error.statusCode) {
      return res.status(error.statusCode).json({
        message: error.message
      });
    }

    // Database-level protection against duplicate active bookings
    if (error.code === 11000) {
      return res.status(409).json({
        message: "You already have an active interview booking"
      });
    }

    res.status(500).json({
      message: "Failed to book interview slot"
    });
  } finally {
    await session.endSession();
  }
};

// 2. Candidate views their own bookings
const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      candidate: req.user.id
    })
      .populate("interviewSlot")
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: bookings.length,
      bookings
    });
  } catch (error) {
    console.error("Get candidate bookings error:", error.message);

    res.status(500).json({
      message: "Failed to fetch bookings"
    });
  }
};

// 3. Recruiter views bookings for slots they created
const getRecruiterBookings = async (req, res) => {
  try {
    const recruiterSlots = await InterviewSlot.find({
      createdBy: req.user.id
    }).select("_id");

    const slotIds = recruiterSlots.map((slot) => slot._id);

    const bookings = await Booking.find({
      interviewSlot: { $in: slotIds }
    })
      .populate("candidate", "name email")
      .populate("interviewSlot")
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: bookings.length,
      bookings
    });
  } catch (error) {
    console.error("Get recruiter bookings error:", error.message);

    res.status(500).json({
      message: "Failed to fetch recruiter bookings"
    });
  }
};

// 4. Candidate cancels their active booking
const cancelBooking = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { bookingId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(bookingId)) {
      return res.status(400).json({
        message: "Invalid booking ID"
      });
    }

    let cancelledBooking;

    await session.withTransaction(async () => {
      // Find and cancel only this candidate's active booking
      cancelledBooking = await Booking.findOneAndUpdate(
        {
          _id: bookingId,
          candidate: req.user.id,
          status: "ACTIVE"
        },
        {
          $set: { status: "CANCELLED" }
        },
        {
          new: true,
          session
        }
      );

      if (!cancelledBooking) {
        const error = new Error(
          "Active booking not found or you are not authorized to cancel it"
        );
        error.statusCode = 404;
        throw error;
      }

      // Release the interview slot
      const releasedSlot = await InterviewSlot.findOneAndUpdate(
        {
          _id: cancelledBooking.interviewSlot,
          status: "BOOKED"
        },
        {
          $set: { status: "AVAILABLE" }
        },
        {
          new: true,
          session
        }
      );

      if (!releasedSlot) {
        throw new Error("Could not release the interview slot");
      }
    });

    res.status(200).json({
      message: "Booking cancelled and interview slot released successfully",
      booking: cancelledBooking
    });
  } catch (error) {
    console.error("Cancel booking error:", error.message);

    res.status(error.statusCode || 500).json({
      message: error.statusCode
        ? error.message
        : "Failed to cancel booking"
    });
  } finally {
    await session.endSession();
  }
};

module.exports = {
  bookSlot,
  getMyBookings,
  getRecruiterBookings,
  cancelBooking
};