import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="profile-page">
      <div className="not-found">
        <h1>Page not found</h1>
        <p>
          The link may be mistyped or out of date. <Link to="/">Go to your dashboard</Link>
        </p>
      </div>
    </main>
  );
}
