import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/client.js";
import useFetch from "../api/useFetch.js";
import { DataState } from "../components/Status.jsx";
import { useToast } from "../context/ToastContext.jsx";

// Used for adding (no id in the URL) and for editing (id in the URL).
export default function PropertyForm() {
  const { id } = useParams();
  const { data, loading, error: loadError } = useFetch("/owner/properties");
  const property = id ? data?.properties.find((p) => p._id === id) : {};
  const navigate = useNavigate();
  const toast = useToast();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.target);
    if (form.getAll("images").length > 5) return setError("You can upload at most 5 images");
    setBusy(true);
    setError("");
    try {
      if (id) await api.put(`/owner/properties/${id}`, form);
      else await api.post("/owner/properties", form);
      toast(id ? "Changes saved" : "Property published");
      navigate("/owner/properties");
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <section className="wrap narrow page">
      <h1>{id ? "Edit property" : "Add a property"}</h1>
      <DataState loading={loading} error={loadError} isEmpty={!property} emptyText="This property is not in your listings.">
        {property && (
          <form className="panel form" onSubmit={submit}>
            <label>Title<input name="title" required maxLength={100} defaultValue={property.title} /></label>
            <label>Description<textarea name="description" required rows="4" maxLength={1500} defaultValue={property.description} /></label>
            <div className="two">
              <label>Type<select name="type" defaultValue={property.type ?? "house"}>
                <option value="house">House</option><option value="apartment">Apartment</option><option value="room">Room</option><option value="villa">Villa</option></select></label>
              <label>Furnishing<select name="furnishing" defaultValue={property.furnishing ?? "unfurnished"}>
                <option value="furnished">Furnished</option><option value="semi-furnished">Semi-furnished</option><option value="unfurnished">Unfurnished</option></select></label>
              <label>City<input name="city" required defaultValue={property.city} /></label>
              <label>Address<input name="address" required defaultValue={property.address} /></label>
              <label>Bedrooms<input name="bedrooms" type="number" min="0" max="20" required defaultValue={property.bedrooms ?? 1} /></label>
              <label>Bathrooms<input name="bathrooms" type="number" min="0" max="20" required defaultValue={property.bathrooms ?? 1} /></label>
            </div>
            <label>Monthly rent (Rp)<input name="rentPerMonth" type="number" min="1" required defaultValue={property.rentPerMonth} /></label>
            <label>Amenities, separated by commas<input name="amenities" placeholder="Wi-Fi, AC, Parking" defaultValue={property.amenities?.join(", ")} /></label>
            <label>Photos (JPG, PNG or WebP, up to 5 files of 3 MB)
              <input name="images" type="file" accept="image/jpeg,image/png,image/webp" multiple /></label>
            {property.images?.length > 0 && <p className="muted">New photos replace the current ones. Leave this empty to keep them.</p>}
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="btn primary" disabled={busy}>{busy ? "Saving…" : id ? "Save changes" : "Publish property"}</button>
          </form>
        )}
      </DataState>
    </section>
  );
}
