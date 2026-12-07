const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    interviewSlot: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "InterviewSlot",
      required: true
    },

    status: {
      type: String,
      enum: ["ACTIVE", "CANCELLED", "COMPLETED"],
      default: "ACTIVE"
    }
  },
  { timestamps: true }
);

bookingSchema.index(
  { candidate: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: "ACTIVE"
    }
  }
);

const Booking = mongoose.model("Booking", bookingSchema);

module.exports = Booking;