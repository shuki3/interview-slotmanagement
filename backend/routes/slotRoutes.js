const express = require("express");
const router = express.Router();

const {
  createSlot,
  getAvailableSlots,
  getRecruiterSlots,
  cancelSlot
} = require("../controllers/slotController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

router.post("/", protect, authorizeRoles("RECRUITER"), createSlot);

router.get(
  "/available",
  protect,
  authorizeRoles("CANDIDATE"),
  getAvailableSlots
);

router.get(
  "/my-slots",
  protect,
  authorizeRoles("RECRUITER"),
  getRecruiterSlots
);

router.patch(
  "/:slotId/cancel",
  protect,
  authorizeRoles("RECRUITER"),
  cancelSlot
);

module.exports = router;