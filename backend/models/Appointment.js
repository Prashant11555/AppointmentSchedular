const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },
    date: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    time: {
      type: String,
      required: true,
      match: /^([01]\d|2[0-3]):[0-5]\d$/,
    },
    status: {
      type: String,
      enum: ["Pending", "Approved", "Rejected", "Cancelled", "Completed"],
      default: "Pending",
    },
    note: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
    occupiedSlots: {
      type: [String],
      default: undefined,
      select: false,
    },
  },
  { timestamps: true }
);

appointmentSchema.index(
  { date: 1, occupiedSlots: 1 },
  {
    unique: true,
    partialFilterExpression: { occupiedSlots: { $exists: true } },
  }
);

module.exports = mongoose.model("Appointment", appointmentSchema);
