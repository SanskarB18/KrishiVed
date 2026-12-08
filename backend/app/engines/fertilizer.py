"""
Agronomic Rules Engine — Soil Deficit & Fertilizer Matrix (ICAR Standards).
Computes N, P, K gaps and converts them stoichiometrically into:
- DAP (18-46-0) -> supplies Phosphorus and contributes 18% Nitrogen
- Urea (46-0-0) -> supplies remaining Nitrogen gap
- MOP (0-0-60) -> supplies Potassium gap
Also builds itemized & farm-total costs, 3-stage split schedule (Basal, 1st Top Dressing, 2nd Top Dressing),
optional organic alternatives (Vermicompost, FYM, Bio-fertilizers), and Smart Weather Alerts.
"""

from __future__ import annotations


# Subsidized Indian retail reference rates (INR per kg)
FERTILIZER_PRICES_INR_PER_KG = {
    "urea": 6.0,     # ~₹266.50 per 45 kg bag
    "dap": 27.0,     # ~₹1,350 per 50 kg bag
    "mop": 34.0,     # ~₹1,700 per 50 kg bag
}


def calculate_fertilizer_plan(crop_info: dict, farmer_input: dict) -> dict:
    target = crop_info["npk_target_kg_acre"]
    soil_n = float(farmer_input["nitrogen"])
    soil_p = float(farmer_input["phosphorus"])
    soil_k = float(farmer_input["potassium"])
    acres = float(farmer_input["land_area_acres"])

    # Soil availability correction factor: roughly 40% of soil test reserve is readily mineralized in one season
    # We keep a minimum agronomic maintenance dose (25% of target) even on high-fertility soils.
    n_gap = max(target["N"] * 0.25, target["N"] - soil_n * 0.45)
    p_gap = max(target["P"] * 0.25, target["P"] - soil_p * 0.45)
    k_gap = max(target["K"] * 0.25, target["K"] - soil_k * 0.45)

    # 1. DAP (18% N, 46% P2O5)
    dap_kg_acre = round(p_gap / 0.46, 1)
    n_from_dap = dap_kg_acre * 0.18

    # 2. Urea (46% N) for remaining Nitrogen
    rem_n_gap = max(0.0, n_gap - n_from_dap)
    urea_kg_acre = round(rem_n_gap / 0.46, 1)

    # 3. MOP (60% K2O)
    mop_kg_acre = round(k_gap / 0.60, 1)

    urea_cost_acre = round(urea_kg_acre * FERTILIZER_PRICES_INR_PER_KG["urea"])
    dap_cost_acre = round(dap_kg_acre * FERTILIZER_PRICES_INR_PER_KG["dap"])
    mop_cost_acre = round(mop_kg_acre * FERTILIZER_PRICES_INR_PER_KG["mop"])
    total_cost_acre = urea_cost_acre + dap_cost_acre + mop_cost_acre

    products = [
        {
            "id": "urea",
            "name": {"en": "Urea (46-0-0)", "mr": "युरिया (४६-०-०)"},
            "purpose": {
                "en": "Nitrogen (N) supply for leafy vegetative expansion",
                "mr": "पानांच्या व खोडाच्या जोरदार शाकीय वाढीसाठी नत्र (N) पुरवठा",
            },
            "dosage_kg_per_acre": urea_kg_acre,
            "total_kg_for_farm": round(urea_kg_acre * acres, 1),
            "rate_per_kg_inr": FERTILIZER_PRICES_INR_PER_KG["urea"],
            "cost_per_acre_inr": urea_cost_acre,
            "total_cost_inr": round(urea_cost_acre * acres),
        },
        {
            "id": "dap",
            "name": {"en": "DAP (Di-ammonium Phosphate, 18-46-0)", "mr": "डी.ए.पी. (डाय-अमोनियम फॉस्फेट, १८-४६-०)"},
            "purpose": {
                "en": "Phosphorus (P) supply for strong root anchoring and seed formation",
                "mr": "मजबूत मुळे धरण्यासाठी आणि दाणे/बोंडे भरण्यासाठी स्फुरद (P) पुरवठा",
            },
            "dosage_kg_per_acre": dap_kg_acre,
            "total_kg_for_farm": round(dap_kg_acre * acres, 1),
            "rate_per_kg_inr": FERTILIZER_PRICES_INR_PER_KG["dap"],
            "cost_per_acre_inr": dap_cost_acre,
            "total_cost_inr": round(dap_cost_acre * acres),
        },
        {
            "id": "mop",
            "name": {"en": "MOP (Muriate of Potash, 0-0-60)", "mr": "एम.ओ.पी. (म्युरेट ऑफ पोटॅश, ०-०-६०)"},
            "purpose": {
                "en": "Potassium (K) supply for disease resistance, drought tolerance, and crop quality",
                "mr": "रोगप्रतिकारक शक्ती, दुष्काळ सहनशक्ती आणि उत्कृष्ट प्रतीसाठी पालाश (K) पुरवठा",
            },
            "dosage_kg_per_acre": mop_kg_acre,
            "total_kg_for_farm": round(mop_kg_acre * acres, 1),
            "rate_per_kg_inr": FERTILIZER_PRICES_INR_PER_KG["mop"],
            "cost_per_acre_inr": mop_cost_acre,
            "total_cost_inr": round(mop_cost_acre * acres),
        },
    ]

    # Split Schedule:
    # Basal Dose: 100% DAP + 50% MOP + 30% Urea
    # 1st Top Dressing (Vegetative): 40% Urea + 25% MOP
    # 2nd Top Dressing (Pre-Flowering): 30% Urea + 25% MOP
    schedule = [
        {
            "stage": "basal",
            "title": {"en": "Basal Dose", "mr": "पायाभूत खत मात्रा (Basal Dose)"},
            "timing": {
                "en": "Applied during Land Preparation & Sowing",
                "mr": "जमीन मशागत व पेरणीच्या वेळी द्यावे",
            },
            "doses": [
                {"product": {"en": "DAP", "mr": "डी.ए.पी."}, "kg_per_acre": round(dap_kg_acre, 1)},
                {"product": {"en": "Urea", "mr": "युरिया"}, "kg_per_acre": round(urea_kg_acre * 0.30, 1)},
                {"product": {"en": "MOP", "mr": "एम.ओ.पी."}, "kg_per_acre": round(mop_kg_acre * 0.50, 1)},
            ],
        },
        {
            "stage": "first_top_dressing",
            "title": {"en": "First Top Dressing", "mr": "पहिला वरखत हप्ता (First Top Dressing)"},
            "timing": {
                "en": "Applied during Vegetative Growth stage (25–35 DAS)",
                "mr": "शाकीय वाढीच्या अवस्थेत (पेरणीपासून २५–३५ दिवसांनी)",
            },
            "doses": [
                {"product": {"en": "Urea", "mr": "युरिया"}, "kg_per_acre": round(urea_kg_acre * 0.40, 1)},
                {"product": {"en": "MOP", "mr": "एम.ओ.पी."}, "kg_per_acre": round(mop_kg_acre * 0.25, 1)},
            ],
        },
        {
            "stage": "second_top_dressing",
            "title": {"en": "Second Top Dressing", "mr": "दुसरा वरखत हप्ता (Second Top Dressing)"},
            "timing": {
                "en": "Applied prior to Flowering stage (45–60 DAS)",
                "mr": "फुलोरा येण्यापूर्वी (पेरणीपासून ४५–६० दिवसांनी)",
            },
            "doses": [
                {"product": {"en": "Urea", "mr": "युरिया"}, "kg_per_acre": round(urea_kg_acre * 0.30, 1)},
                {"product": {"en": "MOP", "mr": "एम.ओ.पी."}, "kg_per_acre": round(mop_kg_acre * 0.25, 1)},
            ],
        },
    ]

    organic_options = [
        {
            "name": {"en": "Vermicompost", "mr": "गांडूळ खत (Vermicompost)"},
            "dosage": {"en": "400–500 kg / acre", "mr": "४००–५०० किलो / एकर"},
            "benefit": {
                "en": "Improves soil microbial activity and can replace 20–25% of chemical Urea demand.",
                "mr": "जमिनीतील उपयुक्त जिवाणू वाढवते आणि रासायनिक युरियाचा वापर २०–२५% कमी करते.",
            },
        },
        {
            "name": {"en": "Farm Yard Manure (FYM)", "mr": "शेणखत / कंपोस्ट खत (FYM)"},
            "dosage": {"en": "2.0–3.0 tonnes / acre", "mr": "२.०–३.० टन / एकर"},
            "benefit": {
                "en": "Incorporating well-decomposed FYM during ploughing boosts water retention and organic carbon.",
                "mr": "नांगरटीवेळी कुजलेले शेणखत मिसळल्याने जमिनीची पाणी धरून ठेवण्याची क्षमता व सेंद्रिय कर्ब वाढतो.",
            },
        },
        {
            "name": {"en": "Bio-fertilizers (Rhizobium / PSB / Azotobacter)", "mr": "जैविक खते (रायझोबियम / पी.एस.बी. / अझोटोबॅक्टर)"},
            "dosage": {"en": "250 g seed treatment + 1 L/acre drip drench", "mr": "२५० ग्रॅम बीजप्रक्रिया + १ लिटर/एकर ठिबकद्वारे"},
            "benefit": {
                "en": "Fixes atmospheric nitrogen naturally and solubilizes locked soil phosphorus.",
                "mr": "हवेतील नत्र नैसर्गिकरीत्या स्थिर करते आणि जमिनीतील अस्थिर स्फुरद पिकाला उपलब्ध करून देते.",
            },
        },
    ]

    # Smart Weather Alert evaluation
    rain_prob = float(farmer_input.get("rain_probability_next_5d", 0.0))
    rain_5d_mm = float(farmer_input.get("forecast_rain_mm_5d", 0.0))
    rain_window = farmer_input.get("rain_expected_window") or "3–5 days"
    alert_active = rain_prob >= 50.0 or rain_5d_mm >= 12.0

    if alert_active:
        weather_alert = {
            "active": True,
            "severity": "warning",
            "rain_window": rain_window,
            "rain_probability_pct": round(rain_prob, 1),
            "forecast_rain_mm": round(rain_5d_mm, 1),
            "message": {
                "en": f"SMART WEATHER ALERT: Rain expected within {rain_window} (probability {rain_prob:.0f}%, ~{rain_5d_mm:.0f} mm). Do NOT apply chemical fertilizers during this period to prevent nutrient run-off, soil leaching, and wasted financial investment.",
                "mr": f"स्मार्ट हवामान इशारा: पुढील {rain_window} पावसाची शक्यता आहे (शक्यता {rain_prob:.0f}%, ~{rain_5d_mm:.0f} मिमी). अन्नद्रव्ये वाहून जाणे, जमिनीतून निचरा होणे आणि आर्थिक नुकसान टाळण्यासाठी या काळात रासायनिक खते देऊ नका.",
            },
        }
    else:
        weather_alert = {
            "active": False,
            "severity": "safe",
            "rain_window": rain_window,
            "rain_probability_pct": round(rain_prob, 1),
            "forecast_rain_mm": round(rain_5d_mm, 1),
            "message": {
                "en": f"WEATHER CLEAR FOR APPLICATION: Low rain risk over the next 5 days ({rain_prob:.0f}% probability). Safe window for basal or top-dressing fertilizer application followed by light irrigation.",
                "mr": f"खत देण्यासाठी अनुकूल हवामान: पुढील ५ दिवसांत पावसाची शक्यता कमी ({rain_prob:.0f}%) आहे. पायाभूत किंवा वरखत देऊन हलके पाणी देण्यासाठी हा सुरक्षित कालावधी आहे.",
            },
        }

    return {
        "npk_gap_kg_per_acre": {
            "N": round(n_gap, 1),
            "P": round(p_gap, 1),
            "K": round(k_gap, 1),
        },
        "products": products,
        "total_cost_per_acre_inr": total_cost_acre,
        "total_farm_cost_inr": round(total_cost_acre * acres),
        "land_area_acres": acres,
        "application_schedule": schedule,
        "organic_options": organic_options,
        "smart_weather_alert": weather_alert,
    }
