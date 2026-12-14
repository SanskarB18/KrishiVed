import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  Banknote,
  BookOpenCheck,
  Landmark,
  LayoutDashboard,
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
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const closeSidebar = () => setSidebarOpen(false);
  const locationDisplay = pickLang(weatherMeta.locationLabel, language) || farmerInput.district;

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${sidebarOpen ? "open" : ""}`}
        onClick={closeSidebar}
        aria-hidden="true"
      />

      <aside className={`app-sidebar ${sidebarOpen ? "open" : ""}`} aria-label="Sidebar Navigation">
        <Link to="/" className="sidebar-brand" onClick={closeSidebar}>
          <span className="brand-mark" aria-hidden="true">
            <Sprout size={22} strokeWidth={2.4} />
          </span>
          <span>
            <div className="brand-title">{t("brand.title")}</div>
            <div className="brand-sub">{t("brand.subtitle")}</div>
          </span>
        </Link>

        <nav className="sidebar-nav" aria-label="Primary">
          <div>
            <div className="sidebar-section-label">{t("nav.sectionPlatform")}</div>
            <ul className="sidebar-list">
              <li>
                <NavLink to="/" end className="sidebar-link" onClick={closeSidebar}>
                  <LayoutDashboard size={18} aria-hidden="true" />
                  <span>{t("nav.dashboard")}</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/recommend" className="sidebar-link" onClick={closeSidebar}>
                  <Sparkles size={18} aria-hidden="true" />
                  <span>{t("nav.recommend")}</span>
                </NavLink>
              </li>
              <li>
                <NavLink
                  to={`/advisory/${activeCropKey || "soybean"}`}
                  className="sidebar-link"
                  onClick={closeSidebar}
                >
                  <BookOpenCheck size={18} aria-hidden="true" />
                  <span>{t("nav.advisory")}</span>
                </NavLink>
              </li>
            </ul>
          </div>

          <div>
            <div className="sidebar-section-label">{t("nav.sectionPolicy")}</div>
            <ul className="sidebar-list">
              <li>
                <NavLink to="/schemes" className="sidebar-link" onClick={closeSidebar}>
                  <Landmark size={18} aria-hidden="true" />
                  <span>{t("nav.schemes")}</span>
                </NavLink>
              </li>
              <li>
                <NavLink to="/loans" className="sidebar-link" onClick={closeSidebar}>
                  <Banknote size={18} aria-hidden="true" />
                  <span>{t("nav.loans")}</span>
                </NavLink>
              </li>
            </ul>
          </div>
        </nav>

        <div className="sidebar-footer">
          <div>{t("dashboard.mlBadge")}</div>
          <div style={{ marginTop: "0.25rem", opacity: 0.85 }}>ICAR · FAO-56 · Open-Meteo · APMC</div>
        </div>
      </aside>

      <div className="app-main-wrap">
        <header className="app-topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen((o) => !o)}
              aria-label={sidebarOpen ? t("nav.closeMenu") : t("nav.openMenu")}
              aria-expanded={sidebarOpen}
            >
              {sidebarOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>

            <div className="topbar-status-strip">
              <span className={`status-chip ${weatherMeta.isLive ? "live" : "fallback"}`}>
                <span className={weatherMeta.isLive ? "live-dot" : "fallback-dot"} aria-hidden="true" />
                <span>{weatherMeta.isLive ? t("weather.liveBadge") : t("weather.fallbackBadge")}</span>
              </span>

              <span className="status-chip tabular-nums">
                {locationMode === "gps" ? (
                  <Navigation size={14} color="#15803d" aria-hidden="true" />
                ) : (
                  <MapPin size={14} color="#15803d" aria-hidden="true" />
                )}
                <span>
                  {locationDisplay} · {farmerInput.temperature}°C · {farmerInput.humidity}%
                </span>
              </span>
            </div>
          </div>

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
        </header>

        <main>{children}</main>
      </div>

      <Toast />
    </div>
  );
}
