const app = require("../server");
const connectDB = require("../config/db");

let connectionPromise;

module.exports = async function handler(req, res) {
  if (!connectionPromise) {
    connectionPromise = connectDB().catch((error) => {
      connectionPromise = null;
      throw error;
    });
  }

  await connectionPromise;
  return app(req, res);
};
