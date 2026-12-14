import React, { useState } from "react";
import { CloudSun, MapPin, Navigation, RefreshCw, Sparkles } from "lucide-react";
import { useApp } from "../context/AppContext";
import { pickLang } from "../i18n";

const PH_PRESETS = [
  { key: "acidic", value: 5.5 },
  { key: "slightlyAcidic", value: 6.3 },
  { key: "neutral", value: 6.8 },
  { key: "alkaline", value: 7.8 },
];

const NPK_PRESETS = {
  nitrogen: [
    { key: "low", label: "Low (0–35 kg/ac)", labelMr: "कमी (०–३५)", val: 25 },
    { key: "medium", label: "Medium (36–70 kg/ac)", labelMr: "मध्यम (३६–७०)", val: 42 },
    { key: "high", label: "High (71–110 kg/ac)", labelMr: "जास्त (७१–११०)", val: 85 },
    { key: "veryHigh", label: "Very High (110+)", labelMr: "अति जास्त (११०+)", val: 120 },
  ],
  phosphorus: [
    { key: "low", label: "Low (0–25 kg/ac)", labelMr: "कमी (०–२५)", val: 20 },
    { key: "medium", label: "Medium (26–55 kg/ac)", labelMr: "मध्यम (२६–५५)", val: 46 },
    { key: "high", label: "High (56–90 kg/ac)", labelMr: "जास्त (५६–९०)", val: 70 },
    { key: "veryHigh", label: "Very High (90+)", labelMr: "अति जास्त (९०+)", val: 105 },
  ],
  potassium: [
    { key: "low", label: "Low (0–25 kg/ac)", labelMr: "कमी (०–२५)", val: 20 },
    { key: "medium", label: "Medium (26–50 kg/ac)", labelMr: "मध्यम (२६–५०)", val: 38 },
    { key: "high", label: "High (51–85 kg/ac)", labelMr: "जास्त (५१–८५)", val: 65 },
    { key: "veryHigh", label: "Very High (85+)", labelMr: "अति जास्त (८५+)", val: 110 },
  ],
};

function closestPresetVal(current, list) {
  let best = list[0];
  let bestDiff = Math.abs(current - best.val);
  for (const item of list) {
    const d = Math.abs(current - item.val);
    if (d < bestDiff) {
      best = item;
      bestDiff = d;
    }
  }
  return best.val;
}

