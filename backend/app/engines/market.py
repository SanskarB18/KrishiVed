"""
Dynamic Time-Series Market Intelligence Engine.
- Maps farmer location to nearest regional APMC mandi using Haversine distance.
- Supports optional live data.gov.in AGMARKNET API integration via KRISHIVED_AGMARKNET_API_KEY
  with seamless fallback to the APMC Mandi Price Dataset (apmc_mandi_prices.csv).
- Uses the trained quantile Gradient Boosting model to forecast future price ranges (₹/Quintal).
- Computes Estimated Gross Revenue Range (Land Area × Yield Potential × Predicted Price Range).
- Intentionally omits Net Profit and includes the mandatory bilingual explanation.
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Optional

import httpx
import joblib
import numpy as np
import pandas as pd

from app.config import settings
from app.engines.weather import haversine_km, load_mandis

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
FORECASTER_PATH = BASE_DIR / "ml" / "artifacts" / "price_quantile_forecaster.joblib"

_PRICE_DF_CACHE: pd.DataFrame | None = None
_FORECASTER_CACHE: dict | None = None


def _get_price_df() -> pd.DataFrame:
    global _PRICE_DF_CACHE
    if _PRICE_DF_CACHE is None:
        _PRICE_DF_CACHE = pd.read_csv(DATA_DIR / "apmc_mandi_prices.csv")
    return _PRICE_DF_CACHE


def _get_forecaster() -> dict:
    global _FORECASTER_CACHE
    if _FORECASTER_CACHE is None:
        if not FORECASTER_PATH.exists():
            from app.ml.train_price_model import train_and_save
            train_and_save()
        _FORECASTER_CACHE = joblib.load(FORECASTER_PATH)
    return _FORECASTER_CACHE


def find_nearest_mandi(district: Optional[str], lat: Optional[float], lon: Optional[float]) -> tuple[dict, float]:
    mandis = load_mandis()
    if lat is not None and lon is not None:
        nearest = min(mandis, key=lambda m: haversine_km(lat, lon, m["lat"], m["lon"]))
        dist = round(haversine_km(lat, lon, nearest["lat"], nearest["lon"]), 1)
        return nearest, dist
    if district:
        for m in mandis:
            if m["district"].lower() == district.strip().lower():
                return m, 0.0
    return mandis[0], 0.0


async def _try_live_agmarknet(crop_en: str, district: str) -> Optional[int]:
    if not settings.agmarknet_api_key:
        return None
    try:
        async with httpx.AsyncClient(timeout=4.0) as client:
            resp = await client.get(
                "https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070",
                params={
                    "api-key": settings.agmarknet_api_key,
                    "format": "json",
                    "limit": 5,
                    "filters[commodity]": crop_en.split("(")[0].strip(),
                    "filters[district]": district,
                },
            )
            resp.raise_for_status()
            recs = resp.json().get("records", [])
            if recs:
                modal = float(recs[0].get("modal_price", 0))
                if modal > 0:
                    return round(modal)
    except Exception:
        return None
    return None


def _forecast_future_price_range(crop_key: str, mandi_id: str, series_df: pd.DataFrame, horizon_months: int = 3) -> tuple[int, int, int]:
    bundle = _get_forecaster()
    models = bundle["models"]
    encoder = bundle["encoder"]

    last_rows = series_df.sort_values("date").tail(12)
    modals = last_rows["modal_price"].tolist()
    lag_1 = modals[-1]
    lag_3 = modals[-3] if len(modals) >= 3 else modals[0]
    lag_12 = modals[0]
    roll_3 = float(np.mean(modals[-3:]))

    last_dt = pd.to_datetime(last_rows["date"].iloc[-1])
    target_month = ((last_dt.month - 1 + horizon_months) % 12) + 1
    time_idx = (last_dt.year - 2024) * 12 + (last_dt.month - 1) + horizon_months

    enc_df = pd.DataFrame([[crop_key, mandi_id]], columns=["crop", "mandi_id"])
    enc_vals = encoder.transform(enc_df)
    X_pred = pd.DataFrame([{
        "crop_enc": enc_vals[0, 0],
        "mandi_enc": enc_vals[0, 1],
        "time_idx": time_idx,
        "month_sin": math.sin(2 * math.pi * target_month / 12.0),
        "month_cos": math.cos(2 * math.pi * target_month / 12.0),
        "lag_1": lag_1,
        "lag_3": lag_3,
        "lag_12": lag_12,
        "roll_3": roll_3,
    }])

    p_low = float(models["low"].predict(X_pred)[0])
    p_med = float(models["median"].predict(X_pred)[0])
    p_high = float(models["high"].predict(X_pred)[0])

    # Ensure sensible ordering and minimum spread for range display
    lo = max(100, round(min(p_low, p_med * 0.94), -1))
    med = max(lo, round(p_med, -1))
    hi = max(lo + 100, round(max(p_high, p_med * 1.06), -1))
    return int(lo), int(med), int(hi)


async def get_market_intelligence(crop_info: dict, farmer_input: dict, use_live_api: bool = True) -> dict:
    crop_key = crop_info["key"]
    mandi, distance_km = find_nearest_mandi(
        farmer_input.get("district"),
        farmer_input.get("latitude"),
        farmer_input.get("longitude"),
    )

    df = _get_price_df()
    sub = df[(df["crop"] == crop_key) & (df["mandi_id"] == mandi["id"])].sort_values("date")
    if sub.empty:
        sub = df[df["crop"] == crop_key].sort_values("date").tail(36)

    history = [
        {
            "date": row["date"][:7],
            "min_price": int(row["min_price"]),
            "modal_price": int(row["modal_price"]),
            "max_price": int(row["max_price"]),
            "arrivals_quintals": int(row["arrivals_quintals"]),
        }
        for _, row in sub.tail(24).iterrows()
    ]

    latest_modal = history[-1]["modal_price"]
    prev_modal = history[-4]["modal_price"] if len(history) >= 4 else history[0]["modal_price"]
    live_modal = await _try_live_agmarknet(crop_info["name"]["en"], mandi["district"]) if use_live_api else None
    current_price = live_modal if live_modal else latest_modal

    pred_low, pred_med, pred_high = _forecast_future_price_range(crop_key, mandi["id"], sub, horizon_months=3)

    acres = float(farmer_input["land_area_acres"])
    y_min, y_max = crop_info["yield_q_acre"]
    rev_min = round(acres * y_min * pred_low, -2)
    rev_max = round(acres * y_max * pred_high, -2)

    pct_change_q = ((latest_modal - prev_modal) / max(1, prev_modal)) * 100
    if crop_info["demand_trend"] == "High" or pct_change_q >= 2.0:
        demand_obj = {"en": "High & Rising Regional Demand", "mr": "उच्च व वाढती प्रादेशिक मागणी"}
    elif crop_info["demand_trend"] == "Moderate-High":
        demand_obj = {"en": "Moderate-High Steady Demand", "mr": "मध्यम-उच्च व स्थिर मागणी"}
    else:
        demand_obj = {"en": "Steady Baseline Demand", "mr": "स्थिर व नियमित बाजार मागणी"}

    return {
        "recommended_market": {
            "id": mandi["id"],
            "name": mandi["name"],
            "district": {"en": mandi["district"], "mr": mandi["district_mr"]},
            "distance_km": distance_km,
            "data_source": "agmarknet-live" if live_modal else "apmc-mandi-dataset",
        },
        "current_price_per_quintal_inr": int(current_price),
        "historical_prices": history,
        "best_selling_months": crop_info["best_months"],
        "demand_trend": demand_obj,
        "ai_predicted_price_range": {
            "min_inr": pred_low,
            "median_inr": pred_med,
            "max_inr": pred_high,
            "unit": {"en": "₹ / Quintal", "mr": "₹ / क्विंटल"},
        },
        "estimated_gross_revenue": {
            "min_inr": int(rev_min),
            "max_inr": int(rev_max),
            "yield_range_q_per_acre": crop_info["yield_q_acre"],
            "land_area_acres": acres,
        },
        "net_profit_omission_note": {
            "en": "Note on Profit Prediction: Net profit is intentionally omitted because actual profit depends on dynamic, uncontrollable factors (such as labor cost surges, transportation variations, storage losses, and market shifts) that cannot be accurately evaluated or predicted.",
            "mr": "नफ्याच्या अंदाजाबाबत नोंद: निव्वळ नफा (Net Profit) मुद्दाम दाखवलेला नाही कारण प्रत्यक्ष नफा मजुरी दरातील चढउतार, वाहतूक खर्च, साठवणूक नुकसान आणि बाजारातील अकल्पित बदल यांसारख्या गतिमान व अनियंत्रित घटकांवर अवलंबून असतो, ज्यांचा अचूक अंदाज बांधता येत नाही.",
        },
    }


def quick_revenue_estimate_sync(crop_info: dict, district: Optional[str], lat: Optional[float], lon: Optional[float], acres: float) -> tuple[int, int]:
    """Fast synchronous revenue estimate for the Top-5 Quick Comparison Chart."""
    mandi, _ = find_nearest_mandi(district, lat, lon)
    df = _get_price_df()
    sub = df[(df["crop"] == crop_info["key"]) & (df["mandi_id"] == mandi["id"])].sort_values("date")
    if sub.empty:
        sub = df[df["crop"] == crop_info["key"]].sort_values("date").tail(24)
    pred_low, _, pred_high = _forecast_future_price_range(crop_info["key"], mandi["id"], sub, horizon_months=3)
    y_min, y_max = crop_info["yield_q_acre"]
    return int(round(acres * y_min * pred_low, -2)), int(round(acres * y_max * pred_high, -2))
