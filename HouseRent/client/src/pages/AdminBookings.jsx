import useFetch from "../api/useFetch.js";
import BookingTable from "../components/BookingTable.jsx";
import { DataState } from "../components/Status.jsx";

export default function AdminBookings() {
  const { data, loading, error } = useFetch("/admin/bookings");
  return (
    <section className="wrap page">
      <h1>All bookings</h1>
      <DataState loading={loading} error={error} isEmpty={data?.bookings.length === 0} emptyText="No bookings have been made yet.">
        <BookingTable bookings={data?.bookings ?? []} people={[{ label: "Renter", field: "renter" }, { label: "Owner", field: "owner" }]} />
      </DataState>
    </section>
  );
}
