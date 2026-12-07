import type { ReactNode } from "react";
import Brand from "./Brand";

// Centered card used by sign in, sign up, password reset and the referee page.
export default function AuthCard({
  children,
  wide = false,
}: {
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <main className={`auth${wide ? " auth-wide" : ""}`}>
      <Brand />
      <div className="card auth-card">{children}</div>
    </main>
  );
}
