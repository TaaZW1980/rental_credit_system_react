import { NavLink } from "react-router-dom";
import { useAuth } from "../../modules/auth/AuthContext";
import { ROUTES } from "../constants/routes";

function NavItem({ to, children, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `main-nav__link${isActive ? " main-nav__link--active" : ""}`
      }
    >
      {children}
    </NavLink>
  );
}

export function MainNav() {
  const { user, logout, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return (
      <nav className="main-nav" aria-label="Account">
        <NavItem to={ROUTES.auth.login}>Log in</NavItem>
        <NavItem to={ROUTES.auth.register}>Register</NavItem>
      </nav>
    );
  }

  const role = user?.role;

  return (
    <nav className="main-nav" aria-label="Primary">
      {role === "landlord" && (
        <>
          <NavItem to={ROUTES.landlord.dashboard} end>
            Dashboard
          </NavItem>
          <NavItem to={ROUTES.landlord.agreements}>Agreements</NavItem>
          <NavItem to={ROUTES.landlord.reports}>Reports</NavItem>
          <NavItem to={ROUTES.landlord.disputes}>Disputes</NavItem>
          <NavItem to={ROUTES.landlord.invitations}>Invites</NavItem>
          <NavItem to={ROUTES.landlord.tenantSearch}>Find tenants</NavItem>
          <NavItem to={ROUTES.landlord.profile}>Profile</NavItem>
        </>
      )}
      {role === "tenant" && (
        <>
          <NavItem to={ROUTES.tenant.dashboard} end>
            Dashboard
          </NavItem>
          <NavItem to={ROUTES.tenant.agreements}>Agreements</NavItem>
          <NavItem to={ROUTES.tenant.consent}>Consent</NavItem>
          <NavItem to={ROUTES.tenant.credit}>Credit</NavItem>
          <NavItem to={ROUTES.tenant.reports}>Reports</NavItem>
          <NavItem to={ROUTES.tenant.disputes}>Disputes</NavItem>
          <NavItem to={ROUTES.tenant.profile}>Profile</NavItem>
        </>
      )}
      {role === "admin" && (
        <>
          <NavItem to={ROUTES.admin.dashboard} end>
            Admin
          </NavItem>
        </>
      )}
      <button type="button" className="main-nav__logout" onClick={logout}>
        Log out
      </button>
    </nav>
  );
}
