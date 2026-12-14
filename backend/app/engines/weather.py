"""
Weather Telemetry & Smart Rain-Window Engine.
Supports keyless Open-Meteo real-time + 7-day forecast (primary), optional OpenWeatherMap
(via KRISHIVED_OPENWEATHER_API_KEY), parallel Nominatim reverse-geocoding for exact
Maharashtra administrative district identification in GPS mode, and district-calibrated
regional climatology fallback when offline.
"""

from __future__ import annotations

import asyncio
import json
import logging
import math
from datetime import date, datetime, timedelta
from pathlib import Path
from typing import Optional

import httpx

from app.config import settings

logger = logging.getLogger(__name__)

DATA_DIR = Path(__file__).resolve().parent.parent / "data"

WMO_CODES = {
    0: {"en": "Clear Sky", "mr": "निरभ्र आकाश"},
    1: {"en": "Mainly Clear", "mr": "मुख्यतः निरभ्र"},
    2: {"en": "Partly Cloudy", "mr": "अंशतः ढगाळ"},
    3: {"en": "Overcast", "mr": "पूर्ण ढगाळ"},
    45: {"en": "Foggy", "mr": "धुके"},
    48: {"en": "Depositing Rime Fog", "mr": "दाट धुके"},
    51: {"en": "Light Drizzle", "mr": "हलकी रिमझिम"},
    53: {"en": "Moderate Drizzle", "mr": "मध्यम रिमझिम"},
    55: {"en": "Dense Drizzle", "mr": "दाट रिमझिम"},
    61: {"en": "Light Rain", "mr": "हलका पाऊस"},
    63: {"en": "Moderate Rain", "mr": "मध्यम पाऊस"},
    65: {"en": "Heavy Rain", "mr": "जोरदार पाऊस"},
    80: {"en": "Rain Showers", "mr": "पावसाच्या सरी"},
    81: {"en": "Moderate Rain Showers", "mr": "मध्यम पावसाच्या सरी"},
    82: {"en": "Violent Rain Showers", "mr": "मुसळधार सरी"},
    95: {"en": "Thunderstorm", "mr": "वादळी पाऊस"},
}


def load_mandis() -> list[dict]:
    with open(DATA_DIR / "mandis.json", "r", encoding="utf-8") as f:
        return json.load(f)


def load_districts() -> list[dict]:
    path = DATA_DIR / "maharashtra_districts.json"
    if path.exists():
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    return load_mandis()


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.asin(math.sqrt(a))


def find_district_by_name(district_name: str) -> Optional[dict]:
    if not district_name:
        return None
    cleaned = district_name.strip().lower()
    for prefix in ("dist. ", "dist ", "district ", "zilla ", "जिल्हा "):
        if cleaned.startswith(prefix):
            cleaned = cleaned[len(prefix) :].strip()
    for suffix in (" district", " taluka", " division", " city", " तहसील", " जिल्हा"):
        if cleaned.endswith(suffix):
            cleaned = cleaned[: -len(suffix)].strip()

    for d in load_districts():
        if d["district"].lower() == cleaned:
            return d
        for alias in d.get("aliases", []):
            if alias.lower() == cleaned:
                return d
    return None


def find_nearest_district(lat: float, lon: float) -> tuple[dict, float]:
    districts = load_districts()
    nearest = min(districts, key=lambda d: haversine_km(lat, lon, d["lat"], d["lon"]))
    dist_km = round(haversine_km(lat, lon, nearest["lat"], nearest["lon"]), 1)
    return nearest, dist_km


