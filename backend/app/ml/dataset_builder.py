"""
Generates the 3 core data assets for KRISHIVED aligned with ICAR & FAO-56 standards:
1. crop_knowledge.json  — Agronomic, hydrological (FAO-56 Kc), NPK, timeline, XAI, market & risk metadata for 22 crops.
2. crop_recommendation.csv — 2,200 samples (100 per crop × 22 crops), 7 features (N, P, K, temperature, humidity, ph, rainfall) + label.
3. apmc_mandi_prices.csv — Multi-year monthly/biweekly dynamic time-series price data across 16 Maharashtra APMC mandis & 22 crops.
"""

from __future__ import annotations

import json
import math
from datetime import date, timedelta
from pathlib import Path

import numpy as np
import pandas as pd

DATA_DIR = Path(__file__).resolve().parent.parent / "data"

# 22 crops grounded in Indian / Maharashtra agro-climatic realities.
# Note: Soybean, Cotton, Maize, Pigeonpeas (Tur), Groundnut match the PDF's flagship Top-5 specification.
CROP_SPECS = [
    {
        "key": "soybean",
        "name": {"en": "Soybean", "mr": "सोयाबीन"},
        "seasons": ["Kharif"],
        "soil_types": ["Deep Black (Regur)", "Medium Black", "Clay Loam"],
        "optimal": {"N": [25, 55], "P": [35, 65], "K": [25, 50], "temperature": [24, 31], "humidity": [62, 82], "ph": [6.0, 7.5], "rainfall": [450, 650]},
        "duration_days": [90, 105],
        "water_mm": [450, 650],
        "kc_stages": {"initial": 0.40, "development": 0.78, "mid_season": 1.15, "late_season": 0.50},
        "npk_target_kg_acre": {"N": 42, "P": 55, "K": 32},
        "yield_q_acre": [9.0, 12.0],
        "base_price_q": 4850,
        "best_months": {"en": ["December", "January", "February"], "mr": ["डिसेंबर", "जानेवारी", "फेब्रुवारी"]},
        "demand_trend": "High",
        "risk_level": "Low - Moderate",
        "waterlogging_sensitivity": "Moderate-High",
        "pests": {
            "en": "Watch for Stem Fly, Girdle Beetle, and Yellow Mosaic Virus during humid vegetative spells.",
            "mr": "दमट वाढीच्या अवस्थेत खोडमाशी, चक्रीभुंगा आणि पिवळा मोझॅक विषाणूचा प्रादुर्भाव होऊ शकतो."
        },
        "weather_risk": {
            "en": "Dry spells during pod filling or unseasonal October rain at harvest can reduce grain quality.",
            "mr": "शेंगा भरताना पाण्याचा ताण किंवा काढणीवेळी ऑक्टोबरमधील अवकाळी पावसामुळे दाण्यांची प्रत खालावू शकते."
        },
        "color": "#4f8a2b"
    },
    {
        "key": "cotton",
        "name": {"en": "Cotton", "mr": "कापूस"},
        "seasons": ["Kharif"],
        "soil_types": ["Deep Black (Regur)", "Medium Black"],
        "optimal": {"N": [70, 120], "P": [35, 60], "K": [35, 60], "temperature": [25, 34], "humidity": [55, 78], "ph": [6.2, 8.0], "rainfall": [700, 1200]},
        "duration_days": [150, 180],
        "water_mm": [700, 1200],
        "kc_stages": {"initial": 0.35, "development": 0.75, "mid_season": 1.15, "late_season": 0.65},
        "npk_target_kg_acre": {"N": 88, "P": 58, "K": 48},
        "yield_q_acre": [8.5, 11.5],
        "base_price_q": 7150,
        "best_months": {"en": ["January", "February", "March"], "mr": ["जानेवारी", "फेब्रुवारी", "मार्च"]},
        "demand_trend": "High",
        "risk_level": "Moderate - High",
        "waterlogging_sensitivity": "High",
        "pests": {
            "en": "High vulnerability to Pink Bollworm, Whitefly, and Aphids during boll formation.",
            "mr": "बोंडे लागण्याच्या अवस्थेत गुलाबी बोंडअळी, पांढरी माशी आणि मावा यांचा धोका अधिक असतो."
        },
        "weather_risk": {
            "en": "Heavy late-season rain damages open bolls; prolonged waterlogging causes square shedding.",
            "mr": "उशिरा होणाऱ्या जोरदार पावसामुळे फुटलेली बोंडे खराब होतात आणि पाणी साचल्यास पातेगळ होते."
        },
        "color": "#2f6f4e"
    },
    {
        "key": "maize",
        "name": {"en": "Maize", "mr": "मका"},
        "seasons": ["Kharif", "Rabi", "Summer"],
        "soil_types": ["Medium Black", "Red Loamy", "Alluvial", "Sandy Loam"],
        "optimal": {"N": [60, 100], "P": [35, 60], "K": [25, 50], "temperature": [21, 31], "humidity": [55, 78], "ph": [5.8, 7.5], "rainfall": [500, 800]},
        "duration_days": [90, 110],
        "water_mm": [500, 800],
        "kc_stages": {"initial": 0.35, "development": 0.80, "mid_season": 1.20, "late_season": 0.60},
        "npk_target_kg_acre": {"N": 74, "P": 52, "K": 36},
        "yield_q_acre": [18.0, 23.0],
        "base_price_q": 2250,
        "best_months": {"en": ["November", "December", "April"], "mr": ["नोव्हेंबर", "डिसेंबर", "एप्रिल"]},
        "demand_trend": "Steady",
        "risk_level": "Low",
        "waterlogging_sensitivity": "High",
        "pests": {
            "en": "Monitor for Fall Armyworm in whorl stage and Stem Borer during early vegetative growth.",
            "mr": "वाढीच्या सुरुवातीला लष्करी अळी (Fall Armyworm) आणि खोडकिडीपासून पिकाचे संरक्षण करावे."
        },
        "weather_risk": {
            "en": "Sensitive to waterlogging at seedling stage and heat stress (>37°C) during silking/pollination.",
            "mr": "रोपावस्थेत पाणी साचणे आणि तुरा/कणीस येताना ३७°C पेक्षा जास्त उष्णतेचा ताण नुकसानकारक ठरतो."
        },
        "color": "#d99b1e"
    },
    {
        "key": "pigeonpeas",
        "name": {"en": "Tur (Pigeon Pea)", "mr": "तूर (Tur)"},
        "seasons": ["Kharif"],
        "soil_types": ["Deep Black (Regur)", "Medium Black", "Red Loamy"],
        "optimal": {"N": [15, 42], "P": [30, 55], "K": [20, 45], "temperature": [24, 33], "humidity": [52, 76], "ph": [6.0, 7.8], "rainfall": [350, 500]},
        "duration_days": [160, 180],
        "water_mm": [350, 500],
        "kc_stages": {"initial": 0.35, "development": 0.72, "mid_season": 1.05, "late_season": 0.50},
        "npk_target_kg_acre": {"N": 30, "P": 46, "K": 26},
        "yield_q_acre": [5.5, 7.5],
        "base_price_q": 9600,
        "best_months": {"en": ["February", "March", "April"], "mr": ["फेब्रुवारी", "मार्च", "एप्रिल"]},
        "demand_trend": "High",
        "risk_level": "Low",
        "waterlogging_sensitivity": "High",
        "pests": {
            "en": "Pod Borer (Helicoverpa) and Pod Fly during flowering-to-podding; Wilt in poorly drained fields.",
            "mr": "फुलोरा व शेंगा अवस्थेत घाटे अळी व शेंगमाशी, तसेच निचरा न होणाऱ्या जमिनीत मर रोगाचा धोका असतो."
        },
        "weather_risk": {
            "en": "Cloudy damp weather during flowering increases flower drop; frost harms late-maturing varieties.",
            "mr": "फुलोरा अवस्थेत ढगाळ व दमट हवामानामुळे फूलगळ वाढू शकते."
        },
        "color": "#9b5d22"
    },
    {
        "key": "groundnut",
        "name": {"en": "Groundnut", "mr": "भुईमूग"},
        "seasons": ["Kharif", "Summer"],
        "soil_types": ["Red Loamy", "Sandy Loam", "Medium Black"],
        "optimal": {"N": [18, 45], "P": [35, 60], "K": [28, 55], "temperature": [24, 32], "humidity": [55, 78], "ph": [6.0, 7.4], "rainfall": [500, 700]},
        "duration_days": [100, 120],
        "water_mm": [500, 700],
        "kc_stages": {"initial": 0.40, "development": 0.75, "mid_season": 1.05, "late_season": 0.60},
        "npk_target_kg_acre": {"N": 36, "P": 54, "K": 40},
        "yield_q_acre": [7.5, 10.0],
        "base_price_q": 6250,
        "best_months": {"en": ["November", "December", "May"], "mr": ["नोव्हेंबर", "डिसेंबर", "मे"]},
        "demand_trend": "Moderate-High",
        "risk_level": "Moderate",
        "waterlogging_sensitivity": "High",
        "pests": {
            "en": "Susceptible to Tikka Leaf Spot, Rust, White Grub, and Aphids.",
            "mr": "टिक्का पर्णरोग, तांबेरा, हुमणी अळी आणि मावा या कीड-रोगांचा प्रादुर्भाव होऊ शकतो."
        },
        "weather_risk": {
            "en": "Excess rain during pegging or harvest causes pod sprouting and aflatoxin risk.",
            "mr": "आऱ्या सुटताना किंवा काढणीवेळी जास्त पाऊस झाल्यास शेंगांना कोंब येणे व बुरशीचा धोका वाढतो."
        },
        "color": "#c78538"
    },
    {
        "key": "rice",
        "name": {"en": "Rice (Paddy)", "mr": "भात (तांदूळ)"},
        "seasons": ["Kharif"],
        "soil_types": ["Clay Loam", "Alluvial", "Deep Black (Regur)"],
        "optimal": {"N": [75, 115], "P": [35, 60], "K": [35, 55], "temperature": [22, 31], "humidity": [78, 92], "ph": [5.5, 7.0], "rainfall": [1100, 1600]},
        "duration_days": [115, 140],
        "water_mm": [1050, 1450],
        "kc_stages": {"initial": 1.05, "development": 1.15, "mid_season": 1.20, "late_season": 0.90},
        "npk_target_kg_acre": {"N": 90, "P": 50, "K": 45},
        "yield_q_acre": [16.0, 21.0],
        "base_price_q": 2450,
        "best_months": {"en": ["December", "January", "February"], "mr": ["डिसेंबर", "जानेवारी", "फेब्रुवारी"]},
        "demand_trend": "Steady",
        "risk_level": "Moderate",
        "waterlogging_sensitivity": "Low",
        "pests": {
            "en": "Watch for Brown Planthopper, Blast disease, and Yellow Stem Borer in standing water.",
            "mr": "तुडतुडे, करपा रोग आणि खोडकिडीसाठी नियमित निरीक्षण आवश्यक."
        },
        "weather_risk": {
            "en": "Prolonged dry spells during panicle initiation severely reduce grain filling.",
            "mr": "लोंब्या बाहेर पडताना पाण्याचा ताण पडल्यास दाणे भरण्याचे प्रमाण घटते."
        },
        "color": "#6aa84f"
    },
    {
        "key": "chickpea",
        "name": {"en": "Chickpea (Gram / Harbhara)", "mr": "हरभरा (चना)"},
        "seasons": ["Rabi"],
        "soil_types": ["Deep Black (Regur)", "Medium Black", "Clay Loam"],
        "optimal": {"N": [15, 40], "P": [45, 75], "K": [25, 50], "temperature": [16, 24], "humidity": [35, 58], "ph": [6.2, 8.0], "rainfall": [250, 420]},
        "duration_days": [100, 115],
        "water_mm": [280, 420],
        "kc_stages": {"initial": 0.40, "development": 0.75, "mid_season": 1.00, "late_season": 0.35},
        "npk_target_kg_acre": {"N": 28, "P": 50, "K": 30},
        "yield_q_acre": [6.5, 9.0],
        "base_price_q": 5650,
        "best_months": {"en": ["March", "April", "May"], "mr": ["मार्च", "एप्रिल", "मे"]},
        "demand_trend": "High",
        "risk_level": "Low",
        "waterlogging_sensitivity": "High",
        "pests": {
            "en": "Gram Pod Borer (Helicoverpa) and Fusarium Wilt are primary risks.",
            "mr": "घाटे अळी आणि मर रोग (Wilt) हे मुख्य धोके आहेत."
        },
        "weather_risk": {
            "en": "Excessive winter rain or sudden February heat accelerates wilt and reduces pod weight.",
            "mr": "हिवाळ्यात जास्त पाऊस किंवा फेब्रुवारीतील अचानक उष्णतेमुळे शेंगांचे वजन कमी होते."
        },
        "color": "#a87e3b"
    },
    {
        "key": "mungbean",
        "name": {"en": "Mung Bean (Green Gram)", "mr": "मूग"},
        "seasons": ["Kharif", "Summer"],
        "soil_types": ["Medium Black", "Red Loamy", "Sandy Loam"],
        "optimal": {"N": [15, 38], "P": [35, 58], "K": [18, 35], "temperature": [25, 33], "humidity": [62, 82], "ph": [6.2, 7.5], "rainfall": [350, 520]},
        "duration_days": [65, 75],
        "water_mm": [300, 450],
        "kc_stages": {"initial": 0.40, "development": 0.75, "mid_season": 1.05, "late_season": 0.45},
        "npk_target_kg_acre": {"N": 25, "P": 44, "K": 24},
        "yield_q_acre": [4.0, 5.8],
        "base_price_q": 8450,
        "best_months": {"en": ["October", "November", "June"], "mr": ["ऑक्टोबर", "नोव्हेंबर", "जून"]},
        "demand_trend": "High",
        "risk_level": "Low - Moderate",
        "waterlogging_sensitivity": "High",
        "pests": {
            "en": "Yellow Mosaic Virus (transmitted by Whitefly) and Thrips during flowering.",
            "mr": "पांढरी माशीद्वारे पसरणारा पिवळा मोझॅक आणि फुलकिड्यांचा प्रादुर्भाव."
        },
        "weather_risk": {
            "en": "Heavy September rains during pod maturity cause pre-harvest sprouting.",
            "mr": "शेंगा पक्व होताना सप्टेंबरमध्ये पाऊस झाल्यास दाणे काळे पडतात किंवा कोंब फुटतात."
        },
        "color": "#5d9c31"
    },
    {
        "key": "blackgram",
        "name": {"en": "Black Gram (Urad)", "mr": "उडीद"},
        "seasons": ["Kharif", "Summer"],
        "soil_types": ["Medium Black", "Deep Black (Regur)", "Clay Loam"],
        "optimal": {"N": [18, 45], "P": [40, 68], "K": [20, 40], "temperature": [25, 34], "humidity": [60, 78], "ph": [6.2, 7.6], "rainfall": [400, 600]},
        "duration_days": [70, 85],
        "water_mm": [320, 480],
        "kc_stages": {"initial": 0.40, "development": 0.75, "mid_season": 1.05, "late_season": 0.45},
        "npk_target_kg_acre": {"N": 26, "P": 45, "K": 25},
        "yield_q_acre": [4.2, 6.0],
        "base_price_q": 7900,
        "best_months": {"en": ["October", "November", "December"], "mr": ["ऑक्टोबर", "नोव्हेंबर", "डिसेंबर"]},
        "demand_trend": "High",
        "risk_level": "Low - Moderate",
        "waterlogging_sensitivity": "High",
        "pests": {
            "en": "Powdery Mildew, Leaf Crinkle, and Pod Borers.",
            "mr": "भुरी रोग, पान गुंडाळी आणि शेंगा पोखरणारी अळी."
        },
        "weather_risk": {
            "en": "Rain during harvest window reduces luster and fetches lower mandi grade.",
            "mr": "काढणीच्या काळात पाऊस आल्यास उडदाची चमक कमी होऊन दर घटतो."
        },
        "color": "#3d4a35"
    },
    {
        "key": "lentil",
        "name": {"en": "Lentil (Masoor)", "mr": "मसूर"},
        "seasons": ["Rabi"],
        "soil_types": ["Alluvial", "Medium Black", "Clay Loam"],
        "optimal": {"N": [12, 35], "P": [45, 72], "K": [18, 35], "temperature": [15, 23], "humidity": [45, 68], "ph": [6.0, 7.6], "rainfall": [250, 420]},
        "duration_days": [105, 125],
        "water_mm": [260, 380],
        "kc_stages": {"initial": 0.40, "development": 0.75, "mid_season": 1.05, "late_season": 0.35},
        "npk_target_kg_acre": {"N": 24, "P": 46, "K": 24},
        "yield_q_acre": [4.8, 6.5],
        "base_price_q": 6400,
        "best_months": {"en": ["March", "April", "May"], "mr": ["मार्च", "एप्रिल", "मे"]},
        "demand_trend": "Steady",
        "risk_level": "Low",
        "waterlogging_sensitivity": "High",
        "pests": {
            "en": "Aphids and Rust under prolonged foggy conditions.",
            "mr": "सतत धुके राहिल्यास मावा आणि तांबेरा रोगाचा प्रादुर्भाव."
        },
        "weather_risk": {
            "en": "Sudden rise in late-winter temperature shortens grain-filling period.",
            "mr": "हिवाळ्याच्या अखेरीस तापमान अचानक वाढल्यास दाणे भरण्याचा काळ कमी होतो."
        },
        "color": "#b85c38"
    },
    {
        "key": "wheat",
        "name": {"en": "Wheat", "mr": "गहू"},
        "seasons": ["Rabi"],
        "soil_types": ["Alluvial", "Deep Black (Regur)", "Medium Black", "Clay Loam"],
        "optimal": {"N": [75, 115], "P": [40, 65], "K": [30, 50], "temperature": [14, 23], "humidity": [45, 68], "ph": [6.2, 7.8], "rainfall": [320, 520]},
        "duration_days": [110, 125],
        "water_mm": [400, 550],
        "kc_stages": {"initial": 0.40, "development": 0.80, "mid_season": 1.15, "late_season": 0.40},
        "npk_target_kg_acre": {"N": 85, "P": 50, "K": 36},
        "yield_q_acre": [14.0, 18.0],
        "base_price_q": 2650,
        "best_months": {"en": ["April", "May", "June"], "mr": ["एप्रिल", "मे", "जून"]},
        "demand_trend": "Steady",
        "risk_level": "Low",
        "waterlogging_sensitivity": "Moderate",
        "pests": {
            "en": "Black/Brown Rust and Aphids during milky grain stage.",
            "mr": "तांबेरा रोग आणि मावा कीड दाणे दुधाळ अवस्थेत असताना नुकसान करतात."
        },
        "weather_risk": {
            "en": "Terminal heat stress (>30°C in February/March) shrivels grain size.",
            "mr": "फेब्रुवारी-मार्चमध्ये ३०°C पेक्षा जास्त उष्णतेमुळे दाणे बारीक राहतात."
        },
        "color": "#c9a227"
    },
    {
        "key": "sugarcane",
        "name": {"en": "Sugarcane", "mr": "ऊस"},
        "seasons": ["Whole Year", "Kharif", "Rabi"],
        "soil_types": ["Deep Black (Regur)", "Medium Black", "Alluvial"],
        "optimal": {"N": [110, 155], "P": [55, 85], "K": [65, 100], "temperature": [23, 33], "humidity": [65, 85], "ph": [6.3, 7.8], "rainfall": [1000, 1600]},
        "duration_days": [330, 390],
        "water_mm": [1500, 2200],
        "kc_stages": {"initial": 0.40, "development": 0.85, "mid_season": 1.25, "late_season": 0.75},
        "npk_target_kg_acre": {"N": 140, "P": 75, "K": 80},
        "yield_q_acre": [380.0, 480.0],
        "base_price_q": 325,
        "best_months": {"en": ["December", "January", "February"], "mr": ["डिसेंबर", "जानेवारी", "फेब्रुवारी"]},
        "demand_trend": "Steady",
        "risk_level": "Moderate",
        "waterlogging_sensitivity": "Moderate",
        "pests": {
            "en": "Early Shoot Borer, Woolly Aphid, and Red Rot.",
            "mr": "खोडकीड, लोकरी मावा आणि लाल कुजव्या रोग."
        },
        "weather_risk": {
            "en": "High summer moisture deficit reduces cane girth and sugar recovery.",
            "mr": "उन्हाळ्यात पाण्याची कमतरता भासल्यास उसाची जाडी आणि साखर उतारा घटतो."
        },
        "color": "#38761d"
    },
    {
        "key": "pomegranate",
        "name": {"en": "Pomegranate", "mr": "डाळिंब"},
        "seasons": ["Whole Year", "Kharif", "Rabi"],
        "soil_types": ["Medium Black", "Red Loamy", "Sandy Loam"],
        "optimal": {"N": [15, 40], "P": [15, 35], "K": [35, 55], "temperature": [20, 30], "humidity": [45, 70], "ph": [6.0, 7.8], "rainfall": [350, 600]},
        "duration_days": [165, 195],
        "water_mm": [550, 800],
        "kc_stages": {"initial": 0.50, "development": 0.75, "mid_season": 0.95, "late_season": 0.65},
        "npk_target_kg_acre": {"N": 45, "P": 35, "K": 55},
        "yield_q_acre": [38.0, 52.0],
        "base_price_q": 8200,
        "best_months": {"en": ["January", "February", "September"], "mr": ["जानेवारी", "फेब्रुवारी", "सप्टेंबर"]},
        "demand_trend": "High",
        "risk_level": "Moderate - High",
        "waterlogging_sensitivity": "High",
        "pests": {
            "en": "Bacterial Blight (Telya) and Fruit Borer in humid weather.",
            "mr": "दमट हवामानात तेल्या रोग (Bacterial Blight) आणि फळ पोखरणारी अळी."
        },
        "weather_risk": {
            "en": "Fruit cracking due to sudden irregular irrigation or unseasonal rain.",
            "mr": "अवेळी पाऊस किंवा अनियमित पाण्यामुळे फळे तडकण्याची समस्या उद्भवते."
        },
        "color": "#a61c3c"
    },
    {
        "key": "banana",
        "name": {"en": "Banana", "mr": "केळी"},
        "seasons": ["Whole Year", "Kharif"],
        "soil_types": ["Alluvial", "Deep Black (Regur)", "Clay Loam"],
        "optimal": {"N": [90, 130], "P": [65, 95], "K": [45, 68], "temperature": [25, 32], "humidity": [72, 88], "ph": [6.0, 7.5], "rainfall": [900, 1400]},
        "duration_days": [300, 360],
        "water_mm": [1200, 1800],
        "kc_stages": {"initial": 0.50, "development": 0.85, "mid_season": 1.15, "late_season": 1.00},
        "npk_target_kg_acre": {"N": 120, "P": 60, "K": 110},
        "yield_q_acre": [180.0, 240.0],
        "base_price_q": 1650,
        "best_months": {"en": ["March", "April", "October"], "mr": ["मार्च", "एप्रिल", "ऑक्टोबर"]},
        "demand_trend": "Moderate-High",
        "risk_level": "Moderate",
        "waterlogging_sensitivity": "High",
        "pests": {
            "en": "Sigatoka Leaf Spot, Panama Wilt, and Bunchy Top Virus.",
            "mr": "सिगाटोका करपा, पनामा मर आणि बंची टॉप विषाणू."
        },
        "weather_risk": {
            "en": "High wind gusts lodge tall plants during bunch bearing; winter cold (<12°C) slows growth.",
            "mr": "वादळी वाऱ्यामुळे घड आलेली झाडे कोलमडतात; १२°C पेक्षा कमी थंडी वाढ थांबवते."
        },
        "color": "#d4b824"
    },
    {
        "key": "mango",
        "name": {"en": "Mango", "mr": "आंबा"},
        "seasons": ["Whole Year", "Summer"],
        "soil_types": ["Lateritic", "Red Loamy", "Alluvial"],
        "optimal": {"N": [15, 38], "P": [18, 38], "K": [25, 42], "temperature": [25, 35], "humidity": [45, 65], "ph": [5.5, 7.2], "rainfall": [700, 1100]},
        "duration_days": [150, 180],
        "water_mm": [650, 950],
        "kc_stages": {"initial": 0.60, "development": 0.80, "mid_season": 0.90, "late_season": 0.70},
        "npk_target_kg_acre": {"N": 45, "P": 35, "K": 50},
        "yield_q_acre": [28.0, 40.0],
        "base_price_q": 6800,
        "best_months": {"en": ["April", "May", "June"], "mr": ["एप्रिल", "मे", "जून"]},
        "demand_trend": "High",
        "risk_level": "Moderate",
        "waterlogging_sensitivity": "High",
        "pests": {
            "en": "Mango Hoppers, Powdery Mildew, and Fruit Fly.",
            "mr": "तुडतुडे, भुरी रोग आणि फळमाशी."
        },
        "weather_risk": {
            "en": "Unseasonal rain or hail during flowering washes away pollen and lowers fruit set.",
            "mr": "मोहोर अवस्थेत अवकाळी पाऊस किंवा गारपीट झाल्यास फळधारणा मोठ्या प्रमाणात घटते."
        },
        "color": "#e69138"
    },
    {
        "key": "grapes",
        "name": {"en": "Grapes", "mr": "द्राक्षे"},
        "seasons": ["Whole Year", "Rabi"],
        "soil_types": ["Medium Black", "Red Loamy", "Sandy Loam"],
        "optimal": {"N": [18, 42], "P": [105, 145], "K": [175, 220], "temperature": [18, 30], "humidity": [55, 80], "ph": [6.2, 7.5], "rainfall": [450, 750]},
        "duration_days": [135, 165],
        "water_mm": [600, 900],
        "kc_stages": {"initial": 0.35, "development": 0.70, "mid_season": 0.85, "late_season": 0.50},
        "npk_target_kg_acre": {"N": 65, "P": 75, "K": 110},
        "yield_q_acre": [65.0, 90.0],
        "base_price_q": 4600,
        "best_months": {"en": ["February", "March", "April"], "mr": ["फेब्रुवारी", "मार्च", "एप्रिल"]},
        "demand_trend": "High",
        "risk_level": "Moderate - High",
        "waterlogging_sensitivity": "High",
        "pests": {
            "en": "Downy Mildew, Powdery Mildew, and Thrips during berry set.",
            "mr": "मणी धरताना डाऊनी मिल्ड्यू (केवडा), भुरी आणि फुलकिड्यांचा धोका."
        },
        "weather_risk": {
            "en": "Untimely November–January showers cause berry cracking and fungal outbreaks.",
            "mr": "नोव्हेंबर–जानेवारीतील अवकाळी पावसामुळे मणी तडकणे व बुरशीजन्य रोगांचा प्रादुर्भाव होतो."
        },
        "color": "#6a329f"
    },
    {
        "key": "watermelon",
        "name": {"en": "Watermelon", "mr": "कलिंगड"},
        "seasons": ["Summer", "Rabi"],
        "soil_types": ["Sandy Loam", "Red Loamy", "Alluvial"],
        "optimal": {"N": [80, 118], "P": [10, 28], "K": [42, 60], "temperature": [24, 32], "humidity": [65, 88], "ph": [6.0, 7.0], "rainfall": [300, 480]},
        "duration_days": [75, 90],
        "water_mm": [380, 520],
        "kc_stages": {"initial": 0.40, "development": 0.75, "mid_season": 1.00, "late_season": 0.75},
        "npk_target_kg_acre": {"N": 60, "P": 40, "K": 45},
        "yield_q_acre": [95.0, 130.0],
        "base_price_q": 1250,
        "best_months": {"en": ["March", "April", "May"], "mr": ["मार्च", "एप्रिल", "मे"]},
        "demand_trend": "High",
        "risk_level": "Moderate",
        "waterlogging_sensitivity": "High",
        "pests": {
            "en": "Fruit Fly, Red Pumpkin Beetle, and Mosaic Virus.",
            "mr": "फळमाशी, तांबडे भुंगेरे आणि मोझॅक विषाणू."
        },
        "weather_risk": {
            "en": "Sudden hail or rain near ripening reduces TSS sweetness and market price.",
            "mr": "फळे पक्व होताना पाऊस झाल्यास गोडी (TSS) कमी होते आणि भाव घसरतो."
        },
        "color": "#cc0000"
    },
    {
        "key": "muskmelon",
        "name": {"en": "Muskmelon", "mr": "खरबूज"},
        "seasons": ["Summer"],
        "soil_types": ["Sandy Loam", "Alluvial", "Red Loamy"],
        "optimal": {"N": [80, 118], "P": [10, 28], "K": [42, 60], "temperature": [26, 35], "humidity": [55, 78], "ph": [6.0, 7.0], "rainfall": [250, 400]},
        "duration_days": [70, 85],
        "water_mm": [350, 480],
        "kc_stages": {"initial": 0.45, "development": 0.75, "mid_season": 0.95, "late_season": 0.70},
        "npk_target_kg_acre": {"N": 55, "P": 38, "K": 42},
        "yield_q_acre": [65.0, 88.0],
        "base_price_q": 1850,
        "best_months": {"en": ["March", "April", "May"], "mr": ["मार्च", "एप्रिल", "मे"]},
        "demand_trend": "Moderate-High",
        "risk_level": "Moderate",
        "waterlogging_sensitivity": "High",
        "pests": {
            "en": "Downy Mildew, Fruit Fly, and Aphids.",
            "mr": "केवडा रोग, फळमाशी आणि मावा."
        },
        "weather_risk": {
            "en": "Excess humidity at maturity causes rind splitting and shortens shelf life.",
            "mr": "पक्वतेवेळी जास्त आर्द्रतेमुळे फळांना तडे जातात आणि टिकवणक्षमता घटते."
        },
        "color": "#e09f3e"
    },
    {
        "key": "orange",
        "name": {"en": "Nagpur Orange (Mandarin)", "mr": "संत्रा (नागपूर संत्रा)"},
        "seasons": ["Whole Year"],
        "soil_types": ["Medium Black", "Deep Black (Regur)", "Red Loamy"],
        "optimal": {"N": [12, 36], "P": [10, 28], "K": [10, 25], "temperature": [18, 30], "humidity": [65, 88], "ph": [6.2, 7.6], "rainfall": [650, 1050]},
        "duration_days": [240, 270],
        "water_mm": [850, 1150],
        "kc_stages": {"initial": 0.65, "development": 0.70, "mid_season": 0.75, "late_season": 0.70},
        "npk_target_kg_acre": {"N": 75, "P": 40, "K": 45},
        "yield_q_acre": [45.0, 62.0],
        "base_price_q": 3950,
        "best_months": {"en": ["November", "December", "March"], "mr": ["नोव्हेंबर", "डिसेंबर", "मार्च"]},
        "demand_trend": "High",
        "risk_level": "Moderate",
        "waterlogging_sensitivity": "High",
        "pests": {
            "en": "Citrus Psylla, Fruit Sucking Moth, and Phytophthora Gummosis.",
            "mr": "सायला कीड, फळ रस शोषणारा पतंग आणि डिंक्या रोग (Gummosis)."
        },
        "weather_risk": {
            "en": "Stagnant water around trunk causes root rot; extreme dry heat causes June fruit drop.",
            "mr": "खोडाभोवती पाणी साचल्यास मूळकुज आणि कडक उन्हामुळे फळगळ होते."
        },
        "color": "#f17c15"
    },
    {
        "key": "papaya",
        "name": {"en": "Papaya", "mr": "पपई"},
        "seasons": ["Whole Year", "Kharif"],
        "soil_types": ["Alluvial", "Medium Black", "Sandy Loam"],
        "optimal": {"N": [35, 65], "P": [45, 70], "K": [42, 60], "temperature": [24, 34], "humidity": [72, 92], "ph": [6.0, 7.2], "rainfall": [800, 1300]},
        "duration_days": [270, 320],
        "water_mm": [1000, 1450],
        "kc_stages": {"initial": 0.60, "development": 0.85, "mid_season": 1.05, "late_season": 0.90},
        "npk_target_kg_acre": {"N": 85, "P": 65, "K": 85},
        "yield_q_acre": [160.0, 220.0],
        "base_price_q": 1450,
        "best_months": {"en": ["January", "February", "October"], "mr": ["जानेवारी", "फेब्रुवारी", "ऑक्टोबर"]},
        "demand_trend": "Moderate-High",
        "risk_level": "Moderate",
        "waterlogging_sensitivity": "High",
        "pests": {
            "en": "Papaya Ringspot Virus (PRSV), Mealybug, and Collar Rot.",
            "mr": "पपई रिंगस्पॉट विषाणू, पिठ्या ढेकूण आणि खोडकुज."
        },
        "weather_risk": {
            "en": "Even 48 hours of waterlogging can permanently kill papaya roots.",
            "mr": "४८ तासांपेक्षा जास्त काळ पाणी साचल्यास पपईची मुळे कुजून झाड मरते."
        },
        "color": "#e6a82e"
    },
    {
        "key": "coconut",
        "name": {"en": "Coconut", "mr": "नारळ"},
        "seasons": ["Whole Year"],
        "soil_types": ["Lateritic", "Sandy Loam", "Alluvial"],
        "optimal": {"N": [15, 40], "P": [10, 32], "K": [25, 42], "temperature": [24, 31], "humidity": [78, 95], "ph": [5.5, 7.0], "rainfall": [1200, 2000]},
        "duration_days": [330, 365],
        "water_mm": [1200, 1750],
        "kc_stages": {"initial": 0.80, "development": 0.90, "mid_season": 1.00, "late_season": 0.95},
        "npk_target_kg_acre": {"N": 45, "P": 32, "K": 80},
        "yield_q_acre": [45.0, 65.0],
        "base_price_q": 3400,
        "best_months": {"en": ["March", "April", "September"], "mr": ["मार्च", "एप्रिल", "सप्टेंबर"]},
        "demand_trend": "Steady",
        "risk_level": "Low",
        "waterlogging_sensitivity": "Moderate",
        "pests": {
            "en": "Rhinoceros Beetle, Red Palm Weevil, and Eriophyid Mite.",
            "mr": "गेंडा भुंगा, सोंड्या भुंगा आणि इरिओफायड कोळी."
        },
        "weather_risk": {
            "en": "Coastal cyclonic winds and prolonged summer drought reduce nut size.",
            "mr": "किनारपट्टीवरील वादळे आणि दीर्घ उन्हाळी ताणामुळे नारळाचा आकार लहान राहतो."
        },
        "color": "#5b7d2b"
    },
    {
        "key": "coffee",
        "name": {"en": "Coffee (Shade-Grown)", "mr": "कॉफी"},
        "seasons": ["Whole Year"],
        "soil_types": ["Lateritic", "Red Loamy"],
        "optimal": {"N": [80, 120], "P": [18, 40], "K": [25, 40], "temperature": [19, 27], "humidity": [65, 85], "ph": [5.5, 6.6], "rainfall": [1200, 1800]},
        "duration_days": [240, 280],
        "water_mm": [1000, 1400],
        "kc_stages": {"initial": 0.85, "development": 0.95, "mid_season": 1.05, "late_season": 0.90},
        "npk_target_kg_acre": {"N": 70, "P": 40, "K": 65},
        "yield_q_acre": [5.5, 8.0],
        "base_price_q": 14500,
        "best_months": {"en": ["January", "February", "March"], "mr": ["जानेवारी", "फेब्रुवारी", "मार्च"]},
        "demand_trend": "High",
        "risk_level": "Moderate",
        "waterlogging_sensitivity": "High",
        "pests": {
            "en": "Coffee Berry Borer, White Stem Borer, and Leaf Rust.",
            "mr": "बेरी पोखरणारा भुंगा, पांढरी खोडकीड आणि पानावरील तांबेरा."
        },
        "weather_risk": {
            "en": "Needs timely blossom showers in March–April; high heat without shade stresses berries.",
            "mr": "मार्च–एप्रिलमध्ये योग्य वळवाचा पाऊस न झाल्यास आणि सावली नसल्यास फळधारणा घटते."
        },
        "color": "#5c3a21"
    }
]


