import { Link } from "react-router-dom";
import Brand from "../components/Brand";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

export default function NotFound() {
  useDocumentTitle("Page not found");

  return (
    <main className="sheet" id="main">
      <Brand />
      <div className="not-found">
        <h1>Page not found</h1>
        <p>
          The link may be mistyped or out of date. <Link to="/">Go to the home page</Link>
        </p>
      </div>
    </main>
  );
}
