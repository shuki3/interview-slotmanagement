const InterviewSlot = require("../models/InterviewSlot");

// 1. Recruiter creates an interview slot
const createSlot = async (req, res) => {
  try {
    const { date, startTime, endTime } = req.body;

    if (!date || !startTime || !endTime) {
      return res.status(400).json({
        message: "Date, start time and end time are required"
      });
    }

    // Validate time format (HH:MM)
    const timePattern = /^([01]\d|2[0-3]):([0-5]\d)$/;

    if (!timePattern.test(startTime) || !timePattern.test(endTime)) {
      return res.status(400).json({
        message: "Time must be in HH:MM format"
      });
    }

    if (startTime >= endTime) {
      return res.status(400).json({
        message: "End time must be later than start time"
      });
    }

    // Validate date
    const slotDate = new Date(`${date}T00:00:00.000Z`);

    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      Number.isNaN(slotDate.getTime()) ||
      slotDate.toISOString().slice(0, 10) !== date
    ) {
      return res.status(400).json({
        message: "Invalid date. Use YYYY-MM-DD format"
      });
    }

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    if (slotDate < today) {
      return res.status(400).json({
        message: "Cannot create a slot for a past date"
      });
    }

    // Prevent overlapping slots created by the same recruiter
    const overlappingSlot = await InterviewSlot.findOne({
      createdBy: req.user.id,
      date: slotDate,
      status: { $ne: "CANCELLED" },
      startTime: { $lt: endTime },
      endTime: { $gt: startTime }
    });

    if (overlappingSlot) {
      return res.status(409).json({
        message: "This time overlaps with another slot you created"
      });
    }

    const slot = await InterviewSlot.create({
      date: slotDate,
      startTime,
      endTime,
      createdBy: req.user.id
    });

    res.status(201).json({
      message: "Interview slot created successfully",
      slot
    });
  } catch (error) {
    console.error("Create slot error:", error.message);

    res.status(500).json({
      message: "Failed to create interview slot"
    });
  }
};

// 2. Candidate views available interview slots
const getAvailableSlots = async (req, res) => {
  try {
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const slots = await InterviewSlot.find({
      status: "AVAILABLE",
      date: { $gte: today }
    })
      .populate("createdBy", "name email")
      .sort({ date: 1, startTime: 1 });

    res.status(200).json({
      count: slots.length,
      slots
    });
  } catch (error) {
    console.error("Get available slots error:", error.message);

    res.status(500).json({
      message: "Failed to fetch available slots"
    });
  }
};

// 3. Recruiter views the slots they created
const getRecruiterSlots = async (req, res) => {
  try {
    const slots = await InterviewSlot.find({
      createdBy: req.user.id
    }).sort({ date: 1, startTime: 1 });

    res.status(200).json({
      count: slots.length,
      slots
    });
  } catch (error) {
    console.error("Get recruiter slots error:", error.message);

    res.status(500).json({
      message: "Failed to fetch recruiter slots"
    });
  }
};

const cancelSlot = async (req, res) => {
  try {
    const { slotId } = req.params;

    if (!require("mongoose").Types.ObjectId.isValid(slotId)) {
      return res.status(400).json({ message: "Invalid slot ID" });
    }

    const slot = await InterviewSlot.findOneAndUpdate(
      {
        _id: slotId,
        createdBy: req.user.id,
        status: "AVAILABLE"
      },
      {
        $set: { status: "CANCELLED" }
      },
      { new: true }
    );

    if (!slot) {
      return res.status(404).json({
        message: "Available slot not found or you are not authorized to cancel it"
      });
    }

    res.status(200).json({
      message: "Interview slot cancelled successfully",
      slot
    });
  } catch (error) {
    console.error("Cancel slot error:", error.message);
    res.status(500).json({ message: "Failed to cancel interview slot" });
  }
};

module.exports = {
  createSlot,
  getAvailableSlots,
  getRecruiterSlots,
  cancelSlot
};