def resolve_location(
    district: Optional[str] = None,
    latitude: Optional[float] = None,
    longitude: Optional[float] = None,
    mode: Optional[str] = None,
) -> tuple[str, dict, float, float, float]:
    """
    Strictly separates GPS coordinates from manual district selection so a selected
    district never falls back to Pune, and GPS coordinates never get overwritten by Pune.
    """
    if mode == "gps" or (latitude is not None and longitude is not None and not district):
        if latitude is None or longitude is None:
            raise ValueError("GPS mode requires both latitude and longitude.")
        nearest, dist_km = find_nearest_district(latitude, longitude)
        return "gps", nearest, float(latitude), float(longitude), dist_km

    if district:
        rec = find_district_by_name(district)
        if rec is None:
            raise ValueError(f"Unknown Maharashtra district '{district}'.")
        return "district", rec, float(rec["lat"]), float(rec["lon"]), 0.0

    default_rec = find_district_by_name("Pune") or load_districts()[0]
    return "district", default_rec, float(default_rec["lat"]), float(default_rec["lon"]), 0.0


async def _reverse_geocode_gps(lat: float, lon: float) -> tuple[Optional[str], Optional[dict]]:
    """
    Reverse-geocodes GPS coordinates via Nominatim to extract:
    1. Human-readable locality/city + state label
    2. Exact Maharashtra administrative district (`state_district` / `county` / `city`),
       avoiding Haversine border errors (e.g., Baramati is in Pune district, not Satara).
    """
    try:
        async with httpx.AsyncClient(
            timeout=6.0,
            http2=False,
            headers={"User-Agent": "KRISHIVED-ADSS/1.0 (agricultural-dss)"},
        ) as client:
            resp = await client.get(
                "https://nominatim.openstreetmap.org/reverse",
                params={"format": "jsonv2", "lat": round(lat, 5), "lon": round(lon, 5), "zoom": 10},
            )
            if resp.status_code != 200:
                return None, None
            addr = resp.json().get("address", {})

            matched_dist = None
            for field in ("state_district", "county", "district", "city", "town"):
                cand = addr.get(field)
                if cand:
                    matched_dist = find_district_by_name(str(cand))
                    if matched_dist:
                        break

            place = (
                addr.get("city")
                or addr.get("town")
                or addr.get("village")
                or addr.get("county")
                or addr.get("state_district")
            )
            state = addr.get("state")
            label = f"{place}, {state}" if (place and state) else (str(place) if place else None)
            return label, matched_dist
    except Exception:
        return None, None


def _compute_rain_window(daily_probs: list[float], daily_sums: list[float]) -> tuple[dict, float, float]:
    rainy_days = [
        idx + 1
        for idx, (p, s) in enumerate(zip(daily_probs, daily_sums))
        if (p is not None and p >= 50) or (s is not None and s >= 4.0)
    ]
    next_5_prob = max([p for p in daily_probs[:5] if p is not None], default=0.0)
    next_5_sum = sum([s for s in daily_sums[:5] if s is not None])

    if not rainy_days:
        window = {
            "en": "No significant rain expected in the next 7 days",
            "mr": "पुढील ७ दिवसांत लक्षणीय पावसाची शक्यता नाही",
        }
    else:
        first_day = rainy_days[0]
        last_day = min(7, max(first_day + 2, rainy_days[-1]))
        if first_day == 1:
            window = {"en": f"1–{min(3, last_day)} days", "mr": f"१–{min(3, last_day)} दिवसांत"}
        else:
            lo = max(1, first_day - 1)
            hi = min(7, max(lo + 2, last_day))
            window = {"en": f"{lo}–{hi} days", "mr": f"{lo}–{hi} दिवसांत"}

    return window, round(float(next_5_prob), 1), round(float(next_5_sum), 1)


def _build_daily_forecast_list(daily: dict) -> list[dict]:
    dates = daily.get("time", [])
    t_max = daily.get("temperature_2m_max", [])
    t_min = daily.get("temperature_2m_min", [])
    p_sum = daily.get("precipitation_sum", [])
    p_prob = daily.get("precipitation_probability_max", [])
    codes = daily.get("weather_code", [])

    items = []
    for idx, d_str in enumerate(dates[:7]):
        code = int(codes[idx]) if idx < len(codes) and codes[idx] is not None else 2
        items.append({
            "date": d_str,
            "temp_max": round(float(t_max[idx]), 1) if idx < len(t_max) and t_max[idx] is not None else None,
            "temp_min": round(float(t_min[idx]), 1) if idx < len(t_min) and t_min[idx] is not None else None,
            "precip_sum_mm": round(float(p_sum[idx]), 1) if idx < len(p_sum) and p_sum[idx] is not None else 0.0,
            "precip_prob_pct": round(float(p_prob[idx]), 0) if idx < len(p_prob) and p_prob[idx] is not None else 0.0,
            "weather_condition": WMO_CODES.get(code, WMO_CODES[2]),
        })
    return items


