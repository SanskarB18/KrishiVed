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
    waterCm: Math.round((c.water_mm_min + c.water_mm_max) / 20),
  }));

  return (
    <section className="card" aria-labelledby="comparison-heading">
      <div className="section-heading">
        <div>
          <h2 id="comparison-heading">
            <BarChart3 size={20} color="#1f6a46" aria-hidden="true" />
            <span>{t("dashboard.comparisonTitle")}</span>
          </h2>
          <p className="section-subtitle">{t("dashboard.comparisonSubtitle")}</p>
        </div>
      </div>

      <div style={{ marginBlockEnd: "1.4rem" }}>
        <p style={{ margin: "0 0 0.6rem", fontWeight: 600, fontSize: "0.85rem", color: "var(--slate-600)" }}>
          {t("dashboard.chartMetricLabel")}
        </p>
        <div style={{ width: "100%", height: 270 }}>
          <ResponsiveContainer>
            <BarChart data={chartData} margin={{ top: 8, right: 16, left: -6, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5ebe7" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#334139" }} />
              <YAxis tick={{ fontSize: 12, fill: "#526158" }} />
              <Tooltip
                contentStyle={{
                  borderRadius: "10px",
                  border: "1px solid #dfe6e1",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                  fontSize: "0.84rem",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "0.82rem" }} />
              <Bar
                dataKey="suitability"
                name={t("dashboard.table.suitability")}
                fill="#1f6a46"
                radius={[5, 5, 0, 0]}
              />
              <Bar
                dataKey="fertHundreds"
                name={`${t("dashboard.table.fertilizerCost")} (×₹100)`}
                fill="#0369a1"
                radius={[5, 5, 0, 0]}
              />
              <Bar
                dataKey="waterCm"
                name={`${t("dashboard.table.waterReq")} (cm)`}
                fill="#b45309"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div tabIndex={0} role="region" aria-labelledby="comparison-heading" className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>{t("dashboard.table.parameter")}</th>
              {crops.map((c) => (
                <th key={c.crop_key}>
                  {t("dashboard.rank")} {c.rank} · {pickLang(c.name, language)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="tabular-nums">
            <tr>
              <th scope="row">{t("dashboard.table.suitability")}</th>
              {crops.map((c) => (
                <td key={c.crop_key} style={{ fontWeight: 800, color: "var(--forest-700)" }}>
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
