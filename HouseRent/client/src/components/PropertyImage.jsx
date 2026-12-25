import { imageUrl } from "../api/client.js";

export default function PropertyImage({ property, className = "" }) {
  const image = property?.images?.[0];
  if (!image) return <div className={`photo no-photo ${className}`}>No photo yet</div>;
  return <img className={`photo ${className}`} src={imageUrl(image)} alt={property.title} loading="lazy" />;
}