def build_timeline(crop: dict) -> list[dict]:
    d_min, d_max = crop["duration_days"]
    mid = (d_min + d_max) // 2
    s1 = max(1, round(mid * 0.08))
    s2 = max(s1 + 2, round(mid * 0.16))
    s3 = max(s2 + 5, round(mid * 0.45))
    s4 = max(s3 + 8, round(mid * 0.72))
    return [
        {
            "stage_id": "land_preparation",
            "name": {"en": "Land Preparation", "mr": "जमीन मशागत"},
            "day_range": f"Day -10 to 0",
            "day_range_mr": "दिवस -१० ते ०",
            "tip": {
                "en": "Deep ploughing, harrowing, ridge/furrow layout, and FYM basal mixing.",
                "mr": "खोल नांगरट, कुळवण, सरी-वरंबा तयार करणे व शेणखत मिसळणे."
            }
        },
        {
            "stage_id": "sowing",
            "name": {"en": "Sowing", "mr": "पेरणी"},
            "day_range": f"Day 1 to {min(4, s1)}",
            "day_range_mr": f"दिवस १ ते {min(4, s1)}",
            "tip": {
                "en": "Treat certified seeds with Rhizobium/bio-fungicide and sow at recommended spacing.",
                "mr": "प्रमाणित बियाण्यावर बीजप्रक्रिया करून शिफारस केलेल्या अंतरावर पेरणी करा."
            }
        },
        {
            "stage_id": "germination",
            "name": {"en": "Germination", "mr": "उगवण"},
            "day_range": f"Day {min(5, s1+1)} to {s2}",
            "day_range_mr": f"दिवस {min(5, s1+1)} ते {s2}",
            "tip": {
                "en": "Maintain uniform topsoil moisture without crusting or waterlogging.",
                "mr": "जमिनीत योग्य ओलावा ठेवा, पण पाणी साचू देऊ नका."
            }
        },
        {
            "stage_id": "vegetative",
            "name": {"en": "Vegetative Growth", "mr": "शाकीय वाढ"},
            "day_range": f"Day {s2+1} to {s3}",
            "day_range_mr": f"दिवस {s2+1} ते {s3}",
            "tip": {
                "en": "Inter-cultivation weeding and first top-dressing of nitrogenous fertilizer.",
                "mr": "कोळपणी, तण नियंत्रण आणि नत्र खताचा पहिला हप्ता द्या."
            }
        },
        {
            "stage_id": "flowering",
            "name": {"en": "Flowering", "mr": "फुलोरा व दाणे भरणे"},
            "day_range": f"Day {s3+1} to {s4}",
            "day_range_mr": f"दिवस {s3+1} ते {s4}",
            "tip": {
                "en": "Critical moisture & potassium stage; monitor pests before pod/boll/grain filling.",
                "mr": "पाणी व पालाशसाठी संवेदनशील अवस्था; कीड नियंत्रणावर लक्ष ठेवा."
            }
        },
        {
            "stage_id": "harvest",
            "name": {"en": "Harvest", "mr": "काढणी"},
            "day_range": f"Day {d_min} to {d_max}",
            "day_range_mr": f"दिवस {d_min} ते {d_max}",
            "tip": {
                "en": "Harvest at physiological maturity, dry to safe moisture, and grade before mandi sale.",
                "mr": "योग्य पक्वतेवर काढणी करा, सुरक्षित ओलाव्यापर्यंत वाळवा आणि प्रतवारी करून विक्री करा."
            }
        },
    ]


