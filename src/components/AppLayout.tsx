import { useState, type ReactNode } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import Brand from "./Brand";
import ConfirmDialog from "./ConfirmDialog";
import { useAuth } from "../auth/useAuth";
import { useMyProfile } from "../hooks/queries";
import { useToast } from "../toast/useToast";
import { deleteAccountAndSignOut, signOut } from "../api/auth";
import { profilePath } from "../lib/urls";

function NavItem({ to, children }: { to: string; children: string }) {
  return (
    <NavLink to={to} end className={({ isActive }) => (isActive ? "active" : undefined)}>
      {children}
    </NavLink>
  );
}

function DemoBanner() {
  return (
    <div className="demo-banner">
      <div className="demo-banner-inner">
        <p>
          <strong>You're in a demo.</strong> This is a private sandbox with sample data. Nothing is
          emailed, and it's deleted after three days.
        </p>
        <p>
          Try the full loop: on <Link to="/references?filter=pending">References</Link>, copy the
          link on Priya's request and open it to write the reference as her.
        </p>
      </div>
    </div>
  );
}

export default function AppLayout({ children }: { children?: ReactNode }) {
  const { isDemo } = useAuth();
  const { data: profile } = useMyProfile();
  const navigate = useNavigate();
  const toast = useToast();
  const [confirmEnd, setConfirmEnd] = useState(false);

  async function handleSignOut() {
    try {
      await signOut();
      navigate("/");
    } catch {
      toast("Couldn't sign out. Check your connection and try again.", "error");
    }
  }

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="app-header">
        <div className="app-header-inner">
          <Brand />
          <nav className="app-nav" aria-label="Main">
            <NavItem to="/">Overview</NavItem>
            <NavItem to="/references">References</NavItem>
            {profile && <NavItem to={profilePath(profile.username)}>Public profile</NavItem>}
            <NavItem to="/settings">Settings</NavItem>
          </nav>
          <div className="app-user">
            {profile && <span className="app-user-name">{profile.name}</span>}
            {isDemo ? (
              <button className="btn-text" onClick={() => setConfirmEnd(true)}>
                End demo
              </button>
            ) : (
              <button className="btn-text" onClick={handleSignOut}>
                Sign out
              </button>
            )}
          </div>
        </div>
      </header>
      {isDemo && <DemoBanner />}

      {children ?? <Outlet />}

      <ConfirmDialog
        open={confirmEnd}
        title="End the demo?"
        confirmLabel="End demo"
        onClose={() => setConfirmEnd(false)}
        onConfirm={async () => {
          await deleteAccountAndSignOut();
          navigate("/");
        }}
      >
        Your sandbox and its sample references are deleted. You can start a fresh one any time.
      </ConfirmDialog>
    </>
  );
}
