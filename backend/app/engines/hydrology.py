"""
Hydrology Rules Engine — Crop Hydrology & Water Matrix (FAO-56 Guidelines).
Computes reference evapotranspiration (ETo) via FAO-56 Penman-Monteith approximation,
crop water demand ETc = ETo * Kc across growth stages, daily & weekly Liters/acre,
method-aware irrigation schedules (Drip / Sprinkler / Flood), irrigation cost estimates,
and Water Conservation recommendations.
"""

from __future__ import annotations

import math

LITERS_PER_MM_ACRE = 4046.86  # 1 mm depth over 1 acre (4,046.86 m²) = 4,046.86 Liters

IRRIGATION_EFFICIENCY = {
    "Drip": 0.90,
    "Sprinkler": 0.75,
    "Flood": 0.55,
}

IRRIGATION_COST_PER_1000L_INR = {
    # Electricity/pumping + labor amortization per 1,000 L applied
    "Drip": 0.42,
    "Sprinkler": 0.54,
    "Flood": 0.68,
}


def compute_fao56_eto(temp_c: float, humidity_pct: float, wind_kmh: float, pressure_hpa: float, cloud_pct: float) -> float:
    """
    Computes daily FAO-56 Penman-Monteith reference evapotranspiration (mm/day)
    from weather telemetry inputs.
    """
    t = float(temp_c)
    rh = max(10.0, min(99.0, float(humidity_pct)))
    u2 = max(0.5, float(wind_kmh) / 3.6 * 0.75)  # Convert 10m wind km/h to 2m wind m/s
    p_kpa = float(pressure_hpa) / 10.0

    # Saturation & actual vapor pressure (kPa)
    es = 0.6108 * math.exp((17.27 * t) / (t + 237.3))
    ea = es * (rh / 100.0)
    vpd = max(0.1, es - ea)

    # Slope of vapor pressure curve & psychrometric constant
    delta = (4098.0 * es) / ((t + 237.3) ** 2)
    gamma = 0.000665 * p_kpa

    # Estimate net radiation Rn (MJ/m²/day) from clear-sky tropical/subtropical solar & cloud cover
    rs = max(8.0, 23.5 * (1.0 - 0.55 * (cloud_pct / 100.0)))
    rn = 0.62 * rs - 2.2

    num = 0.408 * delta * rn + gamma * (900.0 / (t + 273.0)) * u2 * vpd
    den = delta + gamma * (1.0 + 0.34 * u2)
    eto = max(2.2, min(8.5, num / den))
    return round(eto, 2)


