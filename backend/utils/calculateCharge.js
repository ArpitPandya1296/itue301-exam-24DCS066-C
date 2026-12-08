function calculateCharge(weightKg, serviceType) {
  let charge = 50 + 20 * weightKg;

  if (serviceType === "express") {
    charge = charge * 1.5;
  }

  return Math.round(charge);
}

module.exports = calculateCharge;
