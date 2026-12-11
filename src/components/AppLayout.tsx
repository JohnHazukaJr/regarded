import { NavLink, Outlet } from "react-router-dom";
import Brand from "./Brand";
import { useMyProfile } from "../hooks/queries";
import { profilePath } from "../lib/urls";

function NavItem({ to, children }: { to: string; children: string }) {
  return (
    <NavLink to={to} end className={({ isActive }) => (isActive ? "active" : undefined)}>
      {children}
    </NavLink>
  );
}

export default function AppLayout() {
  const { data: profile } = useMyProfile();

  return (
    <>
      <header className="app-header">
        <div className="app-header-inner">
          <Brand />
          <nav className="app-nav" aria-label="Main">
            <NavItem to="/">Overview</NavItem>
            <NavItem to="/references">References</NavItem>
            {profile && <NavItem to={profilePath(profile.username)}>Public profile</NavItem>}
            <NavItem to="/settings">Settings</NavItem>
          </nav>
          {profile && <span className="app-user">{profile.name}</span>}
        </div>
      </header>
      <Outlet />
    </>
  );
}