def calculate_water_management(crop_info: dict, farmer_input: dict, irrigation_override: str | None = None) -> dict:
    method = irrigation_override or farmer_input.get("irrigation_method", "Drip")
    if method not in IRRIGATION_EFFICIENCY:
        method = "Drip"

    acres = float(farmer_input["land_area_acres"])
    eto = compute_fao56_eto(
        farmer_input["temperature"],
        farmer_input["humidity"],
        farmer_input["wind_speed_kmh"],
        farmer_input["pressure_hpa"],
        farmer_input["cloud_cover_pct"],
    )

    kc = crop_info["kc_stages"]
    d_min, d_max = crop_info["duration_days"]
    mid_days = round((d_min + d_max) / 2)
    w_min, w_max = crop_info["water_mm"]

    # Weighted seasonal Kc & ETc (mm)
    weighted_kc = 0.16 * kc["initial"] + 0.28 * kc["development"] + 0.36 * kc["mid_season"] + 0.20 * kc["late_season"]
    raw_etc_mm = eto * weighted_kc * mid_days
    # Anchor within crop's FAO-56 physiological band
    seasonal_mm = round(max(w_min, min(w_max, raw_etc_mm)))

    eff = IRRIGATION_EFFICIENCY[method]
    # Effective seasonal rainfall credit (up to 65% of rainfall contributes to root-zone moisture)
    eff_rain_mm = min(seasonal_mm * 0.65, float(farmer_input["rainfall_mm"]) * 0.55)
    net_irrigation_mm = max(seasonal_mm * 0.25, seasonal_mm - eff_rain_mm)
    gross_irrigation_mm = net_irrigation_mm / eff

    daily_net_mm = seasonal_mm / mid_days
    daily_liters_acre = round(daily_net_mm * LITERS_PER_MM_ACRE)
    weekly_liters_acre = round(daily_liters_acre * 7)

    gross_liters_acre_season = gross_irrigation_mm * LITERS_PER_MM_ACRE
    rate_1000l = IRRIGATION_COST_PER_1000L_INR[method]
    total_irrigation_cost_acre = round((gross_liters_acre_season / 1000.0) * rate_1000l)
    electricity_cost_acre = round(total_irrigation_cost_acre * 0.62)
    labor_cost_acre = round(total_irrigation_cost_acre * 0.38)

    # Method-specific frequency factor
    freq_days = {"Drip": (2, 3), "Sprinkler": (5, 7), "Flood": (8, 12)}[method]
    dur_hours = {"Drip": "1.5–2.5 hrs", "Sprinkler": "3–4 hrs", "Flood": "5–7 hrs"}[method]
    dur_hours_mr = {"Drip": "१.५–२.५ तास", "Sprinkler": "३–४ तास", "Flood": "५–७ तास"}[method]

    stages = [
        {
            "stage": {"en": "Germination & Establishment", "mr": "उगवण व रोप अवस्था"},
            "kc": kc["initial"],
            "etc_mm_day": round(eto * kc["initial"], 2),
            "liters_acre_day": round(eto * kc["initial"] * LITERS_PER_MM_ACRE),
            "frequency": {"en": f"Every {freq_days[0]}–{freq_days[0]+1} days", "mr": f"दर {freq_days[0]}–{freq_days[0]+1} दिवसांनी"},
            "duration": {"en": dur_hours, "mr": dur_hours_mr},
        },
        {
            "stage": {"en": "Vegetative Development", "mr": "शाकीय वाढ अवस्था"},
            "kc": kc["development"],
            "etc_mm_day": round(eto * kc["development"], 2),
            "liters_acre_day": round(eto * kc["development"] * LITERS_PER_MM_ACRE),
            "frequency": {"en": f"Every {freq_days[0]}–{freq_days[1]} days", "mr": f"दर {freq_days[0]}–{freq_days[1]} दिवसांनी"},
            "duration": {"en": dur_hours, "mr": dur_hours_mr},
        },
        {
            "stage": {"en": "Flowering & Pod/Grain Filling (Peak)", "mr": "फुलोरा व दाणे भरणे (उच्च गरज)"},
            "kc": kc["mid_season"],
            "etc_mm_day": round(eto * kc["mid_season"], 2),
            "liters_acre_day": round(eto * kc["mid_season"] * LITERS_PER_MM_ACRE),
            "frequency": {"en": f"Every {freq_days[0]} days (critical moisture)", "mr": f"दर {freq_days[0]} दिवसांनी (संवेदनशील अवस्था)"},
            "duration": {"en": dur_hours, "mr": dur_hours_mr},
        },
        {
            "stage": {"en": "Maturation & Harvest", "mr": "पक्वता व काढणी अवस्था"},
            "kc": kc["late_season"],
            "etc_mm_day": round(eto * kc["late_season"], 2),
            "liters_acre_day": round(eto * kc["late_season"] * LITERS_PER_MM_ACRE),
            "frequency": {"en": "Stop 10–14 days before harvest", "mr": "काढणीपूर्वी १०–१४ दिवस पाणी बंद करा"},
            "duration": {"en": "Reduced light cycle", "mr": "कमी कालावधीचे हलके सिंचन"},
        },
    ]

    rain_window = farmer_input.get("rain_expected_window") or "3–5 days"
    if isinstance(rain_window, str):
        rain_forecast_obj = {"en": rain_window, "mr": rain_window}
    else:
        rain_forecast_obj = rain_window

    conservation = {
        "rainwater_harvesting": [
            {
                "title": {"en": "Farm Pond (Shet-Tale)", "mr": "शेततळे निर्मिती"},
                "detail": {
                    "en": "Construct a lined farm pond on 2–3% of land area to capture monsoon runoff for protective flowering irrigation.",
                    "mr": "शेताच्या २–३% क्षेत्रावर प्लॅस्टिक अस्तरीकरण केलेले शेततळे तयार करून पावसाचे पाणी साठवा.",
                },
            },
            {
                "title": {"en": "Contour Bunding & Furrow Ridges", "mr": "समपातळी बांधबंदिस्ती व सरी-वरंबा"},
                "detail": {
                    "en": "Plough across the slope and build broad-bed furrows (BBF) to slow runoff and increase rainwater percolation.",
                    "mr": "उतारास आडवी मशागत व रुंद वरंबा सरी (BBF) पद्धतीने जमिनीत पाणी मुरण्याचे प्रमाण वाढवा.",
                },
            },
            {
                "title": {"en": "Runoff Storage & Recharge Trenches", "mr": "पाझर चर व विहीर पुनर्भरण"},
                "detail": {
                    "en": "Channel rooftop/field drainage through silt-trap filters into borewells or dug wells.",
                    "mr": "शेतातील वाहणारे अतिरिक्त पाणी गाळणीद्वारे बोअरवेल किंवा विहिरीत सोडून भूजल पुनर्भरण करा.",
                },
            },
        ],
        "water_saving_practices": [
            {
                "title": {"en": "Organic Crop Residue Mulching", "mr": "सेंद्रिय आच्छादन (Mulching)"},
                "detail": {
                    "en": "Spread 2–3 tonnes/acre of straw or crop residue between rows to cut soil evaporation by 25–35%.",
                    "mr": "ओळींमधील जमिनीवर पेंढा किंवा पालापाचोळ्याचे आच्छादन केल्यास बाष्पीभवन २५–३५% कमी होते.",
                },
            },
            {
                "title": {"en": "Drip Nozzle & Lateral Maintenance", "mr": "ठिबक नळ्या व ड्रीपर स्वच्छता"},
                "detail": {
                    "en": "Flush drip laterals biweekly and clean screen/sand filters to prevent clogging and ensure uniform emitter flow.",
                    "mr": "दर १५ दिवसांनी ठिबक लॅटरल्स फ्लश करा व स्क्रीन/वाळू फिल्टर स्वच्छ ठेवा जेणेकरून पाणी समप्रमाणात मिळेल.",
                },
            },
            {
                "title": {"en": "Soil Moisture Retention & Night Irrigation", "mr": "ओलावा टिकवणे व सायंकाळचे सिंचन"},
                "detail": {
                    "en": "Irrigate during early morning or evening hours and boost soil organic matter to hold moisture longer.",
                    "mr": "सिंचन सकाळी लवकर किंवा संध्याकाळी करा आणि शेणखताच्या वापराने जमिनीत ओलावा टिकवा.",
                },
            },
        ],
    }

    return {
        "eto_mm_day": eto,
        "seasonal_requirement_mm": seasonal_mm,
        "seasonal_range_mm": f"{w_min}–{w_max} mm",
        "daily_average_liters_per_acre": daily_liters_acre,
        "weekly_requirement_liters_per_acre": weekly_liters_acre,
        "rain_expected_forecast": rain_forecast_obj,
        "irrigation_planner": {
            "selected_method": method,
            "efficiency_pct": round(eff * 100),
            "schedule": stages,
            "cost_breakdown": {
                "electricity_pumping_per_acre_inr": electricity_cost_acre,
                "labor_per_acre_inr": labor_cost_acre,
                "total_per_acre_inr": total_irrigation_cost_acre,
                "total_farm_inr": round(total_irrigation_cost_acre * acres),
            },
        },
        "conservation": conservation,
    }
