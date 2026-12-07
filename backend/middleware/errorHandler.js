function notFound(req, res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

function errorHandler(error, req, res, next) {
  let statusCode = error.statusCode || 500;
  let message = error.message || "An unexpected error occurred.";

  if (error.name === "ValidationError") {
    statusCode = 400;
  } else if (error.name === "CastError") {
    statusCode = 400;
    message = "A provided ID or value is invalid.";
  } else if (error.code === 11000) {
    statusCode = 409;
    message = error.keyPattern?.occupiedSlots
      ? "That time slot has already been booked."
      : "An account with this email already exists.";
  }

  if (statusCode >= 500) {
    console.error(error);
  }

  res.status(statusCode).json({ message });
}

module.exports = { notFound, errorHandler };
