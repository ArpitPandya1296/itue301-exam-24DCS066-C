import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  fetchHubs,
  toggleHubOperational,
  updateParcelStatusById
} from "../services/api";

export default function AgentPanel() {
  const { customer, token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcelId, setParcelId] = useState("");
  const [nextStatus, setNextStatus] = useState("in-transit");
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusFeedback, setStatusFeedback] = useState({ type: "", message: "" });

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [hubFeedback, setHubFeedback] = useState({ type: "", message: "" });

  useEffect(() => {
    let isMounted = true;
    async function loadHubs() {
      try {
        const data = await fetchHubs();
        if (isMounted) {
          setHubs(data.hubs || []);
        }
      } catch {
        if (isMounted) {
          setHubFeedback({ type: "error", message: "Failed to load hubs." });
        }
      } finally {
        if (isMounted) {
          setHubsLoading(false);
        }
      }
    }
    loadHubs();
    return () => {
      isMounted = false;
    };
  }, []);

  async function handleStatusUpdate(e) {
    e.preventDefault();
    setStatusFeedback({ type: "", message: "" });

    if (!parcelId.trim()) {
      setStatusFeedback({ type: "error", message: "Please enter a Parcel MongoDB ID." });
      return;
    }

    setStatusLoading(true);
    try {
      const data = await updateParcelStatusById(parcelId.trim(), nextStatus, token);
      setStatusFeedback({
        type: "success",
        message: `Parcel ${data.parcel.trackingId} updated to "${data.parcel.status}".`
      });
      setParcelId("");
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/");
        return;
      }
      setStatusFeedback({
        type: "error",
        message: err.message || "Failed to update parcel status."
      });
    } finally {
      setStatusLoading(false);
    }
  }

  async function handleToggleHub(hubId) {
    setHubFeedback({ type: "", message: "" });
    try {
      const data = await toggleHubOperational(hubId, token);
      setHubs((prev) =>
        prev.map((h) => (h._id === hubId ? data.hub : h))
      );
      setHubFeedback({
        type: "success",
        message: `${data.hub.name} is now ${
          data.hub.isOperational ? "Operational" : "Non-operational"
        }.`
      });
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/");
        return;
      }
      setHubFeedback({
        type: "error",
        message: err.message || "Failed to toggle hub status."
      });
    }
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Agent Dashboard</h1>
        <p className="page-subtitle">
          Welcome, <strong>{customer?.name}</strong> ({customer?.email}) — Delivery Agent Operations
        </p>
      </div>

      <div className="card info-card">
        <h2>Parcel Status Flow</h2>
        <p>
          Parcels progress strictly forward in one direction. Cancelled or delivered parcels cannot be updated:
        </p>
        <div className="flow-diagram">
          <span className="flow-step">booked</span>
          <span className="flow-arrow">→</span>
          <span className="flow-step">in-transit</span>
          <span className="flow-arrow">→</span>
          <span className="flow-step">out-for-delivery</span>
          <span className="flow-arrow">→</span>
          <span className="flow-step">delivered</span>
        </div>
      </div>

      <div className="agent-grid">
        <section className="card">
          <h2>Update Parcel Status</h2>
          <p className="section-note">
            Enter a parcel MongoDB ID and select its next valid status.
          </p>

          {statusFeedback.message && (
            <div
              className={`alert ${
                statusFeedback.type === "success" ? "alert-success" : "alert-error"
              }`}
            >
              {statusFeedback.message}
            </div>
          )}

          <form onSubmit={handleStatusUpdate} className="form-stack">
            <div className="form-group">
              <label htmlFor="agent-parcel-id">Parcel MongoDB ID</label>
              <input
                id="agent-parcel-id"
                type="text"
                value={parcelId}
                onChange={(e) => setParcelId(e.target.value)}
                placeholder="e.g. 67a1b2c3d4e5f60718293a4b"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="agent-next-status">Next Status</label>
              <select
                id="agent-next-status"
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value)}
              >
                <option value="in-transit">in-transit</option>
                <option value="out-for-delivery">out-for-delivery</option>
                <option value="delivered">delivered</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary" disabled={statusLoading}>
              {statusLoading ? "Updating..." : "Update Status"}
            </button>
          </form>
        </section>

        <section className="card">
          <h2>Hub Operational Status</h2>
          <p className="section-note">
            Toggle hub availability. Updating a hub automatically invalidates the backend cache.
          </p>

          {hubFeedback.message && (
            <div
              className={`alert ${
                hubFeedback.type === "success" ? "alert-success" : "alert-error"
              }`}
            >
              {hubFeedback.message}
            </div>
          )}

          {hubsLoading ? (
            <p>Loading hubs...</p>
          ) : (
            <ul className="hub-list">
              {hubs.map((hub) => (
                <li key={hub._id} className="hub-item">
                  <div>
                    <strong>{hub.name}</strong>
                    <div className="hub-meta">
                      {hub.city} — {hub.pincode}
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`btn ${
                      hub.isOperational ? "btn-success" : "btn-secondary"
                    }`}
                    onClick={() => handleToggleHub(hub._id)}
                  >
                    {hub.isOperational ? "Operational" : "Inactive"}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
