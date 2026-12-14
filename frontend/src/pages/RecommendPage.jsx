import React from "react";
import { Cpu } from "lucide-react";
import { useApp } from "../context/AppContext";
import FarmerInputPanel from "../components/FarmerInputPanel";
import TopCropCards from "../components/TopCropCards";
import QuickComparisonChart from "../components/QuickComparisonChart";

export default function RecommendPage() {
  const { t, recommendation } = useApp();
  const comparison = recommendation?.model_info?.model_comparison;

  return (
    <div className="main-container">
      <section className="page-header-card">
        <div>
          <h1>{t("nav.recommend")}</h1>
          <p>{t("input.sectionSubtitle")}</p>
        </div>
        {recommendation?.model_info && (
          <span className="pill-badge" style={{ background: "#ffffff", color: "#0d261a" }}>
            <Cpu size={14} aria-hidden="true" />
            <span>{t("dashboard.mlBadge")}</span>
          </span>
        )}
      </section>

      <FarmerInputPanel />

      {comparison && (
        <section className="card" aria-label="ML Model Benchmark Comparison">
          <div className="section-heading">
            <h2>
              <Cpu size={19} color="#1f6a46" aria-hidden="true" />
              <span>Model Evaluation Benchmark (2,200 Samples · 22 Crops)</span>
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

      <TopCropCards />
      <QuickComparisonChart />
    </div>
  );
}
