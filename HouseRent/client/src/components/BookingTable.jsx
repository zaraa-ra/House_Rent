import { formatDate, formatRupiah, plural } from "../format.js";
import { StatusBadge } from "./Status.jsx";

// One table for the renter, owner and admin pages.
// people: [{ label, field }], actions: (booking) => buttons
export default function BookingTable({ bookings, people, actions }) {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>Property</th>
            {people.map((p) => <th key={p.field}>{p.label}</th>)}
            <th>Start and duration</th><th>Total rent</th><th>Status</th>
            {actions && <th>Action</th>}
          </tr>
        </thead>
        <tbody>
          {bookings.map((b) => (
            <tr key={b._id}>
              <td><strong>{b.property?.title ?? "Deleted property"}</strong><small>{b.property?.city}</small>
                {b.message && <small className="message">“{b.message}”</small>}</td>
              {people.map(({ field }) => (
                <td key={field}>{b[field]?.name ?? "Deleted user"}<small>{b[field]?.email}</small><small>{b[field]?.phone}</small></td>
              ))}
              <td>{formatDate(b.startDate)}<small>{plural(b.months, "month")}</small></td>
              <td className="num">{formatRupiah(b.totalRent)}</td>
              <td><StatusBadge value={b.status} /></td>
              {actions && <td><div className="row-actions">{actions(b)}</div></td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
