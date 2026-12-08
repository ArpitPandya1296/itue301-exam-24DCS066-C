const Hub = require("../models/Hub");
const cache = require("../config/cache");

const HUBS_CACHE_KEY = "hubs:all";

async function getHubs(_req, res, next) {
  try {
    const cachedHubs = cache.get(HUBS_CACHE_KEY);

    if (cachedHubs !== undefined) {
      res.setHeader("X-Cache", "HIT");
      return res.status(200).json({
        success: true,
        hubs: cachedHubs
      });
    }

    const hubs = await Hub.find().sort({ name: 1 }).lean();
    cache.set(HUBS_CACHE_KEY, hubs);
    res.setHeader("X-Cache", "MISS");

    return res.status(200).json({
      success: true,
      hubs
    });
  } catch (error) {
    return next(error);
  }
}

async function toggleHubStatus(req, res, next) {
  try {
    const hub = await Hub.findById(req.params.id);

    if (!hub) {
      return res.status(404).json({
        success: false,
        message: "Hub not found"
      });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();

    cache.del(HUBS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      message: "Hub operational status updated",
      hub
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getHubs,
  toggleHubStatus
};
