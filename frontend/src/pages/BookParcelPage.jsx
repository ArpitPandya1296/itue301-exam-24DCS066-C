import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { bookParcel, fetchHubs } from "../services/api";

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [originHubId, setOriginHubId] = useState("");
  const [destinationCity, setDestinationCity] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [serviceType, setServiceType] = useState("standard");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [bookingResult, setBookingResult] = useState(null);

  useEffect(() => {
    let isMounted = true;
    async function loadHubs() {
      try {
        const data = await fetchHubs();
        if (isMounted) {
          const list = data.hubs || [];
          setHubs(list);
          const firstOperational = list.find((h) => h.isOperational);
          if (firstOperational) {
            setOriginHubId(firstOperational._id);
          }
        }
      } catch (err) {
        if (isMounted) {
          setError("Unable to load origin hubs. Please refresh the page.");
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

  // Derive live estimated charge during render instead of storing in separate state
  const parsedWeight = Number(weightKg);
  const isWeightValid =
    weightKg !== "" &&
    Number.isFinite(parsedWeight) &&
    parsedWeight >= 0.1 &&
    parsedWeight <= 30;
  const baseCharge = isWeightValid ? 50 + 20 * parsedWeight : 0;
  const estimate = isWeightValid
    ? Math.round(serviceType === "express" ? baseCharge * 1.5 : baseCharge)
    : null;

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;

    setError("");
    setBookingResult(null);

    if (!originHubId) {
      setError("Please select an operational origin hub.");
      return;
    }

    if (!destinationCity.trim()) {
      setError("Please enter a destination city.");
      return;
    }

    if (!isWeightValid) {
      setError("Weight must be between 0.1 kg and 30 kg.");
      return;
    }

    setSubmitting(true);
    try {
      const data = await bookParcel(
        {
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: parsedWeight,
          serviceType
        },
        token
      );

      setBookingResult(data.parcel);
      setDestinationCity("");
      setWeightKg("");
      setServiceType("standard");
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate("/");
        return;
      }
      setError(err.message || "Failed to book parcel. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Book a Parcel</h1>
        <p className="page-subtitle">
          Select an operational origin hub, enter parcel details, and view your live rate estimate.
        </p>
      </div>

      <div className="card form-card">
        {error && <div className="alert alert-error">{error}</div>}

        {bookingResult && (
          <div className="alert alert-success booking-success">
            <h3>Parcel Booked Successfully!</h3>
            <p>
              <strong>Tracking ID:</strong> {bookingResult.trackingId}
            </p>
            <p>
              <strong>Actual Charge:</strong> ₹{bookingResult.charge}
            </p>
            <p>
              <Link to="/my-parcels" className="inline-link">
                View in My Parcels →
              </Link>
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="form-group">
            <label htmlFor="origin-hub">Origin Hub</label>
            <select
              id="origin-hub"
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              disabled={hubsLoading}
              required
            >
              {hubsLoading ? (
                <option value="">Loading hubs...</option>
              ) : (
                <>
                  <option value="">-- Select an operational hub --</option>
                  {hubs.map((hub) => (
                    <option
                      key={hub._id}
                      value={hub._id}
                      disabled={!hub.isOperational}
                    >
                      {hub.name} ({hub.city} - {hub.pincode})
                      {!hub.isOperational ? " [Non-operational]" : ""}
                    </option>
                  ))}
                </>
              )}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="destination-city">Destination City</label>
            <input
              id="destination-city"
              type="text"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="e.g. Surat"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="weight-kg">Weight (kg) — 0.1 to 30</label>
              <input
                id="weight-kg"
                type="number"
                step="0.1"
                min="0.1"
                max="30"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                placeholder="e.g. 2"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="service-type">Service Type</label>
              <select
                id="service-type"
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
              >
                <option value="standard">Standard (Base Rate)</option>
                <option value="express">Express (1.5x Priority)</option>
              </select>
            </div>
          </div>

          <div className="estimate-box">
            {estimate !== null ? (
              <p className="estimate-text">
                Estimated charge: <strong>₹{estimate}</strong>
              </p>
            ) : (
              <p className="estimate-placeholder">
                Enter a valid weight (0.1 – 30 kg) to see the estimated charge.
              </p>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting || hubsLoading}
          >
            {submitting ? "Booking Parcel..." : "Book Parcel"}
          </button>
        </form>
      </div>
    </div>
  );
}
