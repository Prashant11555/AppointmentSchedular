const Service = require("../models/Service");

async function getServices(req, res) {
  const services = await Service.find({ isActive: true }).sort({ name: 1 });
  res.json({ services });
}

async function createService(req, res) {
  const fields = readServiceFields(req.body);
  if (fields.endTime <= fields.startTime) {
    return res.status(400).json({ message: "Closing time must be later than opening time." });
  }

  const service = await Service.create(fields);
  res.status(201).json({ service });
}

async function updateService(req, res) {
  const fields = readServiceFields(req.body);

  if (fields.endTime <= fields.startTime) {
    return res.status(400).json({ message: "Closing time must be later than opening time." });
  }

  const service = await Service.findOneAndUpdate(
    { _id: req.params.id, isActive: true },
    fields,
    { new: true, runValidators: true }
  );

  if (!service) {
    return res.status(404).json({ message: "Service not found." });
  }

  res.json({ service });
}

async function deleteService(req, res) {
  const service = await Service.findOneAndUpdate(
    { _id: req.params.id, isActive: true },
    { isActive: false },
    { new: true }
  );

  if (!service) {
    return res.status(404).json({ message: "Service not found." });
  }

  res.json({ message: "Service removed." });
}

function readServiceFields(body) {
  return {
    name: body.name,
    description: body.description || "",
    price: Number(body.price),
    duration: Number(body.duration),
    availableDays: Array.isArray(body.availableDays)
      ? body.availableDays.map(Number)
      : undefined,
    startTime: body.startTime || "09:00",
    endTime: body.endTime || "17:00",
  };
}

module.exports = { getServices, createService, updateService, deleteService };
