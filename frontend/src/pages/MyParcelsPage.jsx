import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import ParcelCard from "../components/ParcelCard";
import { useAuth } from "../context/AuthContext";
import { cancelParcelById, fetchMyParcels } from "../services/api";

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  useEffect(() => {
    let isMounted = true;

    async function loadParcels() {
      setLoading(true);
      setError("");
      try {
        const data = await fetchMyParcels(token);
        if (isMounted) {
          setParcels(data.parcels || []);
        }
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate("/");
          return;
        }
        if (isMounted) {
          setError("Unable to load your parcels. Please try again.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadParcels();
    return () => {
      isMounted = false;
    };
  }, [token, logout, navigate]);

  async function handleCancel(trackingId) {
    setFeedback({ type: "", message: "" });
    const targetParcel = parcels.find((p) => p.trackingId === trackingId);
    if (!targetParcel) return;

    try {
      const data = await cancelParcelById(targetParcel._id, token);
      setParcels((prev) =>
        prev.map((p) => (p._id === targetParcel._id ? data.parcel : p))
      );
      setFeedback({
        type: "success",
        message: `Parcel ${trackingId} cancelled successfully.`
      });
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/");
        return;
      }
      setFeedback({
        type: "error",
        message: err.message || "Failed to cancel parcel."
      });
    }
  }

  // Derive filtered list during render without extra API requests
  const filteredParcels =
    statusFilter === "All"
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <div className="page-container">
      <div className="page-header page-header-row">
        <div>
          <h1>My Parcels</h1>
          <p className="page-subtitle">
            Track your shipments and manage booked parcels.
          </p>
        </div>

        <div className="filter-group">
          <label htmlFor="status-filter">Filter by Status:</label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All</option>
            <option value="booked">booked</option>
            <option value="in-transit">in-transit</option>
            <option value="out-for-delivery">out-for-delivery</option>
            <option value="delivered">delivered</option>
            <option value="cancelled">cancelled</option>
          </select>
        </div>
      </div>

      {feedback.message && (
        <div
          className={`alert ${
            feedback.type === "success" ? "alert-success" : "alert-error"
          }`}
        >
          {feedback.message}
        </div>
      )}

      {loading && <div className="loading-box">Loading your parcels...</div>}

      {!loading && error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && filteredParcels.length === 0 && (
        <div className="empty-state">
          <p>
            {parcels.length === 0
              ? "You have not booked any parcels yet."
              : `No parcels found with status "${statusFilter}".`}
          </p>
          {parcels.length === 0 && (
            <Link to="/book" className="btn btn-primary">
              Book Your First Parcel
            </Link>
          )}
        </div>
      )}

      {!loading && !error && filteredParcels.length > 0 && (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
