import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Award, Cpu } from "lucide-react";
import { useApp } from "../context/AppContext";
import { pickLang } from "../i18n";
import CropIllustration from "./CropIllustration";

function fmtInr(n) {
  return `₹${Number(n).toLocaleString("en-IN")}`;
}

export default function TopCropCards() {
  const { language, t, recommendation, loadingRec } = useApp();
  const crops = recommendation?.top_crops || [];

  return (
    <section className="card" aria-labelledby="top5-heading">
      <div className="section-heading">
        <div>
          <h2 id="top5-heading">
            <Award size={20} color="#1f6a46" aria-hidden="true" />
            <span>{t("dashboard.top5Title")}</span>
          </h2>
          <p className="section-subtitle">{t("dashboard.top5Subtitle")}</p>
        </div>
        {recommendation?.model_info && (
          <span className="pill-badge tabular-nums">
            <Cpu size={14} aria-hidden="true" />
            <span>
              {t("dashboard.mlBadge")} · {recommendation.model_info.test_accuracy_pct}%
            </span>
          </span>
        )}
      </div>

      {loadingRec && !crops.length ? (
        <div style={{ display: "grid", gap: "0.75rem" }}>
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="crop-rank-card">
              <div className="skeleton-line" style={{ width: 64, height: 28 }} />
              <div className="skeleton-line" style={{ width: 56, height: 56, borderRadius: 12 }} />
              <div style={{ display: "grid", gap: 6 }}>
                <div className="skeleton-line" style={{ width: "45%" }} />
                <div className="skeleton-line" style={{ width: "80%" }} />
              </div>
              <div className="skeleton-line" style={{ width: 120, height: 34 }} />
            </div>
          ))}
        </div>
      ) : (
        <div className="top5-list">
          {crops.map((crop) => (
            <Link key={crop.crop_key} to={`/advisory/${crop.crop_key}`} className="crop-rank-card">
              <span className={`rank-badge ${crop.rank === 1 ? "rank-1" : ""}`}>
                {t("dashboard.rank")} {crop.rank}
              </span>

              <CropIllustration cropKey={crop.crop_key} color={crop.color} size={56} />

              <div style={{ minInlineSize: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                  <span style={{ fontSize: "1.06rem", fontWeight: 800, color: "var(--slate-900)" }}>
                    {pickLang(crop.name, language)}
                  </span>
                  <span className="pill-badge tabular-nums">
                    {crop.duration_days_min}–{crop.duration_days_max} {t("dashboard.table.days")}
                  </span>
                  <span className="pill-badge tabular-nums" style={{ background: "var(--bg-surface-muted)" }}>
                    {fmtInr(crop.revenue_min_inr)} – {fmtInr(crop.revenue_max_inr)}
                  </span>
                </div>
                <p style={{ margin: "0.28rem 0 0", fontSize: "0.86rem", color: "var(--slate-600)" }}>
                  {pickLang(crop.short_reason, language)}
                </p>
              </div>

              <div
                className="crop-rank-card-action"
                style={{ display: "flex", alignItems: "center", gap: "0.8rem" }}
              >
                <span className={`suitability-pill tabular-nums ${crop.rank <= 3 ? "high" : "mid"}`}>
                  {t("dashboard.suitability")}: {crop.suitability_pct}%
                </span>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.25rem",
                    fontWeight: 700,
                    fontSize: "0.84rem",
                    color: "var(--forest-800)",
                  }}
                >
                  <span>{t("dashboard.viewAdvisory")}</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
