const STATUS_COLORS = {
  booked: "#2563eb",
  "in-transit": "#ea580c",
  "out-for-delivery": "#7c3aed",
  delivered: "#16a34a",
  cancelled: "#6b7280"
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel
}) {
  const badgeColor = STATUS_COLORS[status] || "#6b7280";

  return (
    <article className="parcel-card">
      <div className="parcel-card-header">
        <div>
          <span className="parcel-label">Tracking ID</span>
          <h3 className="parcel-tracking-id">{trackingId}</h3>
        </div>
        <div className="parcel-badges">
          {serviceType === "express" && (
            <span className="badge badge-express">EXPRESS</span>
          )}
          <span
            className="badge badge-status"
            style={{ backgroundColor: badgeColor }}
          >
            {status}
          </span>
        </div>
      </div>

      <div className="parcel-details">
        <div className="parcel-detail-row">
          <span className="detail-key">Destination</span>
          <span className="detail-val">{destinationCity}</span>
        </div>
        <div className="parcel-detail-row">
          <span className="detail-key">Weight</span>
          <span className="detail-val">{weightKg} kg</span>
        </div>
        <div className="parcel-detail-row">
          <span className="detail-key">Service</span>
          <span className="detail-val capitalize">{serviceType}</span>
        </div>
        <div className="parcel-detail-row">
          <span className="detail-key">Charge</span>
          <span className="detail-val detail-charge">₹{charge}</span>
        </div>
      </div>

      {status === "booked" && (
        <div className="parcel-card-actions">
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onCancel(trackingId)}
          >
            Cancel Parcel
          </button>
        </div>
      )}
    </article>
  );
}
