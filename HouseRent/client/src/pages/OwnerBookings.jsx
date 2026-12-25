import api from "../api/client.js";
import useFetch from "../api/useFetch.js";
import BookingTable from "../components/BookingTable.jsx";
import { DataState } from "../components/Status.jsx";
import { useToast } from "../context/ToastContext.jsx";

export default function OwnerBookings() {
  const { data, loading, error, reload } = useFetch("/owner/bookings");
  const toast = useToast();

  async function decide(booking, status) {
    if (status === "approved" && !window.confirm("Approve this request? Other pending requests for the property will be rejected.")) return;
    try {
      await api.patch(`/owner/bookings/${booking._id}`, { status });
      toast(`Request ${status}`);
    } catch (e) {
      toast(e.message, "error");
    }
    reload();
  }

  return (
    <section className="wrap page">
      <h1>Booking requests</h1>
      <DataState loading={loading && !data} error={error} isEmpty={data?.bookings.length === 0} emptyText="No requests yet. They will appear here when renters are interested.">
        <BookingTable bookings={data?.bookings ?? []} people={[{ label: "Renter", field: "renter" }]}
          actions={(b) => b.status === "pending" && (
            <>
              <button className="btn primary" onClick={() => decide(b, "approved")}>Approve</button>
              <button className="btn" onClick={() => decide(b, "rejected")}>Reject</button>
            </>
          )} />
      </DataState>
    </section>
  );
}
