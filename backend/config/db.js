const mongoose = require("mongoose");
const User = require("../models/User");
const Service = require("../models/Service");
const Appointment = require("../models/Appointment");

async function connectDB() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error("MONGO_URI is not set. Add it to backend/.env.");
  }

  const connection = await mongoose.connect(mongoUri);
  await Promise.all([User.init(), Service.init(), Appointment.init()]);
  console.log(`MongoDB connected to database: ${connection.connection.name}`);
}

module.exports = connectDB;
