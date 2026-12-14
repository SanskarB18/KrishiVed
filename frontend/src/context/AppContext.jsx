import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { getTranslator } from "../i18n";

const AppContext = createContext(null);

const DEFAULT_FARMER_INPUT = {
  district: "Pune",
  latitude: 18.5204,
  longitude: 73.8567,
  temperature: 27.6,
  humidity: 74.0,
  rainfall_mm: 720.0,
  current_rain_mm: 0.0,
  wind_speed_kmh: 11.2,
  pressure_hpa: 1009.0,
  cloud_cover_pct: 40.0,
  weather_condition: "Partly Cloudy",
  rain_expected_window: "No significant rain expected in the next 7 days",
  rain_probability_next_5d: 20.0,
  forecast_rain_mm_5d: 0.0,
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

const STORAGE_KEY = "krishived_session_v4";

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
  const [locationMode, setLocationMode] = useState(
    saved?.locationMode === "district" ? "district" : "district"
  );
  const [gpsStatus, setGpsStatus] = useState("idle");
  const [farmerInput, setFarmerInput] = useState(
    saved?.locationMode === "district" && saved?.farmerInput
      ? saved.farmerInput
      : { ...DEFAULT_FARMER_INPUT, ...(saved?.farmerPrefs || {}) }
  );
  const [weatherMeta, setWeatherMeta] = useState({
    source: "open-meteo",
    isLive: false,
    fallbackReason: null,
    locationMode: "district",
    locationLabel: { en: "Pune", mr: "पुणे" },
    districtMr: "पुणे",
    zone: "Western Maharashtra",
    nearestDistanceKm: 0,
    gpsAccuracyM: null,
    gpsCoarseWarning: false,
    conditionBilingual: { en: "Partly Cloudy", mr: "अंशतः ढगाळ" },
    rainWindowBilingual: {
      en: "No significant rain expected in the next 7 days",
      mr: "पुढील ७ दिवसांत लक्षणीय पावसाची शक्यता नाही",
    },
    fetchedAt: null,
  });
  const [districts, setDistricts] = useState([]);
  const [recommendation, setRecommendation] = useState(saved?.recommendation || null);
  const [activeCropKey, setActiveCropKey] = useState(saved?.activeCropKey || "soybean");
  const [advisoryData, setAdvisoryData] = useState(saved?.advisoryData || null);
  const [irrigationOverride, setIrrigationOverride] = useState(saved?.irrigationOverride || null);
  const [loadingRec, setLoadingRec] = useState(false);
  const [loadingWeather, setLoadingWeather] = useState(false);
  const [loadingAdvisory, setLoadingAdvisory] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [toast, setToast] = useState(null);
  const [loanChecklist, setLoanChecklist] = useState(saved?.loanChecklist || {});

  const weatherSeqRef = useRef(0);
  const farmerRef = useRef(farmerInput);
  farmerRef.current = farmerInput;

  const showToast = useCallback((type, text) => {
    const id = Date.now();
    setToast({ id, type, text });
    window.setTimeout(() => {
      setToast((curr) => (curr && curr.id === id ? null : curr));
    }, 4800);
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    document.documentElement.lang = language === "mr" ? "mr" : "en";
  }, [language]);

  useEffect(() => {
    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          language,
          locationMode: locationMode === "district" ? "district" : "district",
          farmerInput: locationMode === "district" ? farmerInput : undefined,
          farmerPrefs: {
            land_area_acres: farmerInput.land_area_acres,
            soil_type: farmerInput.soil_type,
            ph: farmerInput.ph,
            nitrogen: farmerInput.nitrogen,
            phosphorus: farmerInput.phosphorus,
            potassium: farmerInput.potassium,
            water_availability: farmerInput.water_availability,
            water_source: farmerInput.water_source,
            irrigation_method: farmerInput.irrigation_method,
            season: farmerInput.season,
            budget_inr: farmerInput.budget_inr,
          },
          activeCropKey,
          irrigationOverride,
          loanChecklist,
        })
      );
    } catch {
      // ignore quota errors
    }
  }, [
    language,
    locationMode,
    farmerInput,
    activeCropKey,
    irrigationOverride,
    loanChecklist,
  ]);

  const toggleLanguage = useCallback((nextLang) => {
    setLanguage((prev) => (nextLang ? nextLang : prev === "en" ? "mr" : "en"));
  }, []);

  const updateFarmerField = useCallback((field, value) => {
    setFarmerInput((prev) => ({ ...prev, [field]: value }));
  }, []);

  const runRecommendation = useCallback(
    async (overrideInput, notify = false) => {
      setLoadingRec(true);
      setErrorMsg(null);
      const payload = overrideInput || farmerRef.current;
      try {
        const res = await fetch("/api/recommend", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Recommendation request failed");
        const data = await res.json();
        setRecommendation(data);
        if (data.top_crops?.length) {
          setActiveCropKey((prev) =>
            data.top_crops.some((c) => c.crop_key === prev) ? prev : data.top_crops[0].crop_key
          );
        }
        if (notify) {
          const tr = getTranslator(language);
          showToast("success", tr("input.recSuccessToast"));
        }
        return data;
      } catch (err) {
        setErrorMsg(err.message);
        showToast("error", err.message);
        return null;
      } finally {
        setLoadingRec(false);
      }
    },
    [language, showToast]
  );

  const fetchDistrictsWithRetry = useCallback(async (retries = 3) => {
    for (let attempt = 0; attempt < retries; attempt++) {
      try {
        const res = await fetch("/api/weather/districts");
        if (res.ok) {
          const data = await res.json();
          if (data.districts?.length) {
            setDistricts(data.districts);
            return data.districts;
          }
        }
      } catch {
        // backend may still be starting up
      }
      await new Promise((r) => setTimeout(r, 1200 * (attempt + 1)));
    }
    return [];
  }, []);

  const syncWeather = useCallback(
    async ({
      district,
      lat,
      lon,
      season,
      mode,
      soilOverride,
      gpsAccuracyM = null,
      autoRecommend = true,
      notify = false,
    } = {}) => {
      const seqId = ++weatherSeqRef.current;
      setLoadingWeather(true);
      setErrorMsg(null);

      const currentInput = farmerRef.current;
      const targetMode = mode || (lat != null && lon != null && !district ? "gps" : "district");
      const targetSeason = season || currentInput.season;
      const targetDistrict = district || currentInput.district;

      // Optimistic district & soil update so dropdown never snaps back while fetching
      if (targetMode === "district" && targetDistrict) {
        setLocationMode("district");
        setGpsStatus((prev) => (prev === "active" ? "idle" : prev));
        setFarmerInput((prev) => ({
          ...prev,
          district: targetDistrict,
          soil_type: soilOverride || prev.soil_type,
          season: targetSeason,
        }));
      }

      try {
        const params = new URLSearchParams();
        params.set("mode", targetMode);
        params.set("season", targetSeason);

        if (targetMode === "gps") {
          params.set("lat", String(lat));
          params.set("lon", String(lon));
        } else {
          params.set("district", targetDistrict);
        }

        const res = await fetch(`/api/weather/current?${params.toString()}`);
        if (!res.ok) {
          const errPayload = await res.json().catch(() => ({}));
          throw new Error(errPayload.detail || "Weather fetch failed");
        }
        const w = await res.json();

        if (seqId !== weatherSeqRef.current) return null;

        setLocationMode(w.location_mode || targetMode);

        const nextInput = {
          ...farmerRef.current,
          district: w.district,
          latitude: w.latitude,
          longitude: w.longitude,
          soil_type: soilOverride || farmerRef.current.soil_type,
          season: targetSeason,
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
        };

        setFarmerInput(nextInput);
        setWeatherMeta({
          source: w.source,
          isLive: Boolean(w.is_live),
          fallbackReason: w.fallback_reason || null,
          locationMode: w.location_mode || targetMode,
          locationLabel: w.location_label || { en: w.district, mr: w.district_mr },
          districtMr: w.district_mr,
          zone: w.zone || "Maharashtra",
          nearestDistanceKm: w.nearest_distance_km ?? 0,
          gpsAccuracyM: targetMode === "gps" ? gpsAccuracyM : null,
          gpsCoarseWarning: Boolean(targetMode === "gps" && gpsAccuracyM != null && gpsAccuracyM > 15000),
          conditionBilingual: w.weather_condition,
          rainWindowBilingual: w.rain_expected_window,
          fetchedAt: w.fetched_at,
        });

        if (notify) {
          const tr = getTranslator(language);
          const isCoarse = targetMode === "gps" && gpsAccuracyM != null && gpsAccuracyM > 15000;
          showToast(
            isCoarse ? "warning" : w.is_live ? "success" : "warning",
            targetMode === "gps"
              ? `${isCoarse ? tr("weather.gpsCoarseWarning") : tr("weather.gpsActiveMsg")} (${w.district})`
              : `${tr("weather.districtSyncedMsg")} (${language === "mr" ? w.district_mr : w.district})`
          );
        }

        if (autoRecommend) {
          await runRecommendation(nextInput, false);
        }
        return w;
      } catch (err) {
        if (seqId === weatherSeqRef.current) {
          setErrorMsg(err.message);
          if (notify) showToast("error", err.message);
        }
        return null;
      } finally {
        if (seqId === weatherSeqRef.current) {
          setLoadingWeather(false);
        }
      }
    },
    [language, runRecommendation, showToast]
  );

  const detectGpsLocation = useCallback(() => {
    const tr = getTranslator(language);
    if (!navigator.geolocation) {
      setGpsStatus("unavailable");
      showToast("error", tr("weather.gpsUnavailable"));
      return;
    }

    setGpsStatus("locating");

    const onSuccess = async (pos) => {
      setGpsStatus("active");
      await syncWeather({
        mode: "gps",
        lat: pos.coords.latitude,
        lon: pos.coords.longitude,
        gpsAccuracyM: typeof pos.coords.accuracy === "number" ? Math.round(pos.coords.accuracy) : null,
        season: farmerRef.current.season,
        autoRecommend: true,
        notify: true,
      });
    };

    const handleFailure = (err) => {
      setLocationMode("district");
      if (err?.code === 1) {
        setGpsStatus("denied");
        showToast("error", tr("weather.gpsDenied"));
      } else if (err?.code === 3) {
        setGpsStatus("timeout");
        showToast("error", tr("weather.gpsTimeout"));
      } else {
        setGpsStatus("unavailable");
        showToast("error", tr("weather.gpsUnavailable"));
      }
    };

    // Try high accuracy first; on desktop/Windows without GPS hardware, retry cleanly with network-assisted location
    navigator.geolocation.getCurrentPosition(
      onSuccess,
      (err) => {
        if (err?.code === 1) {
          handleFailure(err);
          return;
        }
        navigator.geolocation.getCurrentPosition(onSuccess, handleFailure, {
          enableHighAccuracy: false,
          timeout: 10000,
          maximumAge: 0,
        });
      },
      { enableHighAccuracy: true, timeout: 6000, maximumAge: 0 }
    );
  }, [language, showToast, syncWeather]);

  const fetchAdvisory = useCallback(async (cropKey, irrMethodOverride = null) => {
    setLoadingAdvisory(true);
    setErrorMsg(null);
    try {
      const q = irrMethodOverride
        ? `?irrigation_method_override=${encodeURIComponent(irrMethodOverride)}`
        : "";
      const res = await fetch(`/api/advisory/${encodeURIComponent(cropKey)}${q}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(farmerRef.current),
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
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await fetchDistrictsWithRetry(3);
      if (cancelled) return;
      const res = await syncWeather({
        mode: locationMode,
        district: locationMode === "district" ? farmerInput.district : undefined,
        lat: locationMode === "gps" ? farmerInput.latitude : undefined,
        lon: locationMode === "gps" ? farmerInput.longitude : undefined,
        season: farmerInput.season,
        autoRecommend: true,
        notify: false,
      });
      if (!res && !cancelled) {
        await new Promise((r) => setTimeout(r, 1500));
        if (!cancelled) {
          await syncWeather({
            mode: locationMode,
            district: locationMode === "district" ? farmerInput.district : undefined,
            lat: locationMode === "gps" ? farmerInput.latitude : undefined,
            lon: locationMode === "gps" ? farmerInput.longitude : undefined,
            season: farmerInput.season,
            autoRecommend: true,
            notify: false,
          });
        }
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const t = getTranslator(language);

  return (
    <AppContext.Provider
      value={{
        language,
        toggleLanguage,
        t,
        locationMode,
        setLocationMode,
        gpsStatus,
        setGpsStatus,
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
        toast,
        showToast,
        dismissToast,
        syncWeather,
        detectGpsLocation,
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
