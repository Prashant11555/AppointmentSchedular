require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Service = require("../models/Service");

const starterServices = [
  {
    name: "Haircut",
    description: "Trim and style by a senior stylist.",
    price: 500,
    duration: 30,
  },
  {
    name: "Consultation",
    description: "One-to-one session to plan your visit.",
    price: 800,
    duration: 45,
  },
  {
    name: "Massage",
    description: "Full-body relaxation massage.",
    price: 1500,
    duration: 60,
  },
  {
    name: "Beard Trim",
    description: "A clean, precise beard trim and shape.",
    price: 300,
    duration: 30,
  },
  {
    name: "Hair Coloring",
    description: "Professional hair color tailored to your style.",
    price: 2500,
    duration: 120,
  },
  {
    name: "Facial",
    description: "A refreshing facial treatment for healthy-looking skin.",
    price: 1200,
    duration: 60,
  },
  {
    name: "Manicure",
    description: "Nail shaping and hand care with a polished finish.",
    price: 700,
    duration: 45,
  },
  {
    name: "Pedicure",
    description: "Relaxing foot care with nail shaping and a clean finish.",
    price: 900,
    duration: 60,
  },
];

async function seedServices() {
  await connectDB();

  let addedCount = 0;
  for (const serviceData of starterServices) {
    const existingService = await Service.findOne({ name: serviceData.name });
    if (!existingService) {
      await Service.create(serviceData);
      addedCount += 1;
    }
  }

  console.log(
    addedCount
      ? `Added ${addedCount} starter service${addedCount === 1 ? "" : "s"}.`
      : "Starter services already exist; no changes made."
  );
}

seedServices()
  .catch((error) => {
    console.error(`Unable to seed starter services: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
