import { Link } from "react-router-dom";
import { formatRupiah, plural } from "../format.js";
import PropertyImage from "./PropertyImage.jsx";

export default function PropertyCard({ property }) {
  return (
    <article className="card">
      <PropertyImage property={property} />
      <div className="card-body">
        <p className="price">{formatRupiah(property.rentPerMonth)}<span> / month</span></p>
        <h3><Link to={`/properties/${property._id}`}>{property.title}</Link></h3>
        <p className="muted">{property.city}</p>
        <p className="facts">{property.type}, {plural(property.bedrooms, "bedroom")}, {property.furnishing}</p>
      </div>
    </article>
  );
}
