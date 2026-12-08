import React from "react";
import { NavLink, Link } from "react-router-dom";
import { Sprout, LayoutDashboard, BookOpenCheck, Landmark, Banknote } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function Navbar() {
  const { language, toggleLanguage, t, activeCropKey } = useApp();

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link to="/" className="brand-link">
          <span className="brand-mark" aria-hidden="true">
            <Sprout size={24} strokeWidth={2.4} />
          </span>
          <span className="brand-text">
            <h1>{t("brand.title")}</h1>
            <p>{t("brand.subtitle")}</p>
          </span>
        </Link>

        <nav className="site-nav" aria-label="Primary Navigation">
          <ul className="nav-list">
            <li>
              <NavLink to="/" end className="nav-link">
                <LayoutDashboard size={17} aria-hidden="true" />
                <span>{t("nav.dashboard")}</span>
              </NavLink>
            </li>
            <li>
              <NavLink to={`/advisory/${activeCropKey || "soybean"}`} className="nav-link">
                <BookOpenCheck size={17} aria-hidden="true" />
                <span>{t("nav.advisory")}</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/schemes" className="nav-link">
                <Landmark size={17} aria-hidden="true" />
                <span>{t("nav.schemes")}</span>
              </NavLink>
            </li>
            <li>
              <NavLink to="/loans" className="nav-link">
                <Banknote size={17} aria-hidden="true" />
                <span>{t("nav.loans")}</span>
              </NavLink>
            </li>
          </ul>

          <div
            className="lang-toggle-group"
            role="group"
            aria-label={t("nav.langLabel")}
          >
            <button
              type="button"
              className="lang-btn"
              aria-pressed={language === "en"}
              onClick={() => toggleLanguage("en")}
            >
              English
            </button>
            <button
              type="button"
              className="lang-btn"
              aria-pressed={language === "mr"}
              onClick={() => toggleLanguage("mr")}
            >
              मराठी
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
}
