import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  AlertTriangle,
  ArrowLeft,
  BrainCircuit,
  CalendarRange,
  CheckCircle2,
  Droplets,
  FlaskConical,
  Leaf,
  ShieldAlert,
  Store,
  ThumbsUp,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useApp } from "../context/AppContext";
import { pickLang } from "../i18n";
import CropIllustration from "../components/CropIllustration";
import InfoTooltip from "../components/InfoTooltip";

function fmtInr(n) {
  return `₹${Number(n).toLocaleString("en-IN")}`;
}

export default function CropAdvisoryPage() {
  const { cropKey } = useParams();
  const navigate = useNavigate();
  const {
    language,
    t,
    farmerInput,
    weatherMeta,
    recommendation,
    advisoryData,
    loadingAdvisory,
    fetchAdvisory,
    irrigationOverride,
    setIrrigationOverride,
  } = useApp();

  const [selectedMethod, setSelectedMethod] = useState(
    irrigationOverride || farmerInput.irrigation_method || "Drip"
  );

  useEffect(() => {
    const target = cropKey || "soybean";
    fetchAdvisory(target, selectedMethod);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cropKey, farmerInput]);

  const handleMethodChange = (method) => {
    setSelectedMethod(method);
    setIrrigationOverride(method);
    fetchAdvisory(cropKey || "soybean", method);
  };

  if (loadingAdvisory && !advisoryData) {
    return (
      <div className="main-container">
        <div className="card" style={{ display: "grid", gap: "0.75rem" }}>
          <div className="skeleton-line" style={{ width: "40%", height: 26 }} />
          <div className="skeleton-line" style={{ width: "75%" }} />
          <div className="skeleton-line" style={{ width: "60%" }} />
        </div>
      </div>
    );
  }

  if (!advisoryData) {
    return (
      <div className="main-container">
        <div className="card">{t("common.error")}</div>
      </div>
    );
  }

  const top5 = recommendation?.top_crops || [];
  const water = advisoryData.water_management;
  const fert = advisoryData.fertilizer_intelligence;
  const mkt = advisoryData.market_intelligence;
  const xai = advisoryData.suitability_analysis;

  const shapChartData = (xai.shap_contributions || []).map((item) => ({
    feature: pickLang(item.label, language),
    shapPct: item.shap_pct,
    inputVal: item.input_value,
  }));

  const stageWaterChart = (water.irrigation_planner?.schedule || []).map((s) => ({
    stage: pickLang(s.stage, language).split("(")[0].trim(),
    liters: s.liters_acre_day,
  }));

  const locationDisplay = pickLang(weatherMeta.locationLabel, language) || farmerInput.district;

  return (
    <div className="main-container">
      {/* Top Navigation & Crop Switcher */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.75rem",
        }}
      >
        <Link to="/" className="btn btn-outline">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>{t("advisory.backToDashboard")}</span>
        </Link>

        {top5.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.4rem" }}>
            <span style={{ fontSize: "0.84rem", fontWeight: 700, color: "var(--slate-600)" }}>
              {t("advisory.selectOtherTopCrop")}
            </span>
            {top5.map((c) => (
              <button
                key={c.crop_key}
                type="button"
                className={`btn ${c.crop_key === advisoryData.crop_key ? "btn-primary" : "btn-secondary"}`}
                style={{ minBlockSize: "36px", padding: "0.32rem 0.72rem", fontSize: "0.82rem" }}
                onClick={() => navigate(`/advisory/${c.crop_key}`)}
              >
                {pickLang(c.name, language)} ({c.suitability_pct}%)
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Crop Advisory Header */}
      <section className="page-header-card">
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <CropIllustration cropKey={advisoryData.crop_key} color={advisoryData.color} size={64} />
          <div>
            <h1>{pickLang(advisoryData.name, language)}</h1>
            <p className="tabular-nums">
              {t("advisory.durationBadge")}: {advisoryData.duration_days[0]}–{advisoryData.duration_days[1]}{" "}
              {t("advisory.days")} · {farmerInput.land_area_acres} {t("common.acres")} · {locationDisplay}
            </p>
          </div>
        </div>
        <span className="suitability-pill high tabular-nums" style={{ fontSize: "1rem", padding: "0.55rem 1.05rem" }}>
          {t("dashboard.suitability")}: {xai.suitability_pct}%
        </span>
      </section>

      {/* Module Quick Jump Bar */}
      <nav className="jump-nav" aria-label={t("advisory.jumpNavLabel")}>
        <a href="#mod-timeline" className="jump-link">{t("advisory.mod1Title")}</a>
        <a href="#mod-xai" className="jump-link">{t("advisory.mod2Title")}</a>
        <a href="#mod-water" className="jump-link">{t("advisory.mod3Title")}</a>
        <a href="#mod-fertilizer" className="jump-link">{t("advisory.mod4Title")}</a>
        <a href="#mod-market" className="jump-link">{t("advisory.mod5Title")}</a>
        <a href="#mod-advantages" className="jump-link">{t("advisory.mod6Title")}</a>
        <a href="#mod-risks" className="jump-link">{t("advisory.mod7Title")}</a>
      </nav>

      {/* MODULE 1: CROP TIMELINE */}
      <section className="card" id="mod-timeline" aria-labelledby="mod1-heading">
        <div className="section-heading">
          <div>
            <h2 id="mod1-heading">
              <CalendarRange size={20} color="#1f6a46" aria-hidden="true" />
              <span>{t("advisory.mod1Title")}</span>
            </h2>
            <p className="section-subtitle">{t("advisory.mod1Sub")}</p>
          </div>
        </div>

        <div className="timeline-track">
          {advisoryData.crop_timeline.map((step, idx) => (
            <div key={step.stage_id} className="timeline-step">
              <span className="timeline-step-day tabular-nums">
                {idx + 1}. {language === "mr" ? step.day_range_mr : step.day_range}
              </span>
              <h3 style={{ margin: "0 0 0.3rem", fontSize: "0.97rem", color: "var(--slate-900)" }}>
                {pickLang(step.name, language)}
              </h3>
              <p style={{ margin: 0, fontSize: "0.83rem", color: "var(--slate-700)" }}>
                {pickLang(step.tip, language)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* MODULE 2: SUITABILITY ANALYSIS (XAI) */}
      <section className="card" id="mod-xai" aria-labelledby="mod2-heading">
        <div className="section-heading">
          <div>
            <h2 id="mod2-heading">
              <BrainCircuit size={20} color="#1f6a46" aria-hidden="true" />
              <span>{t("advisory.mod2Title")}</span>
              <InfoTooltip text={t("advisory.shapTooltipHint")} />
            </h2>
            <p className="section-subtitle">{t("advisory.mod2Sub")}</p>
          </div>
          <span className="pill-badge tabular-nums">
            {t("advisory.shapBase")}: {xai.base_probability_pct}% → {t("advisory.shapFinal")}: {xai.ml_probability_pct}%
          </span>
        </div>

        <div className="input-grid-two">
          <div style={{ display: "grid", gap: "0.7rem" }}>
            {xai.reasons.map((r, i) => (
              <div
                key={i}
                style={{
                  padding: "0.85rem 1rem",
                  borderRadius: "10px",
                  background: r.status === "caution" ? "var(--amber-50)" : "var(--forest-50)",
                  border: `1px solid ${r.status === "caution" ? "#fde68a" : "#bbf7d0"}`,
                }}
              >
                <div style={{ fontWeight: 700, fontSize: "0.84rem", color: "var(--slate-900)" }}>
                  {pickLang(r.axis, language)}
                </div>
                <div style={{ fontSize: "0.89rem", color: "var(--slate-700)", marginTop: "0.18rem" }}>
                  {pickLang(r.text, language)}
                </div>
              </div>
            ))}
          </div>

          <div>
            <h3 style={{ margin: "0 0 0.5rem", fontSize: "0.94rem", color: "var(--slate-900)" }}>
              {t("advisory.shapTitle")}
            </h3>
            <div style={{ width: "100%", height: 280 }}>
              <ResponsiveContainer>
                <BarChart data={shapChartData} layout="vertical" margin={{ top: 4, right: 20, left: 16, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5ebe7" />
                  <XAxis type="number" unit="%" tick={{ fontSize: 11, fill: "#526158" }} />
                  <YAxis type="category" dataKey="feature" width={140} tick={{ fontSize: 11, fill: "#334139" }} />
                  <Tooltip
                    formatter={(val) => [`${val > 0 ? "+" : ""}${val}%`, "SHAP"]}
                    contentStyle={{ borderRadius: "10px", border: "1px solid #dfe6e1", fontSize: "0.84rem" }}
                  />
                  <Bar dataKey="shapPct" radius={[0, 4, 4, 0]}>
                    {shapChartData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.shapPct >= 0 ? "#1f6a46" : "#b91c1c"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* MODULE 3: WATER MANAGEMENT */}
      <section className="card" id="mod-water" aria-labelledby="mod3-heading">
        <div className="section-heading">
          <div>
            <h2 id="mod3-heading">
              <Droplets size={20} color="#0369a1" aria-hidden="true" />
              <span>{t("advisory.mod3Title")}</span>
              <InfoTooltip text={t("advisory.etoTooltip")} />
            </h2>
            <p className="section-subtitle">{t("advisory.mod3Sub")}</p>
          </div>
          <span className="pill-badge tabular-nums">
            {t("advisory.etoLabel")}: {water.eto_mm_day} mm/day
          </span>
        </div>

        <div className="metrics-grid" style={{ marginBlockEnd: "1.2rem" }}>
          <div className="metric-box">
            <div className="metric-label">{t("advisory.seasonalWater")}</div>
            <div className="metric-value tabular-nums">{water.seasonal_requirement_mm} mm</div>
            <div style={{ fontSize: "0.8rem", color: "var(--slate-600)" }}>{water.seasonal_range_mm}</div>
          </div>
          <div className="metric-box">
            <div className="metric-label">{t("advisory.dailyWater")}</div>
            <div className="metric-value tabular-nums">
              {water.daily_average_liters_per_acre.toLocaleString("en-IN")} L
            </div>
            <div style={{ fontSize: "0.8rem", color: "var(--slate-600)" }}>{t("advisory.litersAcreDay")}</div>
          </div>
          <div className="metric-box">
            <div className="metric-label">{t("advisory.weeklyWater")}</div>
            <div className="metric-value tabular-nums">
              {water.weekly_requirement_liters_per_acre.toLocaleString("en-IN")} L
            </div>
            <div style={{ fontSize: "0.8rem", color: "var(--slate-600)" }}>{t("advisory.litersAcreWeek")}</div>
          </div>
          <div className="metric-box" style={{ background: "var(--sky-50)", borderColor: "#bae6fd" }}>
            <div className="metric-label" style={{ color: "var(--sky-700)" }}>{t("advisory.rainExpected")}</div>
            <div className="metric-value" style={{ fontSize: "1rem", color: "#0c4a6e" }}>
              {pickLang(water.rain_expected_forecast, language)}
            </div>
          </div>
        </div>

        {/* Stage Water Demand Chart */}
        {stageWaterChart.length > 0 && (
          <div style={{ marginBlockEnd: "1.25rem" }}>
            <h3 style={{ margin: "0 0 0.5rem", fontSize: "0.94rem", color: "var(--slate-900)" }}>
              {t("advisory.stageWaterChartTitle")}
            </h3>
            <div style={{ width: "100%", height: 220 }}>
              <ResponsiveContainer>
                <BarChart data={stageWaterChart} margin={{ top: 6, right: 16, left: 0, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5ebe7" />
                  <XAxis dataKey="stage" tick={{ fontSize: 11, fill: "#334139" }} />
                  <YAxis tick={{ fontSize: 11, fill: "#526158" }} />
                  <Tooltip
                    formatter={(v) => [`${Number(v).toLocaleString("en-IN")} L/acre/day`, t("advisory.demandCol")]}
                    contentStyle={{ borderRadius: "10px", border: "1px solid #dfe6e1", fontSize: "0.84rem" }}
                  />
                  <Bar dataKey="liters" fill="#0369a1" radius={[5, 5, 0, 0]} barSize={38} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Interactive Irrigation Planner */}
        <div style={{ marginBlockEnd: "1.25rem" }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "0.75rem",
              marginBlockEnd: "0.75rem",
            }}
          >
            <h3 style={{ margin: 0, fontSize: "1rem", color: "var(--slate-900)" }}>
              {t("advisory.irrigationPlanner")} ({t("advisory.efficiency")}: {water.irrigation_planner.efficiency_pct}%)
            </h3>
            <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", flexWrap: "wrap" }}>
              <span style={{ fontSize: "0.84rem", fontWeight: 600 }}>{t("advisory.selectMethod")}:</span>
              {["Drip", "Sprinkler", "Flood"].map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`btn ${selectedMethod === m ? "btn-primary" : "btn-secondary"}`}
                  style={{ minBlockSize: "38px", padding: "0.35rem 0.8rem", fontSize: "0.84rem" }}
                  onClick={() => handleMethodChange(m)}
                >
                  {t(`input.irrigationMethods.${m}`)}
                </button>
              ))}
            </div>
          </div>

          <div
            tabIndex={0}
            role="region"
            aria-label={t("advisory.irrigationPlanner")}
            className="table-wrapper"
            style={{ marginBlockEnd: "0.9rem" }}
          >
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t("advisory.stageCol")}</th>
                  <th>{t("advisory.kcCol")}</th>
                  <th>
                    {t("advisory.demandCol")} ({t("advisory.litersAcre")})
                  </th>
                  <th>{t("advisory.freqCol")}</th>
                  <th>{t("advisory.durCol")}</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {water.irrigation_planner.schedule.map((row, idx) => (
                  <tr key={idx}>
                    <th scope="row">{pickLang(row.stage, language)}</th>
                    <td>{row.kc}</td>
                    <td>
                      {row.liters_acre_day.toLocaleString("en-IN")} L ({row.etc_mm_day} mm)
                    </td>
                    <td>{pickLang(row.frequency, language)}</td>
                    <td>{pickLang(row.duration, language)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="metrics-grid tabular-nums">
            <div className="metric-box">
              <div className="metric-label">{t("advisory.electricityCost")}</div>
              <div className="metric-value">
                {fmtInr(water.irrigation_planner.cost_breakdown.electricity_pumping_per_acre_inr)}
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-label">{t("advisory.laborCost")}</div>
              <div className="metric-value">
                {fmtInr(water.irrigation_planner.cost_breakdown.labor_per_acre_inr)}
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-label">{t("advisory.perAcreTotal")}</div>
              <div className="metric-value">
                {fmtInr(water.irrigation_planner.cost_breakdown.total_per_acre_inr)}
              </div>
            </div>
            <div className="metric-box" style={{ background: "var(--forest-50)", borderColor: "#bbf7d0" }}>
              <div className="metric-label">
                {t("advisory.farmTotal")} ({farmerInput.land_area_acres} {t("common.acres")})
              </div>
              <div className="metric-value" style={{ color: "var(--forest-800)" }}>
                {fmtInr(water.irrigation_planner.cost_breakdown.total_farm_inr)}
              </div>
            </div>
          </div>
        </div>

        {/* Water Conservation Sub-Section */}
        <h3 style={{ margin: "1rem 0 0.6rem", fontSize: "1rem", color: "var(--forest-900)" }}>
          {t("advisory.conservationTitle")}
        </h3>
        <div className="input-grid-two">
          <div className="metric-box">
            <h4 style={{ margin: "0 0 0.6rem", color: "var(--slate-900)" }}>{t("advisory.rainwaterHarvesting")}</h4>
            <ul style={{ margin: 0, paddingInlineStart: "1.15rem", display: "grid", gap: "0.45rem", fontSize: "0.87rem" }}>
              {water.conservation.rainwater_harvesting.map((tip, i) => (
                <li key={i}>
                  <strong>{pickLang(tip.title, language)}:</strong> {pickLang(tip.detail, language)}
                </li>
              ))}
            </ul>
          </div>
          <div className="metric-box">
            <h4 style={{ margin: "0 0 0.6rem", color: "var(--forest-900)" }}>{t("advisory.waterSaving")}</h4>
            <ul style={{ margin: 0, paddingInlineStart: "1.15rem", display: "grid", gap: "0.45rem", fontSize: "0.87rem" }}>
              {water.conservation.water_saving_practices.map((tip, i) => (
                <li key={i}>
                  <strong>{pickLang(tip.title, language)}:</strong> {pickLang(tip.detail, language)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* MODULE 4: FERTILIZER INTELLIGENCE */}
      <section className="card" id="mod-fertilizer" aria-labelledby="mod4-heading">
        <div className="section-heading">
          <div>
            <h2 id="mod4-heading">
              <FlaskConical size={20} color="#1f6a46" aria-hidden="true" />
              <span>{t("advisory.mod4Title")}</span>
            </h2>
            <p className="section-subtitle">{t("advisory.mod4Sub")}</p>
          </div>
          <span className="pill-badge tabular-nums">
            {t("advisory.npkGapLabel")}: N={fert.npk_gap_kg_per_acre.N} · P={fert.npk_gap_kg_per_acre.P} · K=
            {fert.npk_gap_kg_per_acre.K}
          </span>
        </div>

        {/* Smart Weather Alert Banner */}
        <div
          className={`smart-alert ${fert.smart_weather_alert.active ? "warning" : "safe"}`}
          role="status"
          style={{ marginBlockEnd: "1.1rem" }}
        >
          {fert.smart_weather_alert.active ? (
            <AlertTriangle size={22} style={{ flexShrink: 0, marginTop: "2px" }} aria-hidden="true" />
          ) : (
            <CheckCircle2 size={22} style={{ flexShrink: 0, marginTop: "2px" }} aria-hidden="true" />
          )}
          <span>{pickLang(fert.smart_weather_alert.message, language)}</span>
        </div>

        <h3 style={{ margin: "0 0 0.6rem", fontSize: "0.98rem", color: "var(--slate-900)" }}>
          {t("advisory.chemicalTitle")}
        </h3>
        <div
          tabIndex={0}
          role="region"
          aria-label={t("advisory.chemicalTitle")}
          className="table-wrapper"
          style={{ marginBlockEnd: "1rem" }}
        >
          <table className="data-table">
            <thead>
              <tr>
                <th>Fertilizer</th>
                <th>{t("advisory.dosageAcre")}</th>
                <th>
                  {t("advisory.farmTotalKg")} ({fert.land_area_acres} {t("common.acres")})
                </th>
                <th>{t("advisory.costAcre")}</th>
                <th>{t("advisory.costFarm")}</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {fert.products.map((prod) => (
                <tr key={prod.id}>
                  <th scope="row">
                    <div>{pickLang(prod.name, language)}</div>
                    <div style={{ fontSize: "0.78rem", fontWeight: 500, color: "var(--slate-600)" }}>
                      {pickLang(prod.purpose, language)}
                    </div>
                  </th>
                  <td style={{ fontWeight: 700 }}>{prod.dosage_kg_per_acre} kg</td>
                  <td>{prod.total_kg_for_farm} kg</td>
                  <td>{fmtInr(prod.cost_per_acre_inr)}</td>
                  <td style={{ fontWeight: 700 }}>{fmtInr(prod.total_cost_inr)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="metric-box" style={{ background: "var(--forest-50)", borderColor: "#bbf7d0", marginBlockEnd: "1.15rem" }}>
          <div className="metric-label">{t("advisory.totalFertBudget")}</div>
          <div className="metric-value tabular-nums" style={{ color: "var(--forest-800)" }}>
            {fmtInr(fert.total_farm_cost_inr)} ({fmtInr(fert.total_cost_per_acre_inr)} / {t("common.perAcre")})
          </div>
        </div>

        <h3 style={{ margin: "0 0 0.6rem", fontSize: "0.98rem", color: "var(--slate-900)" }}>
          {t("advisory.scheduleTitle")}
        </h3>
        <div className="metrics-grid" style={{ marginBlockEnd: "1.2rem" }}>
          {fert.application_schedule.map((st) => (
            <div key={st.stage} className="metric-box">
              <div style={{ fontWeight: 800, color: "var(--forest-900)", marginBlockEnd: "0.25rem" }}>
                {pickLang(st.title, language)}
              </div>
              <div style={{ fontSize: "0.82rem", color: "var(--slate-600)", marginBlockEnd: "0.5rem" }}>
                {pickLang(st.timing, language)}
              </div>
              <ul style={{ margin: 0, paddingInlineStart: "1.1rem", fontSize: "0.87rem" }} className="tabular-nums">
                {st.doses.map((d, idx) => (
                  <li key={idx}>
                    <strong>{pickLang(d.product, language)}:</strong> {d.kg_per_acre} kg/acre
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <h3 style={{ margin: "0 0 0.6rem", fontSize: "0.98rem", color: "var(--forest-900)" }}>
          <Leaf size={16} style={{ verticalAlign: "text-bottom" }} aria-hidden="true" />{" "}
          {t("advisory.organicTitle")}
        </h3>
        <div className="metrics-grid">
          {fert.organic_options.map((org, idx) => (
            <div key={idx} className="metric-box">
              <div style={{ fontWeight: 700, color: "var(--slate-900)" }}>{pickLang(org.name, language)}</div>
              <div className="pill-badge" style={{ marginBlock: "0.35rem" }}>
                {pickLang(org.dosage, language)}
              </div>
              <div style={{ fontSize: "0.84rem", color: "var(--slate-700)" }}>{pickLang(org.benefit, language)}</div>
            </div>
          ))}
        </div>
      </section>

      {/* MODULE 5: MARKET INTELLIGENCE */}
      <section className="card" id="mod-market" aria-labelledby="mod5-heading">
        <div className="section-heading">
          <div>
            <h2 id="mod5-heading">
              <Store size={20} color="#b45309" aria-hidden="true" />
              <span>{t("advisory.mod5Title")}</span>
            </h2>
            <p className="section-subtitle">{t("advisory.mod5Sub")}</p>
          </div>
          <span className="pill-badge">{mkt.recommended_market.data_source}</span>
        </div>

        <div className="metrics-grid" style={{ marginBlockEnd: "1.1rem" }}>
          <div className="metric-box">
            <div className="metric-label">{t("advisory.nearestMandi")}</div>
            <div className="metric-value" style={{ fontSize: "1rem" }}>
              {pickLang(mkt.recommended_market.name, language)}
            </div>
            <div style={{ fontSize: "0.8rem", color: "var(--slate-600)" }} className="tabular-nums">
              {t("advisory.distance")}: {mkt.recommended_market.distance_km} km
            </div>
          </div>
          <div className="metric-box">
            <div className="metric-label">{t("advisory.currentPrice")}</div>
            <div className="metric-value tabular-nums">
              {fmtInr(mkt.current_price_per_quintal_inr)} / {t("common.quintal")}
            </div>
          </div>
          <div className="metric-box" style={{ background: "var(--amber-50)", borderColor: "#fde68a" }}>
            <div className="metric-label">{t("advisory.aiFuturePrice")}</div>
            <div className="metric-value tabular-nums" style={{ color: "#92400e" }}>
              {fmtInr(mkt.ai_predicted_price_range.min_inr)} – {fmtInr(mkt.ai_predicted_price_range.max_inr)} /{" "}
              {t("common.quintal")}
            </div>
          </div>
          <div className="metric-box" style={{ background: "var(--forest-50)", borderColor: "#bbf7d0" }}>
            <div className="metric-label">{t("advisory.grossRevenue")}</div>
            <div className="metric-value tabular-nums" style={{ color: "var(--forest-800)" }}>
              {fmtInr(mkt.estimated_gross_revenue.min_inr)} – {fmtInr(mkt.estimated_gross_revenue.max_inr)}
            </div>
            <div style={{ fontSize: "0.78rem", color: "var(--slate-600)" }} className="tabular-nums">
              {t("advisory.yieldBasis")}: {mkt.estimated_gross_revenue.yield_range_q_per_acre[0]}–
              {mkt.estimated_gross_revenue.yield_range_q_per_acre[1]} {t("advisory.quintalAcre")} ×{" "}
              {mkt.estimated_gross_revenue.land_area_acres} {t("common.acres")}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginBlockEnd: "1rem" }}>
          <div className="pill-badge">
            <strong>{t("advisory.bestMonths")}:</strong>{" "}
            {pickLang(mkt.best_selling_months, language).join(", ")}
          </div>
          <div className="pill-badge">
            <strong>{t("advisory.demandTrend")}:</strong> {pickLang(mkt.demand_trend, language)}
          </div>
        </div>

        <h3 style={{ margin: "0 0 0.5rem", fontSize: "0.94rem", color: "var(--slate-900)" }}>
          {t("advisory.historicalChart")}
        </h3>
        <div style={{ width: "100%", height: 265, marginBlockEnd: "1rem" }}>
          <ResponsiveContainer>
            <AreaChart data={mkt.historical_prices} margin={{ top: 8, right: 16, left: 4, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5ebe7" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#526158" }} />
              <YAxis tick={{ fontSize: 11, fill: "#526158" }} />
              <Tooltip
                contentStyle={{ borderRadius: "10px", border: "1px solid #dfe6e1", fontSize: "0.84rem" }}
              />
              <Legend wrapperStyle={{ fontSize: "0.82rem" }} />
              <Area type="monotone" dataKey="max_price" name={t("advisory.maxPrice")} stroke="#94a3b8" fill="#e2e8f0" />
              <Area
                type="monotone"
                dataKey="modal_price"
                name={t("advisory.modalPrice")}
                stroke="#1f6a46"
                fill="#bbf7d0"
                strokeWidth={2.4}
              />
              <Area type="monotone" dataKey="min_price" name={t("advisory.minPrice")} stroke="#b45309" fill="transparent" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="info-callout">{pickLang(mkt.net_profit_omission_note, language)}</div>
      </section>

      {/* MODULE 6: CROP ADVANTAGES */}
      <section
        className="card"
        id="mod-advantages"
        aria-labelledby="mod6-heading"
        style={{ borderColor: "#bbf7d0", background: "#fbfefc" }}
      >
        <div className="section-heading">
          <div>
            <h2 id="mod6-heading">
              <ThumbsUp size={20} color="#1f6a46" aria-hidden="true" />
              <span>{t("advisory.mod6Title")}</span>
            </h2>
            <p className="section-subtitle">{t("advisory.mod6Sub")}</p>
          </div>
        </div>
        <div className="input-grid-two">
          {advisoryData.crop_advantages.map((adv) => (
            <div key={adv.key} className="metric-box" style={{ background: "#ffffff", borderColor: "#bbf7d0" }}>
              <div style={{ fontWeight: 700, color: "var(--forest-900)", marginBlockEnd: "0.3rem" }}>
                {pickLang(adv.title, language)}
              </div>
              <div style={{ fontSize: "0.89rem", color: "var(--slate-700)" }}>
                {pickLang(adv.detail, language)}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* MODULE 7: RISKS & LIMITATIONS INVOLVED */}
      <section
        className="card"
        id="mod-risks"
        aria-labelledby="mod7-heading"
        style={{ borderColor: "#fde68a", background: "#fffef9" }}
      >
        <div className="section-heading">
          <div>
            <h2 id="mod7-heading">
              <ShieldAlert size={20} color="#b45309" aria-hidden="true" />
              <span>{t("advisory.mod7Title")}</span>
            </h2>
            <p className="section-subtitle">{t("advisory.mod7Sub")}</p>
          </div>
        </div>
        <div className="input-grid-two">
          {advisoryData.risks_and_limitations.map((risk) => (
            <div key={risk.key} className="metric-box" style={{ background: "#ffffff", borderColor: "#fde68a" }}>
              <div style={{ fontWeight: 700, color: "#92400e", marginBlockEnd: "0.3rem" }}>
                {pickLang(risk.title, language)}
              </div>
              <div style={{ fontSize: "0.89rem", color: "var(--slate-700)" }}>
                {pickLang(risk.detail, language)}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
