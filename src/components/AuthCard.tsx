import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import Brand from "./Brand";

// Narrow single-column page used by sign in, sign up, password reset and the referee form.
export default function AuthCard({
  children,
  wide = false,
}: {
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <main className={`auth${wide ? " auth-wide" : ""}`} id="main">
      <Brand />
      <div className="auth-box">{children}</div>
      <p className="auth-foot">
        <Link to="/privacy">Privacy</Link>
      </p>
    </main>
  );
}
