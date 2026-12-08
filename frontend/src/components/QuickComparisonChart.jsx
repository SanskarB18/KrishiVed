import React from "react";
import { BarChart3 } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useApp } from "../context/AppContext";
import { pickLang } from "../i18n";

function fmtInr(n) {
  return `₹${Number(n).toLocaleString("en-IN")}`;
}

export default function QuickComparisonChart() {
  const { language, t, recommendation } = useApp();
  const crops = recommendation?.top_crops || [];

  if (!crops.length) return null;

  const chartData = crops.map((c) => ({
    name: pickLang(c.name, language),
    suitability: c.suitability_pct,
    fertHundreds: Math.round(c.fertilizer_cost_inr / 100),
    waterAvg: Math.round((c.water_mm_min + c.water_mm_max) / 20),
  }));

  return (
    <section className="card" aria-labelledby="comparison-heading">
      <div className="section-heading">
        <div>
          <h2 id="comparison-heading">
            <BarChart3 size={22} color="#14365d" aria-hidden="true" />
            <span>{t("dashboard.comparisonTitle")}</span>
          </h2>
          <p className="section-subtitle">{t("dashboard.comparisonSubtitle")}</p>
        </div>
      </div>

      {/* Visual Comparative Bar Chart */}
      <div style={{ marginBlockEnd: "1.5rem" }}>
        <p style={{ margin: "0 0 0.65rem", fontWeight: 700, fontSize: "0.9rem", color: "#374151" }}>
          {t("dashboard.chartMetricLabel")}
        </p>
        <div style={{ width: "100%", height: 270 }}>
          <ResponsiveContainer>
            <BarChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#1f2937" }} />
              <YAxis tick={{ fontSize: 12, fill: "#1f2937" }} />
              <Tooltip />
              <Legend />
              <Bar
                dataKey="suitability"
                name={`${t("dashboard.table.suitability")}`}
                fill="#16a34a"
                radius={[6, 6, 0, 0]}
              />
              <Bar
                dataKey="fertHundreds"
                name={`${t("dashboard.table.fertilizerCost")} (×₹100)`}
                fill="#1d4ed8"
                radius={[6, 6, 0, 0]}
              />
              <Bar
                dataKey="waterAvg"
                name={`${t("dashboard.table.waterReq")} (cm)`}
                fill="#d97706"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 6-Parameter Comparative Matrix Table */}
      <div
        tabIndex={0}
        role="region"
        aria-labelledby="comparison-heading"
        className="table-wrapper"
      >
        <table className="data-table">
          <thead>
            <tr>
              <th>{t("dashboard.table.parameter")}</th>
              {crops.map((c) => (
                <th key={c.crop_key}>
                  {t("dashboard.rank")} {c.rank} ({pickLang(c.name, language)})
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">{t("dashboard.table.suitability")}</th>
              {crops.map((c) => (
                <td key={c.crop_key} style={{ fontWeight: 800, color: "#15803d" }}>
                  {c.suitability_pct}%
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row">{t("dashboard.table.revenueRange")}</th>
              {crops.map((c) => (
                <td key={c.crop_key}>
                  {fmtInr(c.revenue_min_inr)} – {fmtInr(c.revenue_max_inr)}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row">{t("dashboard.table.waterReq")}</th>
              {crops.map((c) => (
                <td key={c.crop_key}>
                  {c.water_mm_min} – {c.water_mm_max} mm
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row">{t("dashboard.table.duration")}</th>
              {crops.map((c) => (
                <td key={c.crop_key}>
                  {c.duration_days_min} – {c.duration_days_max} {t("dashboard.table.days")}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row">{t("dashboard.table.fertilizerCost")}</th>
              {crops.map((c) => (
                <td key={c.crop_key} style={{ fontWeight: 700 }}>
                  {fmtInr(c.fertilizer_cost_inr)}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row">{t("dashboard.table.riskLevel")}</th>
              {crops.map((c) => (
                <td key={c.crop_key}>{pickLang(c.risk_level, language)}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}
