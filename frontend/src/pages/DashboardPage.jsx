import React from "react";
import { Link } from "react-router-dom";
import {
  Banknote,
  BookOpenCheck,
  CloudRain,
  IndianRupee,
  Landmark,
  MapPin,
  Sparkles,
  Sprout,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { pickLang } from "../i18n";
import WeatherOverviewPanel from "../components/WeatherOverviewPanel";
import FarmerInputPanel from "../components/FarmerInputPanel";
import TopCropCards from "../components/TopCropCards";
import QuickComparisonChart from "../components/QuickComparisonChart";

function fmtInr(n) {
  return `₹${Number(n).toLocaleString("en-IN")}`;
}

export default function DashboardPage() {
  const { language, t, farmerInput, weatherMeta, locationMode, recommendation, activeCropKey, errorMsg } = useApp();
  const topCrop = recommendation?.top_crops?.[0];
  const locationDisplay = pickLang(weatherMeta.locationLabel, language) || farmerInput.district;

  return (
    <div className="main-container">
      {/* Executive Welcome Banner */}
      <section className="page-header-card">
        <div>
          <h1>{t("dashboard.welcomeTitle")}</h1>
          <p>{t("dashboard.welcomeSubtitle")}</p>
        </div>

        <div className="quick-actions-bar">
          <Link to="/recommend" className="btn btn-secondary">
            <Sparkles size={16} aria-hidden="true" />
            <span>{t("dashboard.quickActionRecommend")}</span>
          </Link>
          <Link to={`/advisory/${topCrop?.crop_key || activeCropKey || "soybean"}`} className="btn btn-outline">
            <BookOpenCheck size={16} aria-hidden="true" />
            <span>{t("dashboard.quickActionAdvisory")}</span>
          </Link>
        </div>
      </section>

      {errorMsg && (
        <div className="smart-alert error" role="alert">
          <span>{t("common.error")}: {errorMsg}</span>
        </div>
      )}

      {/* 4 KPI Summary Cards */}
      <section className="kpi-grid" aria-label="Key Agricultural Metrics">
        <div className="kpi-card">
          <div className="kpi-top">
            <span>{t("dashboard.kpiLocation")}</span>
            <MapPin size={15} color="#1f6a46" aria-hidden="true" />
          </div>
          <div className="kpi-value">{locationDisplay}</div>
          <div className="kpi-meta tabular-nums">
            {locationMode === "gps" ? t("weather.gpsMode") : t("weather.districtMode")} ·{" "}
            {farmerInput.land_area_acres} {t("common.acres")}
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>{t("dashboard.kpiTopCrop")}</span>
            <Sprout size={15} color="#1f6a46" aria-hidden="true" />
          </div>
          <div className="kpi-value">{topCrop ? pickLang(topCrop.name, language) : "—"}</div>
          <div className="kpi-meta tabular-nums">
            {topCrop ? `${t("dashboard.suitability")}: ${topCrop.suitability_pct}%` : t("common.loading")}
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>{t("dashboard.kpiEstRevenue")}</span>
            <IndianRupee size={15} color="#1f6a46" aria-hidden="true" />
          </div>
          <div className="kpi-value tabular-nums">
            {topCrop ? `${fmtInr(topCrop.revenue_min_inr)} – ${fmtInr(topCrop.revenue_max_inr)}` : "—"}
          </div>
          <div className="kpi-meta">{farmerInput.season}</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>{t("dashboard.kpiRainWindow")}</span>
            <CloudRain size={15} color="#0369a1" aria-hidden="true" />
          </div>
          <div className="kpi-value" style={{ fontSize: "1.02rem" }}>
            {pickLang(weatherMeta.rainWindowBilingual, language)}
          </div>
          <div className="kpi-meta tabular-nums">
            {t("input.rainProb5d")}: {farmerInput.rain_probability_next_5d}%
          </div>
        </div>
      </section>

      {/* Quick Access Policy Links */}
      <div className="quick-actions-bar">
        <Link to="/schemes" className="btn btn-outline" style={{ fontSize: "0.84rem" }}>
          <Landmark size={15} aria-hidden="true" />
          <span>{t("dashboard.quickActionSchemes")}</span>
        </Link>
        <Link to="/loans" className="btn btn-outline" style={{ fontSize: "0.84rem" }}>
          <Banknote size={15} aria-hidden="true" />
          <span>{t("dashboard.quickActionLoans")}</span>
        </Link>
      </div>

      {/* Live Weather Intelligence & 7-Day Forecast */}
      <WeatherOverviewPanel />

      {/* Farm & Weather Input Studio */}
      <FarmerInputPanel />

      {/* Top 5 Ranked Crops */}
      <TopCropCards />

      {/* Comparison Chart & Matrix */}
      <QuickComparisonChart />
    </div>
  );
}
