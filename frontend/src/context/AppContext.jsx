import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getTranslator } from "../i18n";

const AppContext = createContext(null);

const DEFAULT_FARMER_INPUT = {
  district: "Pune",
  latitude: 18.4946,
  longitude: 73.8698,
  temperature: 27.5,
  humidity: 72.0,
  rainfall_mm: 580.0,
  current_rain_mm: 4.5,
  wind_speed_kmh: 11.5,
  pressure_hpa: 1009.0,
  cloud_cover_pct: 48.0,
  weather_condition: "Partly Cloudy",
  rain_expected_window: "3–5 days",
  rain_probability_next_5d: 68.0,
  forecast_rain_mm_5d: 28.0,
  land_area_acres: 2.0,
  soil_type: "Medium Black",
  ph: 6.8,
  nitrogen: 42,
  phosphorus: 46,
  potassium: 38,
  water_availability: "Moderate",
  water_source: "Borewell & Rainfed",
  irrigation_method: "Drip",
  season: "Kharif",
  budget_inr: 35000,
};

const STORAGE_KEY = "krishived_session_v1";

function loadInitialState() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export function AppProvider({ children }) {
  const saved = loadInitialState();

  const [language, setLanguage] = useState(saved?.language || "en");
  const [farmerInput, setFarmerInput] = useState(saved?.farmerInput || DEFAULT_FARMER_INPUT);
  const [weatherMeta, setWeatherMeta] = useState(
    saved?.weatherMeta || {
      source: "regional-climatology-fallback",
      conditionBilingual: { en: "Partly Cloudy", mr: "अंशतः ढगाळ" },
      rainWindowBilingual: { en: "3–5 days", mr: "३–५ दिवसांत" },
      districtMr: "पुणे",
      fetchedAt: null,
    }
  );
  const [districts, setDistricts] = useState([]);
  const [recommendation, setRecommendation] = useState(saved?.recommendation || null);
  const [activeCropKey, setActiveCropKey] = useState(saved?.activeCropKey || "soybean");
  const [advisoryData, setAdvisoryData] = useState(saved?.advisoryData || null);
  const [irrigationOverride, setIrrigationOverride] = useState(saved?.irrigationOverride || null);
  const [loadingRec, setLoadingRec] = useState(false);
  const [loadingWeather, setLoadingWeather] = useState(false);
  const [loadingAdvisory, setLoadingAdvisory] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [loanChecklist, setLoanChecklist] = useState(saved?.loanChecklist || {});

  useEffect(() => {
    document.documentElement.lang = language === "mr" ? "mr" : "en";
  }, [language]);

  useEffect(() => {
    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          language,
          farmerInput,
          weatherMeta,
          recommendation,
          activeCropKey,
          advisoryData,
          irrigationOverride,
          loanChecklist,
        })
      );
    } catch {
      // ignore quota errors
    }
  }, [language, farmerInput, weatherMeta, recommendation, activeCropKey, advisoryData, irrigationOverride, loanChecklist]);

  const toggleLanguage = useCallback((nextLang) => {
    setLanguage((prev) => (nextLang ? nextLang : prev === "en" ? "mr" : "en"));
  }, []);

  const updateFarmerField = useCallback((field, value) => {
    setFarmerInput((prev) => ({ ...prev, [field]: value }));
  }, []);

  const fetchDistricts = useCallback(async () => {
    try {
      const res = await fetch("/api/weather/districts");
      if (res.ok) {
        const data = await res.json();
        setDistricts(data.districts || []);
      }
    } catch {
      // ignore if backend not ready yet
    }
  }, []);

  const syncWeather = useCallback(
    async ({ district, lat, lon, season } = {}) => {
      setLoadingWeather(true);
      setErrorMsg(null);
      try {
        const params = new URLSearchParams();
        if (district) params.set("district", district);
        if (lat != null && lon != null) {
          params.set("lat", String(lat));
          params.set("lon", String(lon));
        }
        params.set("season", season || farmerInput.season);

        const res = await fetch(`/api/weather/current?${params.toString()}`);
        if (!res.ok) throw new Error("Weather fetch failed");
        const w = await res.json();

        setFarmerInput((prev) => ({
          ...prev,
          district: w.district,
          latitude: w.latitude,
          longitude: w.longitude,
          temperature: w.temperature,
          humidity: w.humidity,
          rainfall_mm: w.seasonal_rainfall_mm,
          current_rain_mm: w.current_rain_mm,
          wind_speed_kmh: w.wind_speed_kmh,
          pressure_hpa: w.pressure_hpa,
          cloud_cover_pct: w.cloud_cover_pct,
          weather_condition: w.weather_condition?.en || "Partly Cloudy",
          rain_expected_window: w.rain_expected_window?.en || "3–5 days",
          rain_probability_next_5d: w.rain_probability_next_5d,
          forecast_rain_mm_5d: w.forecast_rain_mm_5d,
        }));
        setWeatherMeta({
          source: w.source,
          conditionBilingual: w.weather_condition,
          rainWindowBilingual: w.rain_expected_window,
          districtMr: w.district_mr,
          fetchedAt: w.fetched_at,
        });
      } catch (err) {
        setErrorMsg(err.message);
      } finally {
        setLoadingWeather(false);
      }
    },
    [farmerInput.season]
  );

  const runRecommendation = useCallback(
    async (overrideInput) => {
      setLoadingRec(true);
      setErrorMsg(null);
      const payload = overrideInput || farmerInput;
      try {
        const res = await fetch("/api/recommend", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Recommendation failed");
        const data = await res.json();
        setRecommendation(data);
        if (data.top_crops?.length) {
          setActiveCropKey(data.top_crops[0].crop_key);
        }
        return data;
      } catch (err) {
        setErrorMsg(err.message);
        return null;
      } finally {
        setLoadingRec(false);
      }
    },
    [farmerInput]
  );

  const fetchAdvisory = useCallback(
    async (cropKey, irrMethodOverride = null) => {
      setLoadingAdvisory(true);
      setErrorMsg(null);
      try {
        const q = irrMethodOverride ? `?irrigation_method_override=${encodeURIComponent(irrMethodOverride)}` : "";
        const res = await fetch(`/api/advisory/${encodeURIComponent(cropKey)}${q}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(farmerInput),
        });
        if (!res.ok) throw new Error("Advisory load failed");
        const data = await res.json();
        setActiveCropKey(cropKey);
        setAdvisoryData(data);
        return data;
      } catch (err) {
        setErrorMsg(err.message);
        return null;
      } finally {
        setLoadingAdvisory(false);
      }
    },
    [farmerInput]
  );

  useEffect(() => {
    fetchDistricts();
    if (!recommendation) {
      runRecommendation(DEFAULT_FARMER_INPUT);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const t = getTranslator(language);

  return (
    <AppContext.Provider
      value={{
        language,
        toggleLanguage,
        t,
        farmerInput,
        setFarmerInput,
        updateFarmerField,
        weatherMeta,
        districts,
        recommendation,
        activeCropKey,
        advisoryData,
        irrigationOverride,
        setIrrigationOverride,
        loadingRec,
        loadingWeather,
        loadingAdvisory,
        errorMsg,
        syncWeather,
        runRecommendation,
        fetchAdvisory,
        loanChecklist,
        setLoanChecklist,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
