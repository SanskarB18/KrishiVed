import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  Banknote,
  BookOpenCheck,
  Landmark,
  MapPin,
  Menu,
  Navigation,
  Sparkles,
  Sprout,
  X,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { pickLang } from "../i18n";
import Toast from "./Toast";

export default function AppShell({ children }) {
  const {
    language,
    toggleLanguage,
    t,
    activeCropKey,
    farmerInput,
    weatherMeta,
    locationMode,
  } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMenu = () => setMobileMenuOpen(false);
  const locationDisplay = pickLang(weatherMeta.locationLabel, language) || farmerInput.district;

  return (
    <div className="app-shell-top">
      <header className="site-header">
        <div className="header-inner">
          <Link to="/" className="brand-link" onClick={closeMenu}>
            <span className="brand-mark" aria-hidden="true">
              <Sprout size={21} strokeWidth={2.4} />
            </span>
            <span className="brand-text">
              <span className="brand-title">{t("brand.title")}</span>
              <span className="brand-sub">{t("brand.subtitle")}</span>
            </span>
          </Link>

          <nav className="top-nav" aria-label="Primary Navigation">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label={mobileMenuOpen ? t("nav.closeMenu") : t("nav.openMenu")}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>

            <ul className={`top-nav-list ${mobileMenuOpen ? "open" : ""}`}>
              <li>
                <NavLink to="/" end className="top-nav-link" onClick={closeMenu}>
                  <Sparkles size={16} aria-hidden="true" />
                  <span>{t("nav.recommend")}</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  to={`/advisory/${activeCropKey || "soybean"}`}
                  className="top-nav-link"
                  onClick={closeMenu}
                >
                  <BookOpenCheck size={16} aria-hidden="true" />
                  <span>{t("nav.advisory")}</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/schemes" className="top-nav-link" onClick={closeMenu}>
                  <Landmark size={16} aria-hidden="true" />
                  <span>{t("nav.schemes")}</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/loans" className="top-nav-link" onClick={closeMenu}>
                  <Banknote size={16} aria-hidden="true" />
                  <span>{t("nav.loans")}</span>
                </NavLink>
              </li>
            </ul>
          </nav>

          <div className="header-actions">
            <span
              className={`status-chip ${weatherMeta.isLive ? "live" : "fallback"}`}
              title={weatherMeta.isLive ? t("weather.liveBadge") : t("weather.fallbackBadge")}
            >
              <span className={weatherMeta.isLive ? "live-dot" : "fallback-dot"} aria-hidden="true" />
              {locationMode === "gps" ? (
                <Navigation size={13} aria-hidden="true" />
              ) : (
                <MapPin size={13} aria-hidden="true" />
              )}
              <span className="tabular-nums">
                {locationDisplay} · {farmerInput.temperature}°C
              </span>
            </span>

            <div className="lang-toggle-group" role="group" aria-label={t("nav.langLabel")}>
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
          </div>
        </div>
      </header>

      <main>{children}</main>
      <Toast />
    </div>
  );
}
