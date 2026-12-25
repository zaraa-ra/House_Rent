import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const LINKS = {
  guest: [["/", "Browse homes"]],
  renter: [["/", "Browse homes"], ["/bookings", "My bookings"]],
  owner: [["/", "Browse homes"], ["/owner/properties", "My properties"], ["/owner/bookings", "Requests"]],
  admin: [["/admin", "Overview"], ["/admin/users", "Users"], ["/admin/properties", "Properties"], ["/admin/bookings", "Bookings"]],
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <>
      <header className="topbar">
        <div className="wrap topbar-row">
          <Link to="/" className="brand"><img src="/icon.svg" alt="" width="30" height="30" />HouseRent</Link>
          <nav aria-label="Main">
            {LINKS[user?.role ?? "guest"].map(([to, label]) => (
              <NavLink key={to} to={to} end>{label}</NavLink>
            ))}
          </nav>
          <div className="account">
            {user ? (
              <>
                <span className="account-name">{user.name}</span>
                <button className="btn quiet" onClick={() => { logout(); navigate("/"); }}>Log out</button>
              </>
            ) : (
              <>
                <Link className="btn quiet" to="/login">Log in</Link>
                <Link className="btn accent" to="/register">Register</Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main><Outlet /></main>
      <footer className="wrap footer">HouseRent, a MERN capstone project by Zahratul Ahya</footer>
    </>
  );
}
