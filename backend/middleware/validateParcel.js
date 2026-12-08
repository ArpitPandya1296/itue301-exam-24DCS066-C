const mongoose = require("mongoose");

function validateParcel(req, res, next) {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body;
  const errors = [];

  if (!originHubId || !mongoose.Types.ObjectId.isValid(originHubId)) {
    errors.push("A valid originHubId is required");
  }

  if (typeof destinationCity !== "string" || destinationCity.trim().length === 0) {
    errors.push("Destination city must be a non-empty string");
  }

  if (typeof weightKg !== "number" || !Number.isFinite(weightKg)) {
    errors.push("Weight must be a valid finite number");
  } else if (weightKg < 0.1 || weightKg > 30) {
    errors.push("Weight must be between 0.1 and 30 kg");
  }

  if (serviceType !== "standard" && serviceType !== "express") {
    errors.push("Service type must be either standard or express");
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors
    });
  }

  return next();
}

module.exports = validateParcel;
