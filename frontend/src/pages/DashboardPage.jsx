import React from "react";
import { Link } from "react-router-dom";
import {
  Banknote,
  BookOpenCheck,
  CloudRain,
  Cpu,
  IndianRupee,
  Landmark,
  MapPin,
  Sprout,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { pickLang } from "../i18n";
import FarmerInputPanel from "../components/FarmerInputPanel";
import TopCropCards from "../components/TopCropCards";
import QuickComparisonChart from "../components/QuickComparisonChart";

function fmtInr(n) {
  return `₹${Number(n).toLocaleString("en-IN")}`;
}

export default function DashboardPage() {
  const { language, t, farmerInput, weatherMeta, locationMode, recommendation, activeCropKey, errorMsg } = useApp();
  const topCrop = recommendation?.top_crops?.[0];
  const comparison = recommendation?.model_info?.model_comparison;
  const locationDisplay = pickLang(weatherMeta.locationLabel, language) || farmerInput.district;

  return (
    <div className="main-container">
      {/* Executive Header */}
      <section className="page-header-card">
        <div>
          <h1>{t("dashboard.welcomeTitle")}</h1>
          <p>{t("dashboard.welcomeSubtitle")}</p>
        </div>

        <div className="quick-actions-bar">
          <Link to={`/advisory/${topCrop?.crop_key || activeCropKey || "soybean"}`} className="btn btn-secondary">
            <BookOpenCheck size={16} aria-hidden="true" />
            <span>{t("dashboard.quickActionAdvisory")}</span>
          </Link>
          <Link to="/schemes" className="btn btn-outline">
            <Landmark size={15} aria-hidden="true" />
            <span>{t("dashboard.quickActionSchemes")}</span>
          </Link>
          <Link to="/loans" className="btn btn-outline">
            <Banknote size={15} aria-hidden="true" />
            <span>{t("dashboard.quickActionLoans")}</span>
          </Link>
        </div>
      </section>

      {errorMsg && (
        <div className="smart-alert error" role="alert">
          <span>{t("common.error")}: {errorMsg}</span>
        </div>
      )}

      {/* Compact 4 KPI Summary Strip */}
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

      {/* Farm, Soil & Weather Input Studio Directly Shown */}
      <FarmerInputPanel />

      {/* Top 5 Ranked Crops */}
      <TopCropCards />

      {/* Comparison Chart & Matrix */}
      <QuickComparisonChart />

      {/* ML Benchmark Strip */}
      {comparison && (
        <section className="card" aria-label={t("dashboard.benchmarkTitle")}>
          <div className="section-heading">
            <h2>
              <Cpu size={19} color="#1f6a46" aria-hidden="true" />
              <span>{t("dashboard.benchmarkTitle")}</span>
            </h2>
          </div>
          <div className="kpi-grid tabular-nums">
            {Object.entries(comparison).map(([modelName, scores]) => (
              <div
                key={modelName}
                className="metric-box"
                style={
                  modelName === "Random Forest"
                    ? { background: "var(--forest-50)", borderColor: "#86efac" }
                    : undefined
                }
              >
                <div className="metric-label">{modelName}</div>
                <div className="metric-value">{scores.test_accuracy}%</div>
                <div style={{ fontSize: "0.78rem", color: "var(--slate-600)" }}>
                  5-Fold CV: {scores.cv_5fold_accuracy}%
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