export default function FarmerInputPanel() {
  const {
    language,
    t,
    locationMode,
    gpsStatus,
    farmerInput,
    updateFarmerField,
    weatherMeta,
    districts,
    loadingRec,
    loadingWeather,
    syncWeather,
    detectGpsLocation,
    runRecommendation,
  } = useApp();

  const [validationErr, setValidationErr] = useState(null);

  const handleDistrictChange = async (e) => {
    const dist = e.target.value;
    const match = districts.find((d) => d.district === dist);
    await syncWeather({
      mode: "district",
      district: dist,
      season: farmerInput.season,
      soilOverride: match?.default_soil,
      autoRecommend: true,
      notify: true,
    });
  };

  const handleSeasonChange = async (e) => {
    const nextSeason = e.target.value;
    await syncWeather({
      mode: locationMode,
      district: locationMode === "district" ? farmerInput.district : undefined,
      lat: locationMode === "gps" ? farmerInput.latitude : undefined,
      lon: locationMode === "gps" ? farmerInput.longitude : undefined,
      season: nextSeason,
      autoRecommend: true,
      notify: false,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!farmerInput.land_area_acres || farmerInput.land_area_acres < 0.25 || farmerInput.land_area_acres > 500) {
      setValidationErr(t("input.validationError"));
      return;
    }
    setValidationErr(null);
    await runRecommendation(farmerInput, true);
  };

  const soilTypes = Object.keys(t("input.soilTypes"));
  const waterLevels = Object.keys(t("input.waterLevels"));
  const waterSources = Object.keys(t("input.waterSources"));
  const irrigationMethods = Object.keys(t("input.irrigationMethods"));
  const seasons = Object.keys(t("input.seasons"));

  return (
    <section className="card" id="farm-input-studio" aria-labelledby="input-panel-heading">
      <div className="section-heading">
        <div>
          <h2 id="input-panel-heading">
            <CloudSun size={20} color="#1f6a46" aria-hidden="true" />
            <span>{t("input.sectionTitle")}</span>
          </h2>
          <p className="section-subtitle">{t("input.sectionSubtitle")}</p>
        </div>
        <span className={`status-chip ${weatherMeta.isLive ? "live" : "fallback"}`}>
          <span className={weatherMeta.isLive ? "live-dot" : "fallback-dot"} aria-hidden="true" />
          <span>
            {t("input.sourceLabel")}: <strong>{weatherMeta.source}</strong>
          </span>
        </span>
      </div>

      {validationErr && (
        <div className="smart-alert error" role="alert" style={{ marginBlockEnd: "1rem" }}>
          <span>{validationErr}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="input-grid-two">
          {/* Automatic / Weather API Inputs */}
          <fieldset className="fieldset-panel">
            <legend>{t("input.weatherCardTitle")}</legend>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginBlockEnd: "0.9rem" }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={detectGpsLocation}
                disabled={loadingWeather || gpsStatus === "locating"}
              >
                <Navigation size={15} aria-hidden="true" />
                <span>{gpsStatus === "locating" ? t("weather.gpsLocating") : t("input.detectGps")}</span>
              </button>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() =>
                  syncWeather({
                    mode: locationMode,
                    district: locationMode === "district" ? farmerInput.district : undefined,
                    lat: locationMode === "gps" ? farmerInput.latitude : undefined,
                    lon: locationMode === "gps" ? farmerInput.longitude : undefined,
                    season: farmerInput.season,
                    autoRecommend: true,
                    notify: true,
                  })
                }
                disabled={loadingWeather}
              >
                <RefreshCw size={15} aria-hidden="true" />
                <span>{loadingWeather ? t("input.syncing") : t("input.fetchWeather")}</span>
              </button>
            </div>

            <div className="fields-grid">
              <div className="field">
                <label htmlFor="district-select">
                  <MapPin size={13} style={{ verticalAlign: "text-bottom" }} aria-hidden="true" />{" "}
                  {t("input.district")}
                </label>
                <select
                  id="district-select"
                  name="district"
                  value={farmerInput.district}
                  onChange={handleDistrictChange}
                >
                  {(districts.length ? districts : [{ district: "Pune", district_mr: "पुणे" }]).map((d) => (
                    <option key={d.district} value={d.district}>
                      {language === "mr" ? `${d.district_mr} (${d.district})` : d.district}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="temp-input">{t("input.temperature")}</label>
                <input
                  id="temp-input"
                  type="number"
                  step="0.1"
                  className="tabular-nums"
                  value={farmerInput.temperature}
                  onChange={(e) => updateFarmerField("temperature", parseFloat(e.target.value) || 0)}
                />
              </div>

              <div className="field">
                <label htmlFor="humidity-input">{t("input.humidity")}</label>
                <input
                  id="humidity-input"
                  type="number"
                  step="1"
                  min="5"
                  max="100"
                  className="tabular-nums"
                  value={farmerInput.humidity}
                  onChange={(e) => updateFarmerField("humidity", parseFloat(e.target.value) || 0)}
                />
              </div>

              <div className="field">
                <label htmlFor="rain-input">{t("input.seasonalRainfall")}</label>
                <input
                  id="rain-input"
                  type="number"
                  step="5"
                  min="0"
                  className="tabular-nums"
                  value={farmerInput.rainfall_mm}
                  onChange={(e) => updateFarmerField("rainfall_mm", parseFloat(e.target.value) || 0)}
                />
              </div>

              <div className="field">
                <label htmlFor="wind-input">{t("input.windSpeed")}</label>
                <input
                  id="wind-input"
                  type="number"
                  step="0.1"
                  className="tabular-nums"
                  value={farmerInput.wind_speed_kmh}
                  onChange={(e) => updateFarmerField("wind_speed_kmh", parseFloat(e.target.value) || 0)}
                />
              </div>

              <div className="field">
                <label htmlFor="pressure-input">{t("input.pressure")}</label>
                <input
                  id="pressure-input"
                  type="number"
                  step="0.5"
                  className="tabular-nums"
                  value={farmerInput.pressure_hpa}
                  onChange={(e) => updateFarmerField("pressure_hpa", parseFloat(e.target.value) || 1010)}
                />
              </div>

              <div className="field">
                <label htmlFor="cloud-input">{t("input.cloudCover")}</label>
                <input
                  id="cloud-input"
                  type="number"
                  step="1"
                  min="0"
                  max="100"
                  className="tabular-nums"
                  value={farmerInput.cloud_cover_pct}
                  onChange={(e) => updateFarmerField("cloud_cover_pct", parseFloat(e.target.value) || 0)}
                />
              </div>

              <div className="field">
                <label htmlFor="cond-input">{t("input.weatherCondition")}</label>
                <input
                  id="cond-input"
                  type="text"
                  readOnly
                  value={pickLang(weatherMeta.conditionBilingual, language) || farmerInput.weather_condition}
                  style={{ background: "var(--bg-sage)", fontWeight: 600 }}
                />
              </div>

              <div className="field">
                <label htmlFor="rain-prob-input">{t("input.rainProb5d")}</label>
                <input
                  id="rain-prob-input"
                  type="number"
                  min="0"
                  max="100"
                  className="tabular-nums"
                  value={farmerInput.rain_probability_next_5d}
                  onChange={(e) => updateFarmerField("rain_probability_next_5d", parseFloat(e.target.value) || 0)}
                />
              </div>
            </div>
          </fieldset>

          {/* Manual Farmer Inputs */}
          <fieldset className="fieldset-panel">
            <legend>{t("input.farmCardTitle")}</legend>

            <div className="fields-grid">
              <div className="field">
                <label htmlFor="area-input">{t("input.landArea")}</label>
                <input
                  id="area-input"
                  type="number"
                  step="0.5"
                  min="0.25"
                  max="500"
                  required
                  className="tabular-nums"
                  value={farmerInput.land_area_acres}
                  onChange={(e) => {
                    setValidationErr(null);
                    updateFarmerField("land_area_acres", parseFloat(e.target.value) || 0);
                  }}
                />
              </div>

              <div className="field">
                <label htmlFor="season-select">{t("input.season")}</label>
                <select id="season-select" value={farmerInput.season} onChange={handleSeasonChange}>
                  {seasons.map((s) => (
                    <option key={s} value={s}>
                      {t(`input.seasons.${s}`)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="soil-select">{t("input.soilType")}</label>
                <select
                  id="soil-select"
                  value={farmerInput.soil_type}
                  onChange={(e) => updateFarmerField("soil_type", e.target.value)}
                >
                  {soilTypes.map((st) => (
                    <option key={st} value={st}>
                      {t(`input.soilTypes.${st}`)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="ph-select">{t("input.soilPh")}</label>
                <select
                  id="ph-select"
                  value={closestPresetVal(farmerInput.ph, PH_PRESETS.map((p) => ({ val: p.value })))}
                  onChange={(e) => updateFarmerField("ph", parseFloat(e.target.value))}
                >
                  {PH_PRESETS.map((p) => (
                    <option key={p.key} value={p.value}>
                      {t(`input.phOptions.${p.key}`)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="n-select">{t("input.nitrogen")}</label>
                <select
                  id="n-select"
                  value={closestPresetVal(farmerInput.nitrogen, NPK_PRESETS.nitrogen)}
                  onChange={(e) => updateFarmerField("nitrogen", parseFloat(e.target.value))}
                >
                  {NPK_PRESETS.nitrogen.map((opt) => (
                    <option key={opt.key} value={opt.val}>
                      {language === "mr" ? opt.labelMr : opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="p-select">{t("input.phosphorus")}</label>
                <select
                  id="p-select"
                  value={closestPresetVal(farmerInput.phosphorus, NPK_PRESETS.phosphorus)}
                  onChange={(e) => updateFarmerField("phosphorus", parseFloat(e.target.value))}
                >
                  {NPK_PRESETS.phosphorus.map((opt) => (
                    <option key={opt.key} value={opt.val}>
                      {language === "mr" ? opt.labelMr : opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="k-select">{t("input.potassium")}</label>
                <select
                  id="k-select"
                  value={closestPresetVal(farmerInput.potassium, NPK_PRESETS.potassium)}
                  onChange={(e) => updateFarmerField("potassium", parseFloat(e.target.value))}
                >
                  {NPK_PRESETS.potassium.map((opt) => (
                    <option key={opt.key} value={opt.val}>
                      {language === "mr" ? opt.labelMr : opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="water-avail-select">{t("input.waterAvailability")}</label>
                <select
                  id="water-avail-select"
                  value={farmerInput.water_availability}
                  onChange={(e) => updateFarmerField("water_availability", e.target.value)}
                >
                  {waterLevels.map((wl) => (
                    <option key={wl} value={wl}>
                      {t(`input.waterLevels.${wl}`)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="water-src-select">{t("input.waterSource")}</label>
                <select
                  id="water-src-select"
                  value={farmerInput.water_source}
                  onChange={(e) => updateFarmerField("water_source", e.target.value)}
                >
                  {waterSources.map((ws) => (
                    <option key={ws} value={ws}>
                      {t(`input.waterSources.${ws}`)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="irr-select">{t("input.irrigationMethod")}</label>
                <select
                  id="irr-select"
                  value={farmerInput.irrigation_method}
                  onChange={(e) => updateFarmerField("irrigation_method", e.target.value)}
                >
                  {irrigationMethods.map((im) => (
                    <option key={im} value={im}>
                      {t(`input.irrigationMethods.${im}`)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="budget-input">{t("input.budget")}</label>
                <input
                  id="budget-input"
                  type="number"
                  min="0"
                  step="1000"
                  className="tabular-nums"
                  value={farmerInput.budget_inr ?? ""}
                  onChange={(e) =>
                    updateFarmerField("budget_inr", e.target.value === "" ? null : parseFloat(e.target.value))
                  }
                />
              </div>
            </div>
          </fieldset>
        </div>

        <div style={{ marginBlockStart: "1.15rem", display: "flex", justifyContent: "flex-end" }}>
          <button type="submit" className="btn btn-primary" disabled={loadingRec}>
            <Sparkles size={17} aria-hidden="true" />
            <span>{loadingRec ? t("input.analyzing") : t("input.submitBtn")}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
