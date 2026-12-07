const express = require("express");
const appointmentController = require("../controllers/appointmentController");
const asyncHandler = require("../middleware/asyncHandler");
const { protect, requireAdmin } = require("../middleware/auth");

const router = express.Router();

router.get("/availability", asyncHandler(appointmentController.getAvailability));
router.get("/stats", protect, requireAdmin, asyncHandler(appointmentController.getAppointmentStats));
router.get("/mine", protect, asyncHandler(appointmentController.getMyAppointments));
router.get("/", protect, requireAdmin, asyncHandler(appointmentController.getAllAppointments));
router.post("/", protect, asyncHandler(appointmentController.createAppointment));
router.patch("/:id/cancel", protect, asyncHandler(appointmentController.cancelMyAppointment));
router.patch("/:id/status", protect, requireAdmin, asyncHandler(appointmentController.updateAppointmentStatus));

module.exports = router;
