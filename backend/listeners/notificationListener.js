const parcelEvents = require("../events/parcelEvents");

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

parcelEvents.on("parcel-booked", async (payload) => {
  try {
    const { trackingId, destinationCity, email } = payload || {};
    const startTime = new Date().toISOString();
    console.log(
      `[NOTIFY] start | trackingId=${trackingId} | destination=${destinationCity} | email=${email} | time=${startTime}`
    );

    // Simulate asynchronous 2-second SMS/email notification dispatch
    await delay(2000);

    const doneTime = new Date().toISOString();
    console.log(
      `[NOTIFY] done | trackingId=${trackingId} | time=${doneTime}`
    );
  } catch (error) {
    console.error("[NOTIFY] error | Failed to process notification:", error.message);
  }
});
