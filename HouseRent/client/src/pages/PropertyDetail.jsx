import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import api, { imageUrl } from "../api/client.js";
import useFetch from "../api/useFetch.js";
import PropertyImage from "../components/PropertyImage.jsx";
import { DataState, StatusBadge } from "../components/Status.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { formatRupiah } from "../format.js";

// Today in the user's own time zone, as YYYY-MM-DD.
const today = () => new Date().toLocaleDateString("en-CA");

function BookingForm({ property }) {
  const navigate = useNavigate();
  const toast = useToast();
  const [months, setMonths] = useState(6);
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.target));
    setBusy(true);
    try {
      await api.post("/renter/bookings", { ...values, propertyId: property._id });
      toast("Request sent. The owner will review it.");
      navigate("/bookings");
    } catch (e) {
      toast(e.message, "error");
      setBusy(false);
    }
  }

  return (
    <form className="form" onSubmit={submit}>
      <label>Start date<input type="date" name="startDate" required min={today()} /></label>
      <label>Duration in months<input type="number" name="months" required min="1" max="36" value={months} onChange={(e) => setMonths(e.target.value)} /></label>
      <label>Message to the owner (optional)<textarea name="message" rows="3" maxLength={500} /></label>
      <p className="total"><span>Total rent</span><strong>{formatRupiah(property.rentPerMonth * Number(months))}</strong></p>
      <button className="btn primary" disabled={busy}>{busy ? "Sending…" : "Send booking request"}</button>
      <p className="muted">No payment is taken here. You agree on it with the owner after approval.</p>
    </form>
  );
}

export default function PropertyDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { pathname } = useLocation();
  const { data, loading, error } = useFetch(`/properties/${id}`);
  const property = data?.property;

  return (
    <section className="wrap page">
      <Link to="/" className="back">Back to all homes</Link>
      <DataState loading={loading} error={error}>
        {property && (
          <div className="detail">
            <div>
              <PropertyImage property={property} className="large" />
              {property.images.length > 1 && (
                <div className="thumbs">{property.images.slice(1).map((name) => <img key={name} src={imageUrl(name)} alt="" />)}</div>
              )}
              <h1>{property.title}</h1>
              <p className="muted">{property.address}, {property.city}. Listed by {property.owner?.name}</p>
              <p className="description">{property.description}</p>
              <dl className="specs">
                <div><dt>Type</dt><dd>{property.type}</dd></div>
                <div><dt>Bedrooms</dt><dd>{property.bedrooms}</dd></div>
                <div><dt>Bathrooms</dt><dd>{property.bathrooms}</dd></div>
                <div><dt>Furnishing</dt><dd>{property.furnishing}</dd></div>
              </dl>
              {property.amenities.length > 0 && (
                <><h2>Amenities</h2><ul className="chips">{property.amenities.map((a) => <li key={a}>{a}</li>)}</ul></>
              )}
            </div>
            <aside className="panel booking-panel">
              <p className="price">{formatRupiah(property.rentPerMonth)}<span> / month</span></p>
              {property.status !== "available" ? <p><StatusBadge value={property.status} /> This home is not available right now.</p>
                : !user ? <><p>Log in as a renter to request this home.</p><Link className="btn primary" to="/login" state={{ from: pathname }}>Log in to book</Link></>
                : user.role === "renter" ? <BookingForm property={property} />
                : <p className="muted">Only renter accounts can send a booking request.</p>}
            </aside>
          </div>
        )}
      </DataState>
    </section>
  );
}
