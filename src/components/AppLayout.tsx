import { NavLink, Outlet, useLocation } from "react-router-dom";
import Brand from "./Brand";
import Icon, { type IconName } from "./Icon";
import ViewsCard from "./ViewsCard";
import { useMyProfile } from "../hooks/queries";
import { initials } from "../lib/format";
import { profilePath } from "../lib/urls";

const titles: Record<string, string> = {
  "/": "Overview",
  "/references": "My references",
  "/settings": "Settings",
};

function NavItem({ to, icon, label }: { to: string; icon: IconName; label: string }) {
  return (
    <NavLink to={to} end className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
      <Icon name={icon} />
      {label}
    </NavLink>
  );
}

export default function AppLayout() {
  const { pathname } = useLocation();
  const { data: profile } = useMyProfile();

  return (
    <div className="app">
      <aside className="sidebar">
        <Brand size="large" />

        <nav className="nav">
          <NavItem to="/" icon="grid" label="Overview" />
          <NavItem to="/references" icon="people" label="My references" />
          {profile && (
            <NavItem to={profilePath(profile.username)} icon="person" label="Public profile" />
          )}
          <hr className="nav-divider" />
          <NavItem to="/settings" icon="settings" label="Settings" />
        </nav>

        <ViewsCard />
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Workspace</span>
            <span className="sep">/</span>
            <strong>{titles[pathname] ?? ""}</strong>
          </div>
          <div className="topbar-actions">
            <NavLink to="/settings" className="avatar-btn" aria-label="Account settings">
              <span className="avatar" title={profile?.name}>
                {profile ? initials(profile.name) : ""}
              </span>
              <Icon name="chevronDown" />
            </NavLink>
          </div>
        </header>

        <Outlet />
      </div>
    </div>
  );
}
