require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");

async function makeAdmin() {
  const email = process.argv[2];

  if (!email) {
    throw new Error("Provide the registered account email: npm run make-admin -- email");
  }

  await connectDB();
  const user = await User.findOne({ email: email.toLowerCase().trim() });

  if (!user) {
    throw new Error("No registered account was found with that email.");
  }

  user.role = "admin";
  await user.save();
  console.log(`${user.email} now has the admin role.`);
}

makeAdmin()
  .catch((error) => {
    console.error(`Unable to make this user an admin: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
