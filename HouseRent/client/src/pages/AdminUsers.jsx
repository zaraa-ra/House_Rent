import api from "../api/client.js";
import useFetch from "../api/useFetch.js";
import { DataState, StatusBadge } from "../components/Status.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { formatDate } from "../format.js";

export default function AdminUsers() {
  const { data, loading, error, reload } = useFetch("/admin/users");
  const toast = useToast();

  async function setApproval(user, isApproved) {
    if (!isApproved && !window.confirm(`Revoke ${user.name}? Available listings will be hidden.`)) return;
    try {
      await api.patch(`/admin/owners/${user._id}/approval`, { isApproved });
      toast(isApproved ? `${user.name} is now approved` : `${user.name} is no longer approved`);
    } catch (e) {
      toast(e.message, "error");
    }
    reload();
  }

  return (
    <section className="wrap page">
      <h1>Users</h1>
      <DataState loading={loading && !data} error={error}>
        <div className="table-scroll">
          <table>
            <thead><tr><th>Name</th><th>Contact</th><th>Role</th><th>Joined</th><th>Owner approval</th></tr></thead>
            <tbody>
              {data?.users.map((u) => (
                <tr key={u._id}>
                  <td><strong>{u.name}</strong></td>
                  <td>{u.email}<small>{u.phone}</small></td>
                  <td>{u.role}</td>
                  <td>{formatDate(u.createdAt)}</td>
                  <td>{u.role === "owner" && (
                    <div className="row-actions">
                      <StatusBadge value={u.isApproved ? "approved" : "pending"} />
                      <button className={`btn ${u.isApproved ? "" : "primary"}`} onClick={() => setApproval(u, !u.isApproved)}>{u.isApproved ? "Revoke" : "Approve"}</button>
                    </div>
                  )}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DataState>
    </section>
  );
}
