from __future__ import annotations

from typing import Optional
from fastapi import APIRouter, HTTPException, Query

from app.engines.fertilizer import calculate_fertilizer_plan
from app.engines.hydrology import calculate_water_management
from app.engines.market import get_market_intelligence
from app.engines.recommender import get_crop_knowledge, get_rf_model, recommend_top_5
from app.ml.xai_explainer import build_agronomic_rationale, compute_tree_contributions
from app.schemas import FarmerInput

import numpy as np

router = APIRouter(prefix="/api/advisory", tags=["Crop Advisory"])


def _build_crop_advantages(crop_info: dict, farmer_dict: dict) -> list[dict]:
    ph = float(farmer_dict["ph"])
    ph_lo, ph_hi = crop_info["optimal"]["ph"]
    temp = float(farmer_dict["temperature"])
    t_lo, t_hi = crop_info["optimal"]["temperature"]
    crop_en = crop_info["name"]["en"]
    crop_mr = crop_info["name"]["mr"]
    irr = farmer_dict["irrigation_method"]
    best_en = ", ".join(crop_info["best_months"]["en"])
    best_mr = ", ".join(crop_info["best_months"]["mr"])

    return [
        {
            "key": "soil_chemistry",
            "title": {"en": "Soil Chemistry Fit", "mr": "जमिनीची रासायनिक सुसंगतता"},
            "detail": {
                "en": f"Your soil pH ({ph:.1f}) and {farmer_dict['soil_type']} profile match {crop_en}'s ideal pH band ({ph_lo}–{ph_hi}) and existing NPK reserve.",
                "mr": f"तुमच्या जमिनीचा सामू ({ph:.1f}) व {farmer_dict['soil_type']} प्रकार {crop_mr} च्या आदर्श सामू ({ph_lo}–{ph_hi}) आणि NPK पातळीशी उत्तम जुळतो.",
            },
        },
        {
            "key": "climatic_resilience",
            "title": {"en": "Climatic Resilience", "mr": "हवामान अनुकूलता"},
            "detail": {
                "en": f"High compatibility with ambient temperature ({temp:.1f}°C vs optimal {t_lo}–{t_hi}°C) and regional {farmer_dict['season']} weather patterns.",
                "mr": f"सध्याचे तापमान ({temp:.1f}°C; आदर्श {t_lo}–{t_hi}°C) आणि {farmer_dict['season']} हंगामातील हवामानाशी उत्कृष्ट सुसंगतता.",
            },
        },
        {
            "key": "water_efficiency",
            "title": {"en": "Water Efficiency", "mr": "पाण्याचा कार्यक्षम वापर"},
            "detail": {
                "en": f"Seasonal water demand ({crop_info['water_mm'][0]}–{crop_info['water_mm'][1]} mm) works efficiently under {irr} irrigation.",
                "mr": f"पिकाची हंगामी पाण्याची गरज ({crop_info['water_mm'][0]}–{crop_info['water_mm'][1]} मिमी) {irr} सिंचन पद्धतीसोबत अत्यंत कार्यक्षम ठरते.",
            },
        },
        {
            "key": "market_alignment",
            "title": {"en": "Market Alignment", "mr": "बाजारपेठ अनुकूलता"},
            "detail": {
                "en": f"Strong regional demand near {farmer_dict['district']} APMC, with peak price realization typically in {best_en}.",
                "mr": f"{farmer_dict['district']} बाजार समितीमध्ये चांगली मागणी असून {best_mr} महिन्यांत सर्वोत्तम बाजारभाव मिळण्याची शक्यता आहे.",
            },
        },
    ]


