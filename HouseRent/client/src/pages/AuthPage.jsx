import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { HOME_BY_ROLE } from "../format.js";

export default function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const { user, authenticate } = useAuth();
  const { state } = useLocation();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Also runs right after a successful login, because the user is then set.
  if (user) return <Navigate to={state?.from ?? HOME_BY_ROLE[user.role]} replace />;

  async function submit(event) {
    event.preventDefault();
    const { confirmPassword, ...values } = Object.fromEntries(new FormData(event.target));
    if (isRegister && values.password !== confirmPassword) return setError("The two passwords are not the same");
    setBusy(true);
    setError("");
    try {
      await authenticate(mode, values);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <section className="wrap narrow page">
      <h1>{isRegister ? "Create your account" : "Log in"}</h1>
      <form className="panel form" onSubmit={submit}>
        {isRegister && (
          <>
            <fieldset className="choice">
              <legend>I want to</legend>
              <label><input type="radio" name="role" value="renter" defaultChecked /> Rent a home</label>
              <label><input type="radio" name="role" value="owner" /> List my property</label>
            </fieldset>
            <label>Full name<input name="name" required maxLength={80} autoComplete="name" /></label>
            <label>Phone number<input name="phone" type="tel" required pattern="\+?[0-9]{8,15}" title="8 to 15 digits" autoComplete="tel" /></label>
          </>
        )}
        <label>Email<input name="email" type="email" required autoComplete="email" /></label>
        <label>Password<input name="password" type="password" required minLength={isRegister ? 8 : undefined} autoComplete={isRegister ? "new-password" : "current-password"} /></label>
        {isRegister && <label>Confirm password<input name="confirmPassword" type="password" required autoComplete="new-password" /></label>}
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="btn primary" disabled={busy}>{busy ? "Please wait…" : isRegister ? "Create account" : "Log in"}</button>
        {isRegister && <p className="muted">Owner accounts need admin approval before they can publish a property.</p>}
      </form>
      <p>{isRegister ? "Already registered? " : "New here? "}
        <Link to={isRegister ? "/login" : "/register"} state={state}>{isRegister ? "Log in" : "Create an account"}</Link></p>
    </section>
  );
}
