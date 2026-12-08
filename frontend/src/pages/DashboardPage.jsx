import React from "react";
import { useApp } from "../context/AppContext";
import FarmerInputPanel from "../components/FarmerInputPanel";
import TopCropCards from "../components/TopCropCards";
import QuickComparisonChart from "../components/QuickComparisonChart";

export default function DashboardPage() {
  const { t, errorMsg } = useApp();

  return (
    <div className="main-container">
      <div className="hero-banner">
        <div>
          <h2>{t("brand.title")} — {t("brand.subtitle")}</h2>
          <p>{t("brand.tagline")}</p>
        </div>
      </div>

      {errorMsg && (
        <div className="smart-alert warning" role="alert">
          <span>{t("common.error")}: {errorMsg}</span>
        </div>
      )}

      <FarmerInputPanel />
      <TopCropCards />
      <QuickComparisonChart />
    </div>
  );
}