def _build_risks_and_limitations(crop_info: dict, farmer_dict: dict) -> list[dict]:
    wl = crop_info["waterlogging_sensitivity"]
    wl_mr = {"High": "जास्त", "Moderate-High": "मध्यम-जास्त", "Moderate": "मध्यम", "Low": "कमी"}.get(wl, wl)
    return [
        {
            "key": "pest_disease",
            "title": {"en": "Pest & Disease Susceptibility", "mr": "कीड व रोग संवेदनशीलता"},
            "detail": crop_info["pests"],
        },
        {
            "key": "waterlogging",
            "title": {"en": "Waterlogging Sensitivity", "mr": "पाणी साचण्याची संवेदनशीलता"},
            "detail": {
                "en": f"{wl} sensitivity to root damage during sudden heavy rainfall; maintain field drainage channels and raised beds.",
                "mr": f"अचानक अतिवृष्टी झाल्यास मुळांना इजा होण्याची {wl_mr} संवेदनशीलता आहे; शेतात निचरा चारी व गादीवाफे ठेवा.",
            },
        },
        {
            "key": "market_volatility",
            "title": {"en": "Market Price Volatility", "mr": "बाजारभावातील चढउतार"},
            "detail": {
                "en": "Risk of temporary price dips during peak harvest arrival surges at local APMC mandis; stagger sales or use warehouse receipts where feasible.",
                "mr": "काढणीच्या मुख्य काळात स्थानिक बाजार समितीत आवक वाढल्यास दर तात्पुरते घसरू शकतात; शक्य असल्यास टप्प्याटप्प्याने विक्री करा.",
            },
        },
        {
            "key": "extreme_weather",
            "title": {"en": "Extreme Weather Risks", "mr": "अतिरेकी हवामानाचा धोका"},
            "detail": crop_info["weather_risk"],
        },
    ]


@router.post("/{crop_key}")
async def get_crop_advisory(
    crop_key: str,
    payload: FarmerInput,
    irrigation_method_override: Optional[str] = Query(default=None),
):
    kb = get_crop_knowledge()
    key = crop_key.lower().strip()
    if key not in kb:
        raise HTTPException(status_code=404, detail=f"Unknown crop '{crop_key}'")

    crop_info = kb[key]
    farmer_dict = payload.model_dump()
    rf = get_rf_model()
    classes = list(rf.classes_)
    class_idx = classes.index(key)

    x_vec = np.array([[
        float(farmer_dict["nitrogen"]),
        float(farmer_dict["phosphorus"]),
        float(farmer_dict["potassium"]),
        float(farmer_dict["temperature"]),
        float(farmer_dict["humidity"]),
        float(farmer_dict["ph"]),
        float(farmer_dict["rainfall_mm"]),
    ]])

    xai = compute_tree_contributions(rf, x_vec, class_idx)
    reasons = build_agronomic_rationale(crop_info, farmer_dict, xai)

    # Consistent suitability score from recommender
    rec_summary = recommend_top_5(farmer_dict)
    matched = next((c for c in rec_summary["top_crops"] if c["crop_key"] == key), None)
    suitability_pct = matched["suitability_pct"] if matched else round(max(45.0, min(95.0, xai["predicted_probability_pct"] * 1.4 + 35.0)))

    water = calculate_water_management(crop_info, farmer_dict, irrigation_override=irrigation_method_override)
    fertilizer = calculate_fertilizer_plan(crop_info, farmer_dict)
    market = await get_market_intelligence(crop_info, farmer_dict)
    advantages = _build_crop_advantages(crop_info, farmer_dict)
    risks = _build_risks_and_limitations(crop_info, farmer_dict)

    return {
        "crop_key": key,
        "name": crop_info["name"],
        "color": crop_info["color"],
        "duration_days": crop_info["duration_days"],
        "seasons": crop_info["seasons"],
        # Module 1
        "crop_timeline": crop_info["timeline"],
        # Module 2
        "suitability_analysis": {
            "suitability_pct": suitability_pct,
            "ml_probability_pct": xai["predicted_probability_pct"],
            "base_probability_pct": xai["base_probability_pct"],
            "reasons": reasons,
            "shap_contributions": xai["feature_contributions"],
        },
        # Module 3
        "water_management": water,
        # Module 4
        "fertilizer_intelligence": fertilizer,
        # Module 5
        "market_intelligence": market,
        # Module 6
        "crop_advantages": advantages,
        # Module 7
        "risks_and_limitations": risks,
    }
