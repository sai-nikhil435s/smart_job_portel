import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header style={{ borderBottom: "1px solid var(--line)", background: "var(--paper-raised)" }}>
      <nav
        className="container"
        style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 72 }}
      >
        <Link to="/jobs" style={{ textDecoration: "none" }}>
          <span style={{ fontFamily: "var(--font-display)", fontSize: "1.4rem", fontWeight: 700 }}>
            Smart<span style={{ color: "var(--gold-deep)" }}>Job</span>Portal
          </span>
        </Link>

        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <Link to="/jobs" className="muted" style={{ textDecoration: "none", fontWeight: 500 }}>
            Browse jobs
          </Link>

          {user?.role === "employer" && (
            <>
              <Link to="/employer/jobs/new" className="muted" style={{ textDecoration: "none", fontWeight: 500 }}>
                Post a job
              </Link>
              <Link to="/applications" className="muted" style={{ textDecoration: "none", fontWeight: 500 }}>
                Applications
              </Link>
            </>
          )}

          {user?.role === "candidate" && (
            <>
              <Link to="/applications" className="muted" style={{ textDecoration: "none", fontWeight: 500 }}>
                My applications
              </Link>
              <Link to="/profile" className="muted" style={{ textDecoration: "none", fontWeight: 500 }}>
                Profile
              </Link>
            </>
          )}

          {user ? (
            <>
              <span className="muted" style={{ fontSize: "0.9rem" }}>
                {user.username}
              </span>
              <button className="btn btn-ghost" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost" style={{ textDecoration: "none" }}>
                Log in
              </Link>
              <Link to="/register" className="btn btn-gold" style={{ textDecoration: "none" }}>
                Sign up
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