def _build_regional_fallback(
    resolved_mode: str,
    ref_rec: dict,
    lat: float,
    lon: float,
    dist_km: float,
    season: str,
    reason: str,
    gps_place: Optional[str] = None,
) -> dict:
    season_baselines = {
        "Kharif": {"temp": 27.6, "hum": 74.0, "rain_24h": 5.2, "press": 1007.5, "cloud": 62.0, "wmo": 2, "prob_5d": 68.0, "sum_5d": 28.0},
        "Rabi": {"temp": 22.8, "hum": 48.0, "rain_24h": 0.0, "press": 1014.8, "cloud": 18.0, "wmo": 1, "prob_5d": 12.0, "sum_5d": 0.8},
        "Summer": {"temp": 34.0, "hum": 38.0, "rain_24h": 0.0, "press": 1007.2, "cloud": 20.0, "wmo": 0, "prob_5d": 15.0, "sum_5d": 1.2},
        "Whole Year": {"temp": 26.8, "hum": 64.0, "rain_24h": 2.4, "press": 1010.5, "cloud": 44.0, "wmo": 2, "prob_5d": 54.0, "sum_5d": 18.0},
    }
    base = season_baselines.get(season, season_baselines["Kharif"])
    offset = ref_rec.get("climate_offset", {"temp_delta": 0.0, "hum_delta": 0.0, "wind_base": 11.0})

    temp = round(base["temp"] + float(offset.get("temp_delta", 0.0)), 1)
    hum = round(max(18.0, min(96.0, base["hum"] + float(offset.get("hum_delta", 0.0)))), 1)
    wind = round(float(offset.get("wind_base", 11.0)), 1)
    seasonal_rain = ref_rec["seasonal_rainfall_mm"].get(season, ref_rec["seasonal_rainfall_mm"]["Kharif"])

    today = date.today()
    probs = []
    sums = []
    daily_list = []
    for i in range(7):
        d = today + timedelta(days=i)
        wave = math.sin((i + (lat % 3)) * 0.9)
        day_max = round(temp + 4.2 + wave * 1.1, 1)
        day_min = round(temp - 6.5 + wave * 0.7, 1)
        day_prob = round(max(5.0, min(92.0, base["prob_5d"] - (i * 4.0) + (offset.get("hum_delta", 0.0) * 0.6))), 0)
        day_sum = round(max(0.0, (base["sum_5d"] / 5.0) * (day_prob / 65.0)), 1) if day_prob >= 45 else 0.0
        probs.append(day_prob)
        sums.append(day_sum)
        code = 61 if day_prob >= 65 else (2 if day_prob >= 35 else 1)
        daily_list.append({
            "date": d.isoformat(),
            "temp_max": day_max,
            "temp_min": day_min,
            "precip_sum_mm": day_sum,
            "precip_prob_pct": day_prob,
            "weather_condition": WMO_CODES[code],
        })

    window, prob_5d, sum_5d = _compute_rain_window(probs, sums)
    loc_label = (
        {
            "en": gps_place or f"GPS ({lat:.3f}°N, {lon:.3f}°E) · {ref_rec['district']}",
            "mr": gps_place or f"GPS ({lat:.3f}°N, {lon:.3f}°E) · {ref_rec['district_mr']}",
        }
        if resolved_mode == "gps"
        else {"en": ref_rec["district"], "mr": ref_rec["district_mr"]}
    )

    return {
        "source": "regional-climatology-fallback",
        "is_live": False,
        "fallback_reason": reason,
        "location_mode": resolved_mode,
        "location_label": loc_label,
        "district": ref_rec["district"],
        "district_mr": ref_rec["district_mr"],
        "zone": ref_rec.get("zone", "Maharashtra"),
        "nearest_distance_km": dist_km,
        "latitude": round(lat, 4),
        "longitude": round(lon, 4),
        "temperature": temp,
        "humidity": hum,
        "current_rain_mm": base["rain_24h"],
        "seasonal_rainfall_mm": seasonal_rain,
        "wind_speed_kmh": wind,
        "pressure_hpa": base["press"],
        "cloud_cover_pct": base["cloud"],
        "weather_condition": WMO_CODES[base["wmo"]],
        "rain_expected_window": window,
        "rain_probability_next_5d": prob_5d,
        "forecast_rain_mm_5d": sum_5d,
        "daily_forecast": daily_list,
        "fetched_at": datetime.now().isoformat(timespec="seconds"),
    }


