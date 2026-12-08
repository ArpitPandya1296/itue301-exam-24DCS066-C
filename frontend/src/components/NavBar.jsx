import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={token ? (role === "agent" ? "/agent" : "/my-parcels") : "/"} className="navbar-brand">
          <span className="brand-icon" aria-hidden="true">📦</span>
          <span>SwiftParcel</span>
        </Link>

        {token ? (
          <nav className="navbar-links">
            <Link to="/book" className="nav-link">
              Book Parcel
            </Link>
            <Link to="/my-parcels" className="nav-link">
              My Parcels
            </Link>
            {role === "agent" && (
              <Link to="/agent" className="nav-link nav-link-agent">
                Agent Panel
              </Link>
            )}
            <span className="nav-user">
              {customer?.name} ({role})
            </span>
            <button type="button" className="btn btn-logout" onClick={handleLogout}>
              Logout
            </button>
          </nav>
        ) : (
          <nav className="navbar-links">
            <Link to="/" className="nav-link">
              Login
            </Link>
            <Link to="/register" className="nav-link">
              Register
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
