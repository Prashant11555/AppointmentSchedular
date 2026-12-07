const Appointment = require("../models/Appointment");
const Service = require("../models/Service");

const activeStatuses = ["Pending", "Approved", "Completed"];

function isValidDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const parsedDate = new Date(`${date}T00:00:00.000Z`);
  return (
    !Number.isNaN(parsedDate.getTime()) &&
    parsedDate.toISOString().slice(0, 10) === date
  );
}

function localDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function timeToMinutes(time) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function isPastDateOrTime(date, time) {
  const today = localDateString();

  if (date < today) {
    return true;
  }

  if (date > today) {
    return false;
  }

  const now = new Date();
  return timeToMinutes(time) <= now.getHours() * 60 + now.getMinutes();
}

function serviceAllowsDate(service, date) {
  const weekday = new Date(`${date}T00:00:00`).getDay();
  return service.availableDays.includes(weekday);
}

function serviceAllowsTime(service, time) {
  const start = timeToMinutes(time);
  const serviceEnd = start + service.duration;
  return (
    start % 30 === 0 &&
    start >= timeToMinutes(service.startTime) &&
    serviceEnd <= timeToMinutes(service.endTime)
  );
}

function slotsOverlap(startA, durationA, startB, durationB) {
  return startA < startB + durationB && startB < startA + durationA;
}

function getOccupiedSlots(start, duration) {
  const slots = [];
  const slotCount = Math.ceil(duration / 30);

  for (let index = 0; index < slotCount; index += 1) {
    const slotStart = start + index * 30;
    slots.push(
      `${String(Math.floor(slotStart / 60)).padStart(2, "0")}:${String(
        slotStart % 60
      ).padStart(2, "0")}`
    );
  }

  return slots;
}

async function getAvailability(req, res) {
  const { serviceId, date } = req.query;

  if (!serviceId || !date || !isValidDate(date)) {
    return res.status(400).json({ message: "Choose a service and a valid date." });
  }

  if (date < localDateString()) {
    return res.json({ times: [], slots: [] });
  }

  const service = await Service.findOne({ _id: serviceId, isActive: true });

  if (!service) {
    return res.status(404).json({ message: "Service not found." });
  }

  if (!serviceAllowsDate(service, date)) {
    return res.json({ times: [], slots: [] });
  }

  const existingAppointments = await Appointment.find({
    date,
    status: { $in: activeStatuses },
  }).populate("service", "duration");

  const startOfDay = timeToMinutes(service.startTime);
  const lastStart = timeToMinutes(service.endTime) - service.duration;
  const bookedTimes = [];
  const slots = [];

  for (let time = startOfDay; time <= lastStart; time += 30) {
    const timeLabel = `${String(Math.floor(time / 60)).padStart(2, "0")}:${String(
      time % 60
    ).padStart(2, "0")}`;

    if (isPastDateOrTime(date, timeLabel)) {
      continue;
    }

    const conflicts = existingAppointments.some((appointment) => {
      if (!appointment.service) {
        return appointment.time === timeLabel;
      }

      return slotsOverlap(
        time,
        service.duration,
        timeToMinutes(appointment.time),
        appointment.service.duration
      );
    });

    slots.push({ time: timeLabel, available: !conflicts });

    if (!conflicts) {
      bookedTimes.push(timeLabel);
    }
  }

  res.json({ times: bookedTimes, slots });
}