def build_crop_knowledge() -> dict:
    kb = {}
    for c in CROP_SPECS:
        kb[c["key"]] = {
            **c,
            "timeline": build_timeline(c),
        }
    return kb


def generate_crop_recommendation_dataset(seed: int = 42) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    rows = []
    samples_per_crop = 100  # 22 crops * 100 = 2,200 samples
    features = ["N", "P", "K", "temperature", "humidity", "ph", "rainfall"]
    for c in CROP_SPECS:
        opt = c["optimal"]
        for _ in range(samples_per_crop):
            row = {}
            for feat in features:
                lo, hi = opt[feat]
                mean = (lo + hi) / 2.0
                std = (hi - lo) / 3.4
                val = rng.normal(mean, std)
                val = float(np.clip(val, lo * 0.92, hi * 1.08))
                if feat in ("N", "P", "K"):
                    row[feat] = round(max(0.0, val), 1)
                elif feat == "ph":
                    row[feat] = round(float(np.clip(val, 4.2, 9.0)), 2)
                else:
                    row[feat] = round(max(5.0, val), 2)
            row["label"] = c["key"]
            rows.append(row)
    df = pd.DataFrame(rows)
    df = df.sample(frac=1.0, random_state=seed).reset_index(drop=True)
    return df


def generate_apmc_mandi_prices(mandis: list[dict], seed: int = 42) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    # 36 months of monthly/biweekly history up to Dec 2026
    dates = []
    start = date(2024, 1, 1)
    for m_offset in range(36):
        yr = start.year + (start.month - 1 + m_offset) // 12
        mo = (start.month - 1 + m_offset) % 12 + 1
        dates.append(date(yr, mo, 15))

    rows = []
    month_name_map = {
        1: "January", 2: "February", 3: "March", 4: "April",
        5: "May", 6: "June", 7: "July", 8: "August",
        9: "September", 10: "October", 11: "November", 12: "December",
    }

    for c in CROP_SPECS:
        base = c["base_price_q"]
        best_en = set(c["best_months"]["en"])
        for mandi in mandis:
            # Slight deterministic regional basis (-4% to +5%)
            mandi_factor = 1.0 + (hash(mandi["id"] + c["key"]) % 9 - 4) * 0.01
            for idx, d in enumerate(dates):
                m_name = month_name_map[d.month]
                # Seasonal peak in best selling months, dip during immediate harvest glut
                seasonal = 1.08 if m_name in best_en else (0.94 if d.month in (10, 11) and "Kharif" in c["seasons"] else 1.0)
                # Gentle multi-year inflation trend (~3.5%/yr) + cyclic wave + mild noise
                trend = 1.0 + 0.0028 * idx
                wave = 1.0 + 0.03 * math.sin(idx * math.pi / 6.0)
                noise = float(rng.normal(1.0, 0.022))
                modal = round(base * mandi_factor * seasonal * trend * wave * noise)
                min_p = round(modal * 0.92)
                max_p = round(modal * 1.07)
                arrivals_q = int(max(120, round(rng.normal(1800, 450) * (1.3 if seasonal < 1.0 else 0.85))))
                rows.append({
                    "date": d.isoformat(),
                    "mandi_id": mandi["id"],
                    "district": mandi["district"],
                    "crop": c["key"],
                    "min_price": min_p,
                    "modal_price": modal,
                    "max_price": max_p,
                    "arrivals_quintals": arrivals_q,
                })
    return pd.DataFrame(rows)


def main():
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    with open(DATA_DIR / "mandis.json", "r", encoding="utf-8") as f:
        mandis = json.load(f)

    kb = build_crop_knowledge()
    with open(DATA_DIR / "crop_knowledge.json", "w", encoding="utf-8") as f:
        json.dump(kb, f, ensure_ascii=False, indent=2)

    df_crop = generate_crop_recommendation_dataset()
    df_crop.to_csv(DATA_DIR / "crop_recommendation.csv", index=False)

    df_prices = generate_apmc_mandi_prices(mandis)
    df_prices.to_csv(DATA_DIR / "apmc_mandi_prices.csv", index=False)

    print(f"Generated crop_knowledge.json ({len(kb)} crops)")
    print(f"Generated crop_recommendation.csv ({len(df_crop)} rows, {df_crop['label'].nunique()} crops)")
    print(f"Generated apmc_mandi_prices.csv ({len(df_prices)} rows)")


if __name__ == "__main__":
    main()
