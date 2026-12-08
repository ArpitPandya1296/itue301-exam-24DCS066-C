const crypto = require("crypto");
const Parcel = require("../models/Parcel");
const Hub = require("../models/Hub");
const Customer = require("../models/Customer");
const calculateCharge = require("../utils/calculateCharge");
const parcelEvents = require("../events/parcelEvents");

const FLOW = ["booked", "in-transit", "out-for-delivery", "delivered"];

function generateTrackingId() {
  const timestamp = Date.now().toString(36).toUpperCase();
  const randomPart = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `SP-${timestamp}-${randomPart}`;
}

async function bookParcel(req, res, next) {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    const hub = await Hub.findById(originHubId);
    if (!hub) {
      return res.status(400).json({
        success: false,
        message: "Selected origin hub does not exist"
      });
    }

    if (!hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: "Selected origin hub is currently not operational"
      });
    }

    const customer = await Customer.findById(req.user.id);
    if (!customer) {
      return res.status(401).json({
        success: false,
        message: "Authenticated customer account not found"
      });
    }

    const charge = calculateCharge(weightKg, serviceType);

    let savedParcel = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        savedParcel = await Parcel.create({
          trackingId: generateTrackingId(),
          customerId: req.user.id,
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg,
          serviceType,
          charge,
          status: "booked"
        });
        break;
      } catch (err) {
        if (err.code === 11000 && err.keyPattern && err.keyPattern.trackingId && attempt < 2) {
          continue;
        }
        throw err;
      }
    }

    // Emit notification event asynchronously without blocking the 201 response
    parcelEvents.emit("parcel-booked", {
      trackingId: savedParcel.trackingId,
      destinationCity: savedParcel.destinationCity,
      email: customer.email
    });

    return res.status(201).json({
      success: true,
      message: "Parcel booked successfully",
      parcel: savedParcel
    });
  } catch (error) {
    return next(error);
  }
}

async function getMyParcels(req, res, next) {
  try {
    const parcels = await Parcel.find({
      customerId: req.user.id
    })
      .sort({ createdAt: -1 })
      .populate("originHubId", "name city");

    return res.status(200).json({
      success: true,
      parcels
    });
  } catch (error) {
    return next(error);
  }
}

async function cancelParcel(req, res, next) {
  try {
    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: "Parcel not found"
      });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Forbidden. You can only cancel your own parcels"
      });
    }

    if (parcel.status !== "booked") {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel parcel with status '${parcel.status}'`
      });
    }

    // Conditional atomic update checks owner and current status to prevent concurrent overwrites
    const updatedParcel = await Parcel.findOneAndUpdate(
      { _id: req.params.id, customerId: req.user.id, status: "booked" },
      { $set: { status: "cancelled" } },
      { new: true }
    ).populate("originHubId", "name city");

    if (!updatedParcel) {
      return res.status(400).json({
        success: false,
        message: "Parcel could not be cancelled because its status changed"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Parcel cancelled successfully",
      parcel: updatedParcel
    });
  } catch (error) {
    return next(error);
  }
}

async function updateParcelStatus(req, res, next) {
  try {
    const { status: nextStatus } = req.body;

    if (!nextStatus || !FLOW.includes(nextStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid target status. Allowed statuses: booked, in-transit, out-for-delivery, delivered"
      });
    }

    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: "Parcel not found"
      });
    }

    const currentIndex = FLOW.indexOf(parcel.status);
    const newIndex = FLOW.indexOf(nextStatus);

    if (currentIndex === -1 || newIndex === -1 || newIndex !== currentIndex + 1) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from '${parcel.status}' to '${nextStatus}'`
      });
    }

    // Conditional atomic update includes observed status to prevent simultaneous agent overwrites
    const updatedParcel = await Parcel.findOneAndUpdate(
      { _id: req.params.id, status: parcel.status },
      { $set: { status: nextStatus } },
      { new: true }
    ).populate("originHubId", "name city");

    if (!updatedParcel) {
      return res.status(400).json({
        success: false,
        message: "Parcel status changed concurrently. Please retry."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Parcel status updated successfully",
      parcel: updatedParcel
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  bookParcel,
  getMyParcels,
  cancelParcel,
  updateParcelStatus
};
