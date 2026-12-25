import useFetch from "../api/useFetch.js";
import { DataState, StatusBadge } from "../components/Status.jsx";
import { formatRupiah } from "../format.js";

export default function AdminProperties() {
  const { data, loading, error } = useFetch("/admin/properties");
  return (
    <section className="wrap page">
      <h1>All properties</h1>
      <DataState loading={loading} error={error} isEmpty={data?.properties.length === 0} emptyText="No properties have been listed yet.">
        <div className="table-scroll">
          <table>
            <thead><tr><th>Property</th><th>Type</th><th>Owner</th><th>Monthly rent</th><th>Status</th></tr></thead>
            <tbody>
              {data?.properties.map((p) => (
                <tr key={p._id}>
                  <td><strong>{p.title}</strong><small>{p.city}</small></td><td>{p.type}</td>
                  <td>{p.owner?.name ?? "Deleted user"}<small>{p.owner?.email}</small></td>
                  <td className="num">{formatRupiah(p.rentPerMonth)}</td><td><StatusBadge value={p.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DataState>
    </section>
  );
}
