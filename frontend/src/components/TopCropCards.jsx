import React from "react";
import { Link } from "react-router-dom";
import { Award, ArrowRight, Cpu } from "lucide-react";
import { useApp } from "../context/AppContext";
import { pickLang } from "../i18n";
import CropIllustration from "./CropIllustration";

export default function TopCropCards() {
  const { language, t, recommendation } = useApp();
  const crops = recommendation?.top_crops || [];

  return (
    <section className="card" aria-labelledby="top5-heading">
      <div className="section-heading">
        <div>
          <h2 id="top5-heading">
            <Award size={22} color="#15803d" aria-hidden="true" />
            <span>{t("dashboard.top5Title")}</span>
          </h2>
          <p className="section-subtitle">{t("dashboard.top5Subtitle")}</p>
        </div>
        {recommendation?.model_info && (
          <span className="pill-badge">
            <Cpu size={14} aria-hidden="true" />
            <span>
              {t("dashboard.mlBadge")} · {recommendation.model_info.test_accuracy_pct}%
            </span>
          </span>
        )}
      </div>

      <div className="top5-list">
        {crops.map((crop) => (
          <Link
            key={crop.crop_key}
            to={`/advisory/${crop.crop_key}`}
            className="crop-rank-card"
          >
            <span className="rank-badge">
              {t("dashboard.rank")} {crop.rank}
            </span>

            <CropIllustration cropKey={crop.crop_key} color={crop.color} size={62} />

            <div style={{ minInlineSize: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                <span style={{ fontSize: "1.12rem", fontWeight: 800, color: "#0e2744" }}>
                  {crop.rank <= 3 ? (crop.rank === 1 ? "🥇 " : crop.rank === 2 ? "🥈 " : "🥉 ") : ""}
                  {pickLang(crop.name, language)}
                </span>
                <span className="pill-badge">
                  {crop.duration_days_min}–{crop.duration_days_max} {t("dashboard.table.days")}
                </span>
              </div>
              <p style={{ margin: "0.25rem 0 0", fontSize: "0.88rem", color: "#4b5563" }}>
                {pickLang(crop.short_reason, language)}
              </p>
            </div>

            <div className="crop-rank-card-action" style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <span className={`suitability-pill ${crop.rank <= 3 ? "high" : "mid"}`}>
                {t("dashboard.suitability")}: {crop.suitability_pct}%
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem", fontWeight: 700, fontSize: "0.85rem", color: "#15803d" }}>
                <span>{t("dashboard.viewAdvisory")}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
