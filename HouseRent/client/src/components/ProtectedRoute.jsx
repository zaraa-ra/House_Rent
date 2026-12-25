import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { HOME_BY_ROLE } from "../format.js";

// Only improves the experience. The server checks the role on every request.
export default function ProtectedRoute({ role }) {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <p className="wrap state">Loading…</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (user.role !== role) return <Navigate to={HOME_BY_ROLE[user.role]} replace />;
  return <Outlet />;
}
