import { Link } from "react-router-dom";
import Brand from "../components/Brand";

export default function NotFound() {
  return (
    <main className="sheet">
      <Brand />
      <div className="not-found">
        <h1>Page not found</h1>
        <p>
          The link may be mistyped or out of date. <Link to="/">Go to your dashboard</Link>
        </p>
      </div>
    </main>
  );
}
