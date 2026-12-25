import { Link } from "react-router-dom";
import api from "../api/client.js";
import useFetch from "../api/useFetch.js";
import PropertyImage from "../components/PropertyImage.jsx";
import { DataState, StatusBadge } from "../components/Status.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { formatRupiah } from "../format.js";

export default function OwnerProperties() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useFetch("/owner/properties");
  const toast = useToast();

  async function run(question, action, message) {
    if (!window.confirm(question)) return;
    try {
      await action();
      toast(message);
    } catch (e) {
      toast(e.message, "error");
    }
    reload();
  }
  const remove = (p) => run(`Delete "${p.title}"? This cannot be undone.`, () => api.delete(`/owner/properties/${p._id}`), "Property deleted");
  const release = (p) => run(`Has the tenant of "${p.title}" moved out?`, () => api.patch(`/owner/properties/${p._id}/release`), "Property is available again");

  return (
    <section className="wrap page">
      <div className="title-row">
        <h1>My properties</h1>
        {user.isApproved && <Link className="btn primary" to="/owner/properties/new">Add property</Link>}
      </div>
      {!user.isApproved && <p className="notice">Your owner account is waiting for admin approval. You can add properties once it is approved.</p>}
      <DataState loading={loading && !data} error={error} isEmpty={data?.properties.length === 0} emptyText="You have not listed a property yet.">
        <ul className="listing">
          {data?.properties.map((p) => (
            <li key={p._id}>
              <PropertyImage property={p} className="small" />
              <div className="listing-text">
                <h2>{p.title}</h2>
                <p className="muted">{p.city}, {formatRupiah(p.rentPerMonth)} per month</p>
                <StatusBadge value={p.status} />
              </div>
              {user.isApproved && (
                <div className="row-actions">
                  {p.status === "booked" && <button className="btn" onClick={() => release(p)}>Make available</button>}
                  <Link className="btn" to={`/owner/properties/${p._id}/edit`}>Edit</Link>
                  {p.status !== "booked" && <button className="btn danger" onClick={() => remove(p)}>Delete</button>}
                </div>
              )}
            </li>
          ))}
        </ul>
      </DataState>
    </section>
  );
}