async function createAppointment(req, res) {
  const { serviceId, date, time, note = "" } = req.body;

  if (
    typeof serviceId !== "string" ||
    typeof date !== "string" ||
    typeof time !== "string" ||
    !isValidDate(date) ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)
  ) {
    return res.status(400).json({ message: "Choose a valid date and time." });
  }

  if (typeof note !== "string" || note.length > 500) {
    return res.status(400).json({ message: "The note must be 500 characters or fewer." });
  }

  if (isPastDateOrTime(date, time)) {
    return res.status(400).json({ message: "Appointments cannot be booked in the past." });
  }

  const service = await Service.findOne({ _id: serviceId, isActive: true });

  if (!service) {
    return res.status(404).json({ message: "Service not found." });
  }

  if (!serviceAllowsDate(service, date) || !serviceAllowsTime(service, time)) {
    return res.status(400).json({ message: "This service is not available at that time." });
  }

  const existingAppointments = await Appointment.find({
    date,
    status: { $in: activeStatuses },
  }).populate("service", "duration");
  const requestedStart = timeToMinutes(time);
  const hasConflict = existingAppointments.some((appointment) => {
    if (!appointment.service) {
      return appointment.time === time;
    }

    return slotsOverlap(
      requestedStart,
      service.duration,
      timeToMinutes(appointment.time),
      appointment.service.duration
    );
  });

  if (hasConflict) {
    return res.status(409).json({ message: "That time slot has already been booked." });
  }

  const appointment = await Appointment.create({
    customer: req.user._id,
    service: service._id,
    date,
    time,
    note: note.trim(),
    occupiedSlots: getOccupiedSlots(requestedStart, service.duration),
  });

  const populatedAppointment = await Appointment.findById(appointment._id)
    .populate("customer", "name email")
    .populate("service", "name price duration");

  res.status(201).json({
    message: "Appointment booked successfully.",
    appointment: populatedAppointment,
  });
}

async function getMyAppointments(req, res) {
  const appointments = await Appointment.find({ customer: req.user._id })
    .populate("service", "name price duration")
    .sort({ date: -1, time: -1 });

  res.json({ appointments });
}

async function getAllAppointments(req, res) {
  const filter = {};

  if (req.query.date) {
    if (!isValidDate(req.query.date)) {
      return res.status(400).json({ message: "Date must use the YYYY-MM-DD format." });
    }
    filter.date = req.query.date;
  }

  const appointments = await Appointment.find(filter)
    .populate("customer", "name email")
    .populate("service", "name price duration")
    .sort({ date: 1, time: 1 });

  res.json({ appointments });
}

async function updateAppointmentStatus(req, res) {
  const { status } = req.body;
  const allowedStatuses = ["Approved", "Rejected", "Cancelled", "Completed"];

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ message: "Choose a valid appointment status." });
  }

  const appointment = await Appointment.findById(req.params.id);

  if (!appointment) {
    return res.status(404).json({ message: "Appointment not found." });
  }

  const allowedTransitions = {
    Pending: ["Approved", "Rejected", "Cancelled"],
    Approved: ["Cancelled", "Completed"],
  };

  if (!allowedTransitions[appointment.status]?.includes(status)) {
    return res.status(400).json({
      message: `A ${appointment.status.toLowerCase()} appointment cannot be changed to ${status.toLowerCase()}.`,
    });
  }

  appointment.status = status;
  if (status === "Rejected" || status === "Cancelled") {
    appointment.set("occupiedSlots", undefined);
  }
  await appointment.save();

  res.json({
    message: `Appointment ${status.toLowerCase()}.`,
    appointment,
  });
}

async function cancelMyAppointment(req, res) {
  const appointment = await Appointment.findOne({
    _id: req.params.id,
    customer: req.user._id,
  });

  if (!appointment) {
    return res.status(404).json({ message: "Appointment not found." });
  }

  if (appointment.status !== "Pending") {
    return res.status(400).json({ message: "Only pending appointments can be cancelled." });
  }

  appointment.status = "Cancelled";
  appointment.set("occupiedSlots", undefined);
  await appointment.save();
  res.json({ message: "Appointment cancelled.", appointment });
}

async function getAppointmentStats(req, res) {
  const counts = await Appointment.aggregate([
    {
      $group: {
        _id: "$status",
        count: { $sum: 1 },
      },
    },
  ]);
  const stats = {
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    cancelled: 0,
    completed: 0,
  };

  for (const item of counts) {
    stats.total += item.count;
    stats[item._id.toLowerCase()] = item.count;
  }

  res.json({ stats });
}

module.exports = {
  getAvailability,
  createAppointment,
  getMyAppointments,
  getAllAppointments,
  updateAppointmentStatus,
  cancelMyAppointment,
  getAppointmentStats,
};