async def _fetch_open_meteo_payload(lat: float, lon: float) -> dict:
    params = {
        "latitude": round(lat, 5),
        "longitude": round(lon, 5),
        "current": "temperature_2m,relative_humidity_2m,precipitation,weather_code,cloud_cover,surface_pressure,wind_speed_10m",
        "daily": "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max",
        "forecast_days": 7,
        "timezone": "Asia/Kolkata",
    }
    timeout = max(10.0, settings.weather_timeout_seconds)
    last_exc = None
    for attempt in range(2):
        try:
            async with httpx.AsyncClient(
                timeout=timeout,
                http2=False,
                headers={"User-Agent": "KRISHIVED-ADSS/1.0"},
            ) as client:
                resp = await client.get("https://api.open-meteo.com/v1/forecast", params=params)
                resp.raise_for_status()
                return resp.json()
        except Exception as exc:
            last_exc = exc
            if attempt == 0:
                await asyncio.sleep(0.35)
    raise last_exc


async def fetch_weather(
    district: Optional[str] = None,
    latitude: Optional[float] = None,
    longitude: Optional[float] = None,
    season: str = "Kharif",
    mode: Optional[str] = None,
) -> dict:
    resolved_mode, ref_rec, lat, lon, dist_km = resolve_location(
        district=district,
        latitude=latitude,
        longitude=longitude,
        mode=mode,
    )

    # 1. Try OpenWeatherMap if explicitly configured
    if settings.weather_provider == "openweather" and settings.openweather_api_key:
        try:
            async with httpx.AsyncClient(timeout=settings.weather_timeout_seconds) as client:
                r = await client.get(
                    "https://api.openweathermap.org/data/2.5/weather",
                    params={"lat": lat, "lon": lon, "appid": settings.openweather_api_key, "units": "metric"},
                )
                r.raise_for_status()
                d = r.json()
                cond_en = d["weather"][0]["description"].title()
                seasonal_rain = ref_rec["seasonal_rainfall_mm"].get(season, ref_rec["seasonal_rainfall_mm"]["Kharif"])
                return {
                    "source": "openweather",
                    "is_live": True,
                    "fallback_reason": None,
                    "location_mode": resolved_mode,
                    "location_label": {"en": ref_rec["district"], "mr": ref_rec["district_mr"]},
                    "district": ref_rec["district"],
                    "district_mr": ref_rec["district_mr"],
                    "zone": ref_rec.get("zone", "Maharashtra"),
                    "nearest_distance_km": dist_km,
                    "latitude": round(lat, 4),
                    "longitude": round(lon, 4),
                    "temperature": round(float(d["main"]["temp"]), 1),
                    "humidity": round(float(d["main"]["humidity"]), 1),
                    "current_rain_mm": round(float(d.get("rain", {}).get("1h", 0.0)), 1),
                    "seasonal_rainfall_mm": seasonal_rain,
                    "wind_speed_kmh": round(float(d["wind"]["speed"]) * 3.6, 1),
                    "pressure_hpa": round(float(d["main"]["pressure"]), 1),
                    "cloud_cover_pct": round(float(d["clouds"]["all"]), 1),
                    "weather_condition": {"en": cond_en, "mr": cond_en},
                    "rain_expected_window": {"en": "3–5 days", "mr": "३–५ दिवसांत"},
                    "rain_probability_next_5d": 62.0 if d["clouds"]["all"] > 50 else 25.0,
                    "forecast_rain_mm_5d": 22.0 if d["clouds"]["all"] > 50 else 4.0,
                    "daily_forecast": [],
                    "fetched_at": datetime.now().isoformat(timespec="seconds"),
                }
        except Exception as exc:
            logger.warning("OpenWeather lookup failed for (%s, %s): %s", lat, lon, exc)

    # 2. Primary Live Provider: Open-Meteo (plus parallel Nominatim district resolution in GPS mode)
    gps_place = None
    try:
        if resolved_mode == "gps":
            payload, (gps_place, geo_dist) = await asyncio.gather(
                _fetch_open_meteo_payload(lat, lon),
                _reverse_geocode_gps(lat, lon),
            )
            if geo_dist is not None:
                ref_rec = geo_dist
                dist_km = round(haversine_km(lat, lon, ref_rec["lat"], ref_rec["lon"]), 1)
        else:
            payload = await _fetch_open_meteo_payload(lat, lon)

        seasonal_rain = ref_rec["seasonal_rainfall_mm"].get(season, ref_rec["seasonal_rainfall_mm"]["Kharif"])
        loc_label = (
            {
                "en": gps_place or f"GPS ({lat:.3f}°N, {lon:.3f}°E · {ref_rec['district']})",
                "mr": gps_place or f"GPS ({lat:.3f}°N, {lon:.3f}°E · {ref_rec['district_mr']})",
            }
            if resolved_mode == "gps"
            else {"en": ref_rec["district"], "mr": ref_rec["district_mr"]}
        )

        curr = payload["current"]
        daily = payload.get("daily", {})
        probs = daily.get("precipitation_probability_max", [])
        sums = daily.get("precipitation_sum", [])
        window, prob_5d, sum_5d = _compute_rain_window(probs, sums)
        wmo = WMO_CODES.get(int(curr.get("weather_code", 2)), WMO_CODES[2])

        return {
            "source": "open-meteo",
            "is_live": True,
            "fallback_reason": None,
            "location_mode": resolved_mode,
            "location_label": loc_label,
            "district": ref_rec["district"],
            "district_mr": ref_rec["district_mr"],
            "zone": ref_rec.get("zone", "Maharashtra"),
            "nearest_distance_km": dist_km,
            "latitude": round(lat, 4),
            "longitude": round(lon, 4),
            "temperature": round(float(curr["temperature_2m"]), 1),
            "humidity": round(float(curr["relative_humidity_2m"]), 1),
            "current_rain_mm": round(float(curr.get("precipitation", 0.0)), 1),
            "seasonal_rainfall_mm": seasonal_rain,
            "wind_speed_kmh": round(float(curr.get("wind_speed_10m", 10.0)), 1),
            "pressure_hpa": round(float(curr.get("surface_pressure", 1010.0)), 1),
            "cloud_cover_pct": round(float(curr.get("cloud_cover", 40.0)), 1),
            "weather_condition": wmo,
            "rain_expected_window": window,
            "rain_probability_next_5d": prob_5d,
            "forecast_rain_mm_5d": sum_5d,
            "daily_forecast": _build_daily_forecast_list(daily),
            "fetched_at": datetime.now().isoformat(timespec="seconds"),
        }
    except Exception as exc:
        logger.warning("Open-Meteo fetch failed for (%s, %s): %s", lat, lon, exc)
        if resolved_mode == "gps":
            gps_place, geo_dist = await _reverse_geocode_gps(lat, lon)
            if geo_dist is not None:
                ref_rec = geo_dist
                dist_km = round(haversine_km(lat, lon, ref_rec["lat"], ref_rec["lon"]), 1)
        return _build_regional_fallback(
            resolved_mode=resolved_mode,
            ref_rec=ref_rec,
            lat=lat,
            lon=lon,
            dist_km=dist_km,
            season=season,
            reason=str(exc) or exc.__class__.__name__,
            gps_place=gps_place,
        )
