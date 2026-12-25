import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="wrap page">
      <h1>Page not found</h1>
      <p>The address may be wrong or the page was removed. <Link to="/">Go to all homes</Link></p>
    </section>
  );
}
