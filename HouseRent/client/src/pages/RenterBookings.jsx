import api from "../api/client.js";
import useFetch from "../api/useFetch.js";
import BookingTable from "../components/BookingTable.jsx";
import { DataState } from "../components/Status.jsx";
import { useToast } from "../context/ToastContext.jsx";

export default function RenterBookings() {
  const { data, loading, error, reload } = useFetch("/renter/bookings");
  const toast = useToast();

  async function cancel(booking) {
    try {
      await api.patch(`/renter/bookings/${booking._id}/cancel`);
      toast("Request cancelled");
    } catch (e) {
      toast(e.message, "error");
    }
    reload();
  }

  return (
    <section className="wrap page">
      <h1>My bookings</h1>
      <p className="muted">The owner's phone and email appear once a request is approved.</p>
      <DataState loading={loading && !data} error={error} isEmpty={data?.bookings.length === 0} emptyText="You have no bookings yet. Browse homes to send your first request.">
        <BookingTable bookings={data?.bookings ?? []} people={[{ label: "Owner", field: "owner" }]}
          actions={(b) => b.status === "pending" && <button className="btn" onClick={() => cancel(b)}>Cancel request</button>} />
      </DataState>
    </section>
  );
}
