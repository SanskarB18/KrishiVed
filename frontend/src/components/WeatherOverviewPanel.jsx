import React from "react";
import {
  CloudRain,
  CloudSun,
  Compass,
  Droplets,
  Gauge,
  MapPin,
  Navigation,
  RefreshCw,
  Thermometer,
  Wind,
} from "lucide-react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useApp } from "../context/AppContext";
import { pickLang } from "../i18n";

export default function WeatherOverviewPanel() {
  const {
    language,
    t,
    farmerInput,
    weatherMeta,
    locationMode,
    gpsStatus,
    districts,
    loadingWeather,
    syncWeather,
    detectGpsLocation,
  } = useApp();

  const forecastData = (weatherMeta.dailyForecast || []).map((d) => ({
    date: d.date?.slice(5) || d.date,
    tempMax: d.temp_max,
    tempMin: d.temp_min,
    rainProb: d.precip_prob_pct,
    precipMm: d.precip_sum_mm,
  }));

  const locationDisplay = pickLang(weatherMeta.locationLabel, language) || farmerInput.district;

  const handleDistrictSelect = (e) => {
    const dist = e.target.value;
    const match = districts.find((d) => d.district === dist);
    syncWeather({
      mode: "district",
      district: dist,
      season: farmerInput.season,
      soilOverride: match?.default_soil,
      autoRecommend: true,
      notify: true,
    });
  };

  return (
    <section className="card" aria-labelledby="weather-overview-heading">
      <div className="section-heading">
        <div>
          <h2 id="weather-overview-heading">
            <CloudSun size={20} color="#1f6a46" aria-hidden="true" />
            <span>{t("weather.overviewTitle")}</span>
          </h2>
          <p className="section-subtitle">{t("weather.overviewSub")}</p>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.5rem" }}>
          <span className={`status-chip ${weatherMeta.isLive ? "live" : "fallback"}`}>
            <span className={weatherMeta.isLive ? "live-dot" : "fallback-dot"} aria-hidden="true" />
            <span>{weatherMeta.isLive ? t("weather.liveBadge") : t("weather.fallbackBadge")}</span>
          </span>
          <span className="pill-badge tabular-nums">
            <Compass size={13} aria-hidden="true" />
            <span>
              {locationMode === "gps" ? t("weather.gpsMode") : t("weather.districtMode")}:{" "}
              {Number(farmerInput.latitude).toFixed(3)}°N, {Number(farmerInput.longitude).toFixed(3)}°E
            </span>
          </span>
        </div>
      </div>

      {/* Location Switcher Controls */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.75rem",
          padding: "0.85rem 1rem",
          borderRadius: "12px",
          background: "var(--bg-surface-muted)",
          border: "1px solid var(--border-hairline)",
          marginBlockEnd: "1rem",
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.75rem" }}>
          <div>
            <div style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--slate-600)" }}>
              {locationMode === "gps" ? t("weather.gpsMode") : t("weather.districtMode")}
            </div>
            <div style={{ fontSize: "1.02rem", fontWeight: 800, color: "var(--slate-900)" }}>
              {locationDisplay}
              {locationMode === "gps" && (
                <span style={{ fontWeight: 500, fontSize: "0.84rem", color: "var(--slate-600)" }}>
                  {" "}
                  · {t("weather.nearestDistrict")}: {language === "mr" ? weatherMeta.districtMr : farmerInput.district} (
                  {weatherMeta.nearestDistanceKm} km)
                </span>
              )}
            </div>
            <div style={{ fontSize: "0.78rem", color: "var(--slate-600)" }}>
              {t("weather.zone")}: {weatherMeta.zone}
              {weatherMeta.fetchedAt ? ` · ${t("weather.updatedAt")}: ${weatherMeta.fetchedAt.replace("T", " ")}` : ""}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.5rem" }}>
          <select
            aria-label={t("input.district")}
            value={farmerInput.district}
            onChange={handleDistrictSelect}
            style={{
              minBlockSize: "40px",
              padding: "0.4rem 0.7rem",
              borderRadius: "8px",
              border: "1px solid var(--border-strong)",
              background: "#ffffff",
              fontSize: "0.88rem",
            }}
          >
            {(districts.length ? districts : [{ district: "Pune", district_mr: "पुणे" }]).map((d) => (
              <option key={d.district} value={d.district}>
                {language === "mr" ? `${d.district_mr} (${d.district})` : d.district}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="btn btn-secondary"
            style={{ minBlockSize: "40px", padding: "0.45rem 0.85rem" }}
            onClick={detectGpsLocation}
            disabled={loadingWeather || gpsStatus === "locating"}
          >
            <Navigation size={15} aria-hidden="true" />
            <span>{gpsStatus === "locating" ? t("weather.gpsLocating") : t("input.detectGps")}</span>
          </button>

          <button
            type="button"
            className="btn btn-outline"
            style={{ minBlockSize: "40px", padding: "0.45rem 0.85rem" }}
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
      </div>

      {/* GPS Permission/Error Feedback Banner */}
      {(gpsStatus === "denied" || gpsStatus === "unavailable" || gpsStatus === "timeout") && (
        <div className="smart-alert warning" role="alert" style={{ marginBlockEnd: "1rem" }}>
          <MapPin size={18} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
          <span>
            {gpsStatus === "denied"
              ? t("weather.gpsDenied")
              : gpsStatus === "timeout"
              ? t("weather.gpsTimeout")
              : t("weather.gpsUnavailable")}
          </span>
        </div>
      )}

      {/* Weather Metrics Strip */}
      <div className="weather-metrics-strip">
        <div className="weather-stat-tile">
          <div className="weather-stat-label">
            <Thermometer size={14} aria-hidden="true" />
            <span>{t("input.temperature")}</span>
          </div>
          <div className="weather-stat-val tabular-nums">{farmerInput.temperature}°C</div>
        </div>
        <div className="weather-stat-tile">
          <div className="weather-stat-label">
            <Droplets size={14} aria-hidden="true" />
            <span>{t("input.humidity")}</span>
          </div>
          <div className="weather-stat-val tabular-nums">{farmerInput.humidity}%</div>
        </div>
        <div className="weather-stat-tile">
          <div className="weather-stat-label">
            <Wind size={14} aria-hidden="true" />
            <span>{t("input.windSpeed")}</span>
          </div>
          <div className="weather-stat-val tabular-nums">{farmerInput.wind_speed_kmh} km/h</div>
        </div>
        <div className="weather-stat-tile">
          <div className="weather-stat-label">
            <Gauge size={14} aria-hidden="true" />
            <span>{t("input.pressure")}</span>
          </div>
          <div className="weather-stat-val tabular-nums">{farmerInput.pressure_hpa} hPa</div>
        </div>
        <div className="weather-stat-tile">
          <div className="weather-stat-label">
            <CloudSun size={14} aria-hidden="true" />
            <span>{t("input.weatherCondition")}</span>
          </div>
          <div className="weather-stat-val" style={{ fontSize: "0.98rem" }}>
            {pickLang(weatherMeta.conditionBilingual, language) || farmerInput.weather_condition}
          </div>
        </div>
        <div className="weather-stat-tile" style={{ background: "var(--sky-50)", borderColor: "#bae6fd" }}>
          <div className="weather-stat-label" style={{ color: "var(--sky-700)" }}>
            <CloudRain size={14} aria-hidden="true" />
            <span>{t("input.rainWindow")}</span>
          </div>
          <div className="weather-stat-val" style={{ fontSize: "0.94rem", color: "#0c4a6e" }}>
            {pickLang(weatherMeta.rainWindowBilingual, language)}
          </div>
        </div>
      </div>

      {/* 7-Day Weather & Rainfall Outlook Chart */}
      {forecastData.length > 0 && (
        <div>
          <div style={{ marginBlockEnd: "0.6rem" }}>
            <h3 style={{ margin: 0, fontSize: "0.96rem", color: "var(--slate-900)" }}>
              {t("weather.forecast7dTitle")}
            </h3>
            <p style={{ margin: "0.15rem 0 0", fontSize: "0.82rem", color: "var(--slate-600)" }}>
              {t("weather.forecast7dSub")}
            </p>
          </div>
          <div style={{ width: "100%", height: 245 }}>
            <ResponsiveContainer>
              <ComposedChart data={forecastData} margin={{ top: 8, right: 16, left: -8, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5ebe7" />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: "#526158" }} />
                <YAxis yAxisId="temp" tick={{ fontSize: 11, fill: "#526158" }} unit="°" />
                <YAxis yAxisId="prob" orientation="right" domain={[0, 100]} tick={{ fontSize: 11, fill: "#0369a1" }} unit="%" />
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
                  yAxisId="prob"
                  dataKey="rainProb"
                  name={t("weather.rainProb")}
                  fill="#bae6fd"
                  radius={[5, 5, 0, 0]}
                  barSize={24}
                />
                <Line
                  yAxisId="temp"
                  type="monotone"
                  dataKey="tempMax"
                  name={t("weather.tempMax")}
                  stroke="#b45309"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
                <Line
                  yAxisId="temp"
                  type="monotone"
                  dataKey="tempMin"
                  name={t("weather.tempMin")}
                  stroke="#1f6a46"
                  strokeWidth={2.2}
                  dot={{ r: 3 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </section>
  );
}
