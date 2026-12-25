import { Link } from "react-router-dom";
import useFetch from "../api/useFetch.js";
import { DataState } from "../components/Status.jsx";
import { formatRupiah, plural } from "../format.js";

const sum = (counts) => Object.values(counts).reduce((total, n) => total + n, 0);

export default function AdminOverview() {
  const { data, loading, error } = useFetch("/admin/stats");
  return (
    <section className="wrap page">
      <h1>Overview</h1>
      <DataState loading={loading} error={error}>
        {data && (
          <>
            {data.waitingOwners > 0 && (
              <p className="notice">{plural(data.waitingOwners, "owner")} waiting for approval. <Link to="/admin/users">Review users</Link></p>
            )}
            <div className="stats">
              <div><strong>{sum(data.users)}</strong><span>Users</span><small>{data.users.renter ?? 0} renters, {data.users.owner ?? 0} owners</small></div>
              <div><strong>{sum(data.properties)}</strong><span>Properties</span><small>{data.properties.available ?? 0} available, {data.properties.booked ?? 0} booked</small></div>
              <div><strong>{sum(data.bookings)}</strong><span>Bookings</span><small>{data.bookings.pending ?? 0} pending, {data.bookings.approved ?? 0} approved</small></div>
            </div>
            <h2>Cities with the most listings</h2>
            <div className="table-scroll">
              <table>
                <thead><tr><th>City</th><th>Listings</th><th>Average monthly rent</th></tr></thead>
                <tbody>{data.cities.map((c) => <tr key={c.city}><td>{c.city}</td><td>{c.listings}</td><td className="num">{formatRupiah(c.averageRent)}</td></tr>)}</tbody>
              </table>
            </div>
          </>
        )}
      </DataState>
    </section>
  );
}
