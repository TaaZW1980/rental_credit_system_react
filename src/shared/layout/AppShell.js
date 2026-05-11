import { Link, Outlet } from "react-router-dom";
import { MainNav } from "./MainNav";
import "./app-shell.css";

const brandLogoSrc = `${process.env.PUBLIC_URL || ""}/brand-logo.png`;

export function AppShell() {
  return (
    <div className="app-shell">
      <header className="app-shell__header">
        <Link to="/" className="app-shell__brand" title="Rental Credit Tracking System">
          <img
            className="app-shell__brand-logo"
            src={brandLogoSrc}
            alt="Rental Credit Tracking System"
            width={200}
            height={56}
            decoding="async"
          />
        </Link>
        <MainNav />
      </header>
      <main className="app-shell__main">
        <Outlet />
      </main>
    </div>
  );
}
