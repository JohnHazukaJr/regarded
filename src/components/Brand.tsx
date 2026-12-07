import { Link } from "react-router-dom";
import Icon from "./Icon";

export default function Brand({ size = "small" }: { size?: "small" | "large" }) {
  if (size === "large") {
    return (
      <Link to="/" className="brand">
        <span className="brand-mark">
          <Icon name="shield" />
        </span>
        <span className="brand-name">Regarded.</span>
      </Link>
    );
  }

  return (
    <Link to="/" className="brand-small">
      <span className="brand-mark">
        <Icon name="shield" />
      </span>
      Regarded
    </Link>
  );
}
