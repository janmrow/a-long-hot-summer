import { Link } from "react-router-dom";

function NotFoundPage() {
  return (
    <section className="page">
      <p className="eyebrow">404</p>
      <h1 className="page-title">Page not found</h1>
      <p className="lede">That address doesn’t lead to anything in this album companion.</p>
      <Link className="back-link" to="/">
        ← Back to album
      </Link>
    </section>
  );
}

export default NotFoundPage;
