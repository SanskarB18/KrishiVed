# KRISHIVED — Explainable AI-Based Agricultural Decision Support System

![Python](https://img.shields.io/badge/Python-3.14-1f6a46?style=flat-square&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-REST%20API-0d261a?style=flat-square&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-19%20%2B%20Vite-0369a1?style=flat-square&logo=react&logoColor=white)
![scikit-learn](https://img.shields.io/badge/ML-Random%20Forest%20%2B%20GBR-b45309?style=flat-square)
![Languages](https://img.shields.io/badge/i18n-English%20%7C%20%E0%A4%AE%E0%A4%B0%E0%A4%BE%E0%A4%A0%E0%A5%80-184e34?style=flat-square)

---

## 1. Project Title and Overview

**KRISHIVED (AI for Sustainable Agriculture)** is an end-to-end, Explainable AI-based Agricultural Decision Support System (ADSS) built for regional farmers across Maharashtra. Unlike conventional crop recommendation tools that output only a crop name, KRISHIVED unifies real-time meteorological telemetry, soil nutrient diagnostics, machine learning crop ranking, transparent Tree-SHAP explainability, FAO-56 irrigation scheduling, ICAR fertilizer calculations, APMC market price forecasting, risk analysis, government welfare schemes, and agricultural loan guidance inside a single bilingual (**English** and **Marathi / मराठी**) web platform.

---

## 2. Main Application Overview

![KRISHIVED Main Dashboard](docs/screenshots/01_dashboard.png)
*Main KRISHIVED Overview & Weather Dashboard featuring live Open-Meteo telemetry, farm KPIs, quick actions, and bilingual English/Marathi switching.*

---

## 3. Problem Statement

Regional farmers frequently face fragmented, disconnected decision-making across the crop life cycle:
- **Fragmented Information:** Weather forecasts, soil nutrient interpretation, irrigation requirements, mandi rates, government subsidies, and bank loan procedures live on separate portals.
- **Opaque Recommendations:** Black-box ML models recommend crops without explaining *why* a crop fits a specific farm's soil pH, NPK balance, rainfall, or season.
- **Input Wastage & Timing Risk:** Applying Urea, DAP, or MOP immediately before rainfall causes nutrient runoff, soil leaching, and financial loss.
- **Uncertain Market Realization:** Farmers lack localized APMC mandi mapping, historical price trends, and realistic price-range forecasts to plan post-harvest sales.
- **Language Barriers:** Technical agronomic guidance is rarely accessible in clear regional Marathi terminology.

---

## 4. Proposed Solution

KRISHIVED integrates five domain data layers and deterministic agronomic/hydrological engines behind a clean SaaS interface:
1. **Live Location & Weather Telemetry:** Uses browser GPS coordinates or any of Maharashtra's **36 districts** to fetch real-time weather and 7-day forecasts from **Open-Meteo**, with zone-calibrated regional fallback when offline.
2. **ML + Farm-Context Crop Ranking:** Combines **Random Forest** class probabilities (trained on 2,200 samples across 22 crops) with soil type, season, water availability, and budget constraints to output the **Top 5 ranked crops** and a multi-metric comparison matrix.
3. **Explainable AI (Tree-SHAP):** Decomposes each Random Forest prediction into exact additive feature contributions alongside human-readable agronomic rationales.
4. **Full-Season Operational Advisory:** Delivers a 7-module dynamic advisory per crop covering growth timelines, FAO-56 Penman-Monteith water planning, ICAR NPK stoichiometry with rain-window fertilizer alerts, quantile APMC price forecasting, crop advantages, and risks.
5. **Policy, Credit & Bilingual Accessibility:** Provides dedicated sections for government agricultural schemes and KCC/equipment loan workflows with instant **English ↔ Marathi** switching that preserves all active inputs and advisories.

---

## 5. Key Features

- **Real-Time Weather & GPS Tracking:** Live Open-Meteo current weather + 7-day temperature and rainfall probability outlook for all 36 Maharashtra districts and live browser GPS coordinates.
- **Top 5 Ranked Crop Recommendations:** Blends ML confidence with farm context and presents an interactive comparison chart and 6-parameter decision matrix.
- **Explainable AI (Tree-SHAP):** Exact additive tree-path feature attributions for N, P, K, temperature, humidity, pH, and seasonal rainfall.
- **FAO-56 Water Management:** Computes reference evapotranspiration ($ET_o$), stage-wise crop evapotranspiration ($ET_c = ETo \times K_c$), daily/weekly Liters/acre, interactive Drip/Sprinkler/Flood cost planner, and water conservation practices.
- **ICAR Fertilizer Intelligence & Smart Weather Alerts:** Computes nutrient gaps into **Urea (46-0-0)**, **DAP (18-46-0)**, and **MOP (0-0-60)** dosages (accounting for DAP's 18% nitrogen contribution), split schedules (Basal, 1st Top Dressing, 2nd Top Dressing), organic alternatives (Vermicompost, FYM, Bio-fertilizers), and rain-window chemical application warnings.
- **APMC Market Intelligence:** Haversine nearest-mandi mapping, 24-month historical price trend chart, quantile Gradient Boosting future price range (`₹/Q`), and gross revenue estimation (explicitly omitting net profit due to uncontrollable labor, transport, and storage fluctuations).
- **Government Schemes & Agricultural Loan Guidance:** Distinct portals for PM-KISAN, PMFBY, Soil Health Card, PMKSY, and e-NAM, plus step-by-step KCC short-term and equipment term loan procedures with an interactive 7/12 document checklist.
- **Seamless Bilingual UI (English & Marathi):** Zero-state-loss language toggle rendered with `Noto Sans Devanagari`.

---

## 6. Application Screenshots

### Weather & Telemetry Intelligence
![Weather Dashboard](docs/screenshots/02_weather_dashboard.png)
*Live Open-Meteo weather telemetry strip, agro-climatic zone metadata, GPS/district controls, and 7-day temperature & rainfall probability outlook chart.*

### Crop Recommendation Input Studio
![Crop Recommendation Inputs](docs/screenshots/03_crop_recommendation_inputs.png)
*Farm, Soil & Weather Input Studio capturing automatic meteorological telemetry alongside soil type, pH range, NPK levels, irrigation method, acreage, season, and optional budget.*

### Crop Recommendation Results
![Crop Recommendation Results](docs/screenshots/04_crop_recommendation_results.png)
*Top 5 ranked crop cards displaying suitability percentage, crop cycle duration, estimated gross revenue range, and XAI rationale summary.*

### Explainable AI (Tree-SHAP Attribution)
![Explainable AI Section](docs/screenshots/05_explainable_ai_shap.png)
*Suitability Analysis module pairing structured agronomic reasoning with a Tree-SHAP feature attribution bar chart (`Base Prior → Model Score`).*

### Water Management (FAO-56 Guidelines)
![Water Management](docs/screenshots/06_water_management.png)
*FAO-56 Penman-Monteith seasonal/daily/weekly water metrics, growth-stage demand chart, and interactive Drip/Sprinkler/Flood irrigation planner.*

### Fertilizer Intelligence & Smart Weather Alert
![Fertilizer Intelligence](docs/screenshots/07_fertilizer_intelligence.png)
*ICAR soil deficit stoichiometry for Urea, DAP, and MOP with itemized farm costs, three-stage split schedule, organic alternatives, and rain-window alert.*

### Market Intelligence & Historical Price Trends
![Market Intelligence](docs/screenshots/08_market_intelligence.png)
*Nearest APMC mandi lookup via Haversine distance, 24-month price trend area chart, quantile ML price range forecast, and gross revenue estimate with net-profit omission note.*

### Risk Analysis & Limitations
![Risk Analysis](docs/screenshots/09_risk_analysis.png)
*Structured risk assessment covering pest/disease susceptibility, waterlogging sensitivity, market price volatility, and extreme weather hazards.*

### Government Schemes & Subsidies
![Government Schemes](docs/screenshots/10_government_schemes.png)
*Filterable catalog of agricultural welfare programs (PM-KISAN, PMFBY, Soil Health Card, PMKSY, e-NAM) with eligibility, benefits, document tags, and official portal links.*

### Agricultural Loan Procedure & KCC Checklist
![Agricultural Loans](docs/screenshots/11_agricultural_loans.png)
*Step-by-step banking guide comparing short-term KCC crop loans and long-term equipment finance, paired with an interactive 7/12 document checklist and KCC 7% → 4% interest subvention terms.*

### Bilingual Marathi Interface (मराठी)
![Marathi Interface](docs/screenshots/12_marathi_interface.png)
*Real-time Marathi (मराठी) localization rendered in Noto Sans Devanagari without resetting active location, form inputs, or crop state.*

### Mobile Responsive Layout
![Mobile Responsive View](docs/screenshots/13_mobile_responsive.png)
*Responsive mobile layout (`390×844`) with drawer navigation, stacked telemetry cards, and zero horizontal overflow.*

---

## 7. System Architecture

```
+-------------------------------------------------------------------------+
|                    React + Vite Bilingual Frontend                      |
|   AppShell (Sidebar + Topbar + EN/MR Toggle) | AppContext (Session)     |
|   Pages: Dashboard | Recommend | Crop Advisory (7 Modules) | Schemes |  |
|          Loans                                                          |
+------------------------------------+------------------------------------+
                                     | REST / JSON (/api/* via Vite Proxy)
                                     v
+-------------------------------------------------------------------------+
|                        FastAPI Backend (Python)                         |
|  Routers: /api/weather | /api/recommend | /api/advisory | /api/schemes  |
|           /api/loans                                                    |
+---+---------------+---------------+-----------------+---------------+---+
    |               |               |                 |               |
    v               v               v                 v               v
+--------+    +-----------+   +-----------+     +-----------+   +-----------+
|Weather |    |ML Recomm. |   |Hydrology  |     |Fertilizer |   |Market     |
|Engine  |    |& Tree-SHAP|   |FAO-56 ETo |     |ICAR NPK & |   |Haversine  |
|Open-   |    |Random     |   |& Kc Stage |     |Rain Alert |   |& Quantile |
|Meteo / |    |Forest     |   |Planner    |     |Engine     |   |GBR Price  |
|36 Dist.|    |(2,200x22) |   |           |     |           |   |Forecaster |
+--------+    +-----------+   +-----------+     +-----------+   +-----------+
```

---

## 8. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 6, React Router DOM 7, Recharts, Lucide React, Custom CSS Design System (`Inter`, `Plus Jakarta Sans`, `Noto Sans Devanagari`) |
| **Backend API** | Python 3.14, FastAPI, Uvicorn, Pydantic v2, Pydantic Settings, HTTPX |
| **Machine Learning & Data** | scikit-learn (`RandomForestClassifier`, `GradientBoostingRegressor`, `CalibratedClassifierCV`, `SVC`, `LogisticRegression`, `DecisionTreeClassifier`), Pandas, NumPy, Joblib |
| **External Data APIs** | Open-Meteo Forecast API (keyless live weather + 7-day forecast), OpenStreetMap Nominatim (reverse geocoding), optional OpenWeatherMap & data.gov.in AGMARKNET |
| **Testing & QA** | Pytest, FastAPI TestClient, Playwright (headless Microsoft Edge E2E verification) |

---

## 9. Project Folder Structure

```text
krishived/
├── backend/
│   ├── app/
│   │   ├── data/
│   │   │   ├── apmc_mandi_prices.csv          # 12,672 historical mandi price rows
│   │   │   ├── crop_knowledge.json            # 22-crop ICAR/FAO-56 knowledge base
│   │   │   ├── crop_recommendation.csv        # 2,200-sample, 7-feature ML dataset
│   │   │   ├── loans.json                     # Bilingual KCC & equipment loan guide
│   │   │   ├── maharashtra_districts.json     # All 36 Maharashtra districts + coordinates
│   │   │   ├── mandis.json                    # 16 regional APMC mandi coordinates
│   │   │   └── schemes.json                   # Bilingual PM-KISAN, PMFBY, SHC, PMKSY, e-NAM
│   │   ├── engines/
│   │   │   ├── fertilizer.py                  # ICAR NPK gap & Urea/DAP/MOP engine
│   │   │   ├── hydrology.py                   # FAO-56 Penman-Monteith & irrigation planner
│   │   │   ├── market.py                      # Haversine APMC & quantile price forecaster
│   │   │   ├── recommender.py                 # Random Forest + farm context ranker
│   │   │   └── weather.py                     # Open-Meteo, GPS & district resolver
│   │   ├── ml/
│   │   │   ├── artifacts/                     # Saved .joblib models & metric JSONs
│   │   │   ├── dataset_builder.py             # Generates datasets & crop_knowledge.json
│   │   │   ├── train_crop_model.py            # Trains & evaluates 4 crop classifiers
│   │   │   ├── train_price_model.py           # Trains quantile price range forecasters
│   │   │   └── xai_explainer.py               # Tree-SHAP feature attribution & rationale
│   │   ├── routers/
│   │   │   ├── advisory.py                    # /api/advisory/{crop_key}
│   │   │   ├── policies.py                    # /api/schemes & /api/loans
│   │   │   ├── recommend.py                   # /api/recommend & /api/model-metrics
│   │   │   └── weather.py                     # /api/weather/districts & /api/weather/current
│   │   ├── config.py                          # Environment settings
│   │   ├── main.py                            # FastAPI app & lifespan model warmup
│   │   └── schemas.py                         # Request/response Pydantic models
│   └── tests/
│       └── test_krishived.py                  # Automated ML, engine, i18n & API tests
├── docs/
│   └── screenshots/                           # Live application screenshots
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── components/                        # AppShell, WeatherOverviewPanel, FarmerInputPanel, etc.
│       ├── context/                           # AppContext (persistent state & weather sync)
│       ├── i18n/                              # en.json, mr.json & translation helpers
│       ├── pages/                             # DashboardPage, RecommendPage, CropAdvisoryPage, SchemesPage, LoansPage
│       ├── App.jsx
│       ├── index.css
│       └── main.jsx
└── README.md
```

---

## 10. Datasets and Data Preparation

KRISHIVED implements a 5-layer data architecture defined in `backend/app/data/`:

| Layer | Dataset | Primary Function | Scope |
| :--- | :--- | :--- | :--- |
| **Static / Baseline** | `crop_recommendation.csv` | Trains multi-class crop classifiers (`N`, `P`, `K`, `temperature`, `humidity`, `ph`, `rainfall`) | 2,200 samples · 22 crops |
| **Dynamic Time-Series** | `apmc_mandi_prices.csv` | Trains quantile price forecasters across regional mandis | 12,672 rows · 36 months × 16 mandis × 22 crops |
| **Agronomic Rules** | `crop_knowledge.json` | Stores ICAR NPK targets, growth timelines, yield bands, pests & weather risks | 22 crops (EN/MR) |
| **Hydrology Rules** | `crop_knowledge.json` ($K_c$) | Computes FAO-56 $ET_c = ET_o \times K_c$ across 4 growth stages | Stage-wise $K_c$ & mm bounds |
| **Spatial & Weather** | `maharashtra_districts.json`, `mandis.json`, Open-Meteo | Resolves 36 district coordinates, GPS nearest district/APMC, and live weather | 36 Maharashtra districts + 16 APMCs |

---

## 11. Machine Learning Models

### Crop Classification (`train_crop_model.py`)
Four supervised classifiers were trained on an 80/20 stratified split and evaluated with 5-fold cross-validation across the 2,200-sample, 22-crop dataset:

| Model | Test Accuracy | 5-Fold CV Accuracy |
| :--- | :---: | :---: |
| **Random Forest (Selected)** | **87.27%** | **87.91%** |
| SVM (RBF, Calibrated) | 86.59% | 85.91% |
| Logistic Regression | 86.36% | 85.73% |
| Decision Tree | 80.68% | 79.64% |

At inference time, `recommender.py` blends `RandomForestClassifier.predict_proba()` with a multi-criteria farm context score (season match, soil type match, water availability vs. crop water demand, agronomic band alignment, and optional budget fit) to produce the Top 5 ranked recommendations.

### APMC Price Range Forecasting (`train_price_model.py`)
Three `GradientBoostingRegressor` models trained with `loss="quantile"` (`alpha = 0.15, 0.50, 0.85`) on temporal lag features (`lag_1`, `lag_3`, `lag_12`, `roll_3`) and cyclic monthly Fourier terms (`month_sin`, `month_cos`) predict lower, median, and upper price bounds (`2.56%` test MAPE across 2,112 evaluated temporal records).

---

## 12. Explainable AI Implementation

`backend/app/ml/xai_explainer.py` implements exact **tree-path feature contribution decomposition** (Saabas / Tree-SHAP style attribution) directly over every `DecisionTreeClassifier` inside the trained `RandomForestClassifier`. For any farm input vector $x$ and target crop class $c$, the root prior plus the sum of all 7 feature attributions equals the exact predicted Random Forest probability:

$$\text{Base Prior}_c + \sum_{i=1}^{7} \phi_i(x, c) = P_{\text{RF}}(y = c \mid x)$$

Each feature contribution is paired with bilingual (English and Marathi) agronomic explanations across four pillars: **Soil Chemistry & Texture**, **Climatic Temperature Fit**, **Water & Hydrology Fit**, and **Season & Key AI Driver**.

---

## 13. Weather API Integration

`backend/app/engines/weather.py` and `backend/app/routers/weather.py` strictly separate **GPS mode** from **District selection mode**:
- **District Mode (`mode=district`):** Resolves the selected district against all **36 districts** in `maharashtra_districts.json` (including aliases such as `Aurangabad → Chhatrapati Sambhajinagar`, `Ahmednagar → Ahilyanagar`, `Osmanabad → Dharashiv`) and queries Open-Meteo using that district's exact latitude and longitude.
- **GPS Mode (`mode=gps`):** Uses `navigator.geolocation.getCurrentPosition` on the frontend, sends raw `(lat, lon)` to `/api/weather/current?mode=gps`, queries Open-Meteo for those exact coordinates, computes the nearest Maharashtra district via Haversine distance, and performs reverse geocoding with Nominatim. Permission denials, timeouts, and device unavailability surface explicit user notifications instead of silently falling back to Pune.
- **Resilient Offline Fallback:** If Open-Meteo is unreachable, the engine returns `is_live: false`, logs the failure reason, and synthesizes district-specific climatology and a 7-day curve using each district's regional climate offsets and seasonal rainfall profile.

---

## 14. Agricultural Intelligence Modules

Each crop clicked from the Top 5 cards opens `/advisory/:cropKey` with 7 ordered modules:
1. **Crop Timeline:** 6-stage lifecycle (`Land Preparation → Sowing → Germination → Vegetative Growth → Flowering → Harvest`) with day ranges and field tips.
2. **Suitability Analysis (XAI):** Suitability score, 4 bilingual rationale cards, and horizontal Tree-SHAP attribution chart.
3. **Water Management:** FAO-56 $ET_o$, seasonal mm, daily and weekly Liters/acre, 7-day rain window, growth-stage demand chart, interactive Drip/Sprinkler/Flood irrigation planner with electricity and labor cost breakdown, and rainwater harvesting/conservation practices.
4. **Fertilizer Intelligence:** Nutrient gap calculation, stoichiometric Urea/DAP/MOP dosages (kg/acre and farm totals), cost estimates, Basal / 1st Top Dressing / 2nd Top Dressing schedule, Vermicompost/FYM/Bio-fertilizer alternatives, and the rain-window **Smart Weather Alert**.
5. **Market Intelligence:** Nearest APMC mandi (Haversine distance), current modal rate, 24-month historical price chart, best selling months, demand trend, quantile AI price range, gross revenue range, and explicit Net Profit omission note.
6. **Crop Advantages:** Soil chemistry fit, climatic resilience, water efficiency, and market alignment.
7. **Risks & Limitations:** Pest & disease susceptibility, waterlogging sensitivity, market price volatility, and extreme weather hazards.

---

## 15. Installation and Setup Instructions

### Prerequisites
- **Python 3.10+** (tested on Python 3.14.5)
- **Node.js 20+** and **npm** (tested on Node v24.16.0 / npm 11.13.0)

### 1. Backend Setup
```powershell
cd backend
python -m venv ..\.venv
..\.venv\Scripts\python.exe -m pip install --upgrade pip
..\.venv\Scripts\pip.exe install fastapi uvicorn scikit-learn pandas numpy joblib httpx pytest pydantic-settings
```

### 2. Frontend Setup
```powershell
cd frontend
npm install
```

*(Optional)* Regenerate datasets and retrain ML artifacts from scratch:
```powershell
cd backend
..\.venv\Scripts\python.exe -m app.ml.dataset_builder
..\.venv\Scripts\python.exe -m app.ml.train_crop_model
..\.venv\Scripts\python.exe -m app.ml.train_price_model
```

---

## 16. Backend Execution

```powershell
cd backend
..\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

Interactive Swagger documentation is available at `http://127.0.0.1:8000/docs`.

---

## 17. Frontend Execution

```powershell
cd frontend
npm run dev
```

Open `http://127.0.0.1:5173`. Vite proxies all `/api/*` requests directly to `http://127.0.0.1:8000`.

For a production bundle:
```powershell
cd frontend
npm run build
```

---

## 18. Environment Variables and API Configuration

KRISHIVED runs out of the box with keyless **Open-Meteo** weather telemetry and local APMC datasets. To optionally enable OpenWeatherMap or live data.gov.in AGMARKNET rates, create `backend/.env`:

```env
KRISHIVED_WEATHER_PROVIDER=open-meteo
KRISHIVED_OPENWEATHER_API_KEY=
KRISHIVED_AGMARKNET_API_KEY=
KRISHIVED_WEATHER_TIMEOUT_SECONDS=6.0
```

---

## 19. API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health check |
| `GET` | `/api/weather/districts` | Lists all 36 Maharashtra districts with coordinates, zone, default soil, and seasonal rainfall |
| `GET` | `/api/weather/current` | Live Open-Meteo (or fallback) weather + 7-day forecast by `district` (`mode=district`) or `lat`/`lon` (`mode=gps`) |
| `POST` | `/api/recommend` | Returns Top 5 ranked crops with suitability %, revenue range, water demand, fertilizer cost, and model info |
| `GET` | `/api/model-metrics` | Returns training/evaluation metrics for all 4 crop classifiers |
| `POST` | `/api/advisory/{crop_key}` | Returns all 7 advisory modules for the selected crop (supports `irrigation_method_override` query param) |
| `GET` | `/api/schemes` | Returns bilingual government agricultural schemes catalog |
| `GET` | `/api/loans` | Returns bilingual short-term KCC & long-term equipment loan procedures, 7/12 checklist, and subvention terms |

---

## 20. Testing

Run the automated backend unit and integration test suite (`pytest`):

```powershell
cd backend
..\.venv\Scripts\pytest.exe -v tests/test_krishived.py
```

Verified test coverage includes:
- Random Forest evaluation metrics and exact Tree-SHAP additivity (`base + sum(contributions) == predict_proba`)
- ICAR NPK stoichiometry (`Urea`, `DAP`, `MOP`) and Smart Weather Alert activation thresholds
- FAO-56 $ET_o$ / $ET_c$ calculations and Drip vs. Flood irrigation cost comparison
- End-to-end API contract verification across `/api/recommend`, `/api/advisory/{crop_key}`, `/api/schemes`, and `/api/loans`
- 100% translation key parity between `frontend/src/i18n/en.json` and `frontend/src/i18n/mr.json`
- Multi-district coordinate resolution (`Pune`, `Nagpur`, `Kolhapur`), `GPS` mode isolation (`Amravati`), alias resolution (`Aurangabad → Chhatrapati Sambhajinagar`), and invalid district HTTP `400` validation

---

## 21. Future Scope

- IoT soil moisture and pH sensor ingestion for automated field telemetry updates
- Image-based leaf pest and disease detection integrated into the Crop Advisory risk module
- Satellite NDVI crop health monitoring and automated sowing-calendar SMS/WhatsApp reminders
- Live e-NAM / AGMARKNET daily arrivals synchronization across all Maharashtra APMCs
- Voice-assisted Marathi interface for low-literacy field accessibility

---

## 22. Team Members

**Group No. SY_C16** — Department of Computer Engineering (Data Science), BRACT's Vishwakarma Institute of Technology, Pune

| Member | Roll No. / G.R. No. |
| :--- | :--- |
| **Shrinivas Ramesh Pawar** | `1251040006` |
| **Sanskar Somnath Bardapure** | `1251040066` |
| **Swapnil S. Sharnarthi** | `1251040043` |
| **Rakshit Satish Zalte** | `1251040080` |

**Internal Guide:** Prof. Mandar Diwakar

---

## 23. Acknowledgements

- **Open-Meteo** for free, keyless meteorological and 7-day forecast APIs
- **Indian Council of Agricultural Research (ICAR)** and **FAO Irrigation & Drainage Paper 56** for crop nutrient and evapotranspiration standards
- **Ministry of Agriculture & Farmers Welfare / NABARD / MahaDBT** public documentation for PM-KISAN, PMFBY, Soil Health Card, PMKSY, and KCC interest subvention references
- **Department of Computer Engineering (Data Science), VIT Pune** for academic guidance and project support
