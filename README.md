# KRISHIVED — Explainable AI-Based Agricultural Decision Support System

![Python](https://img.shields.io/badge/Python-3.14-1f6a46?style=flat-square&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-REST%20API-0d261a?style=flat-square&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-19%20%2B%20Vite-0369a1?style=flat-square&logo=react&logoColor=white)
![scikit-learn](https://img.shields.io/badge/ML-Random%20Forest%20%2B%20GBR-b45309?style=flat-square)
![Languages](https://img.shields.io/badge/i18n-English%20%7C%20%E0%A4%AE%E0%A4%B0%E0%A4%BE%E0%A4%A0%E0%A5%80-184e34?style=flat-square)

---

## 1. Project Title and Overview

**KRISHIVED (AI for Sustainable Agriculture)** is an end-to-end, Explainable AI-based Agricultural Decision Support System (ADSS) designed for regional farmers across Maharashtra. Rather than stopping at a plain crop name, KRISHIVED unifies live meteorological telemetry, soil nutrient diagnostics, machine learning crop ranking, transparent Tree-SHAP explainability, FAO-56 irrigation planning, ICAR fertilizer calculations, APMC market price forecasting, risk assessment, government welfare schemes, and agricultural loan guidance inside a four-page, bilingual (**English** and **Marathi / मराठी**) web application.

---

## 2. Main Application Dashboard

![KRISHIVED Main Dashboard](docs/screenshots/01_main_dashboard.png)
*Root Crop Recommendation dashboard combining the horizontal top navigation bar, live Open-Meteo location & weather summary, key farm statistics, quick-access links, Top 5 ranked crop insights, and ML model evaluation benchmark.*

---

## 3. Problem Statement

Regional farmers frequently face fragmented, disconnected decision-making across the agricultural life cycle:
- **Fragmented Information:** Weather forecasts, soil nutrient interpretation, water requirements, mandi rates, government subsidies, and bank credit rules reside on separate portals.
- **Opaque Recommendations:** Conventional ML models return crop names without explaining *why* a crop matches a farm's soil pH, NPK reserve, rainfall, or season.
- **Input Wastage & Timing Risk:** Applying Urea, DAP, or MOP just before rainfall causes nutrient runoff, soil leaching, and financial loss.
- **Uncertain Market Realization:** Farmers lack nearby APMC mandi mapping, historical price trends, and realistic future price ranges for post-harvest planning.
- **Language Barriers:** Technical agronomic advisories are rarely presented in accessible Marathi terminology alongside English.

---

## 4. Proposed Solution & Input Data Framework

KRISHIVED integrates five data layers and deterministic agronomic/hydrological engines across four cohesive pages (**Crop Recommendation**, **Crop Advisory**, **Government Schemes**, and **Agricultural Loans**):

![Crop Recommendation Input Studio](docs/screenshots/02_crop_recommendation.png)
*Farmer Input Studio combining automatic weather telemetry (district/GPS selection, temperature, humidity, seasonal rainfall, wind, pressure, cloud cover, 5-day rain probability) with manual soil and operational details (land area, season, soil type, pH, N/P/K ranges, water availability, irrigation method, and optional budget) plus the 4-model ML benchmark.*

1. **Live Location & Weather Telemetry:** Uses browser GPS coordinates or any of Maharashtra's **36 districts** to fetch real-time weather and 7-day forecasts from **Open-Meteo**, with district-calibrated regional climatology fallback when offline.
2. **ML + Farm-Context Crop Ranking:** Blends **Random Forest** class probabilities with soil type, season, water availability, and budget constraints to output the **Top 5 ranked crops** and a 6-parameter comparison matrix.
3. **Explainable AI (Tree-SHAP):** Decomposes every Random Forest prediction into exact additive feature contributions paired with bilingual agronomic rationales.
4. **Full-Season Operational Advisory:** Dynamically generates a 7-module advisory per crop covering growth timelines, FAO-56 Penman-Monteith water planning, ICAR NPK stoichiometry with rain-window fertilizer alerts, quantile APMC price forecasting, crop advantages, and risk limitations.
5. **Policy, Credit & Bilingual Accessibility:** Provides dedicated sections for government welfare schemes and KCC/equipment loan procedures with instant **English ↔ Marathi** switching.

---

## 5. Key Features & Bilingual Accessibility

- **4-Page Horizontal Navigation:** Clean sticky top bar linking **Crop Recommendation** (`/`), **Crop Advisory** (`/advisory/:cropKey`), **Government Schemes** (`/schemes`), and **Agricultural Loans** (`/loans`) with live location/temperature status.
- **Live Open-Meteo Weather & GPS Tracking:** Supports all 36 Maharashtra districts plus live browser geolocation (`maximumAge: 0`, high-accuracy with network fallback), administrative district resolution, explicit permission/error feedback, and 5-day rain probability alerts directly inside the input studio.
- **Top 5 Ranked Crop Recommendations & Comparison Matrix:** Multi-metric comparison across suitability %, gross revenue range, water requirement, crop duration, fertilizer cost, and risk level.
- **Explainable AI (Tree-SHAP):** Additive tree-path feature attributions for N, P, K, temperature, humidity, pH, and seasonal rainfall.
- **FAO-56 Water Management & ICAR Fertilizer Intelligence:** Penman-Monteith $ET_o$ / $ET_c$ schedules, Drip/Sprinkler/Flood cost comparison, Urea/DAP/MOP dosages, organic options, and rain-window Smart Weather Alerts.
- **APMC Market Intelligence:** Nearest APMC mandi via Haversine distance, 24-month historical price trends, quantile Gradient Boosting price range (`₹/Q`), and gross revenue range (explicitly omitting net profit).
- **Government Schemes & Agricultural Loan Guidance:** Filterable welfare schemes and step-by-step short-term KCC vs. long-term equipment loan procedures with an interactive 7/12 document checklist.
- **Native Bilingual Interface (English & Marathi):** Instant language toggle rendered with `Noto Sans Devanagari` that preserves all form inputs, weather telemetry, and active advisories.

![Multilingual Experience in Marathi](docs/screenshots/08_multilingual_experience.png)
*Complete Marathi (मराठी) interface across both the Crop Recommendation dashboard (left) and Individual Crop Advisory view (right), controlled via the persistent top-right language switch.*

---

## 6. System Architecture

```
+-------------------------------------------------------------------------+
|               React 19 + Vite Bilingual Frontend (4 Pages)              |
|   Top Horizontal Navbar (EN/MR Toggle) | AppContext (Session State)     |
|   Routes: / (Crop Recommendation) | /advisory/:cropKey | /schemes |     |
|           /loans                                                        |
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

## 7. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 6, React Router DOM 7, Recharts, Lucide React, Custom CSS Design System (`Inter`, `Plus Jakarta Sans`, `Noto Sans Devanagari`) |
| **Backend API** | Python 3.14, FastAPI, Uvicorn, Pydantic v2, Pydantic Settings, HTTPX |
| **Machine Learning & Data** | scikit-learn (`RandomForestClassifier`, `GradientBoostingRegressor`, `CalibratedClassifierCV`, `SVC`, `LogisticRegression`, `DecisionTreeClassifier`), Pandas, NumPy, Joblib |
| **External Data APIs** | Open-Meteo Forecast API (keyless live weather + 7-day forecast), OpenStreetMap Nominatim (reverse geocoding), optional OpenWeatherMap & data.gov.in AGMARKNET |
| **Testing & QA** | Pytest, FastAPI TestClient, Playwright (headless Microsoft Edge E2E verification) |

---

## 8. Project Folder Structure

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
│   └── screenshots/                           # 8 composed 16:9 application screenshots
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── components/                        # AppShell, CropIllustration, FarmerInputPanel, InfoTooltip, QuickComparisonChart, Toast, TopCropCards
│       ├── context/                           # AppContext (persistent state & weather sync)
│       ├── i18n/                              # en.json, mr.json & translation helpers
│       ├── pages/                             # DashboardPage, CropAdvisoryPage, SchemesPage, LoansPage
│       ├── App.jsx
│       ├── index.css
│       └── main.jsx
└── README.md
```

---

## 9. Datasets and Data Preparation

KRISHIVED implements a 5-layer data architecture inside `backend/app/data/`:

| Layer | Dataset | Primary Function | Scope |
| :--- | :--- | :--- | :--- |
| **Static / Baseline** | `crop_recommendation.csv` | Trains multi-class crop classifiers (`N`, `P`, `K`, `temperature`, `humidity`, `ph`, `rainfall`) | 2,200 samples · 22 crops |
| **Dynamic Time-Series** | `apmc_mandi_prices.csv` | Trains quantile price forecasters across regional mandis | 12,672 rows · 36 months × 16 mandis × 22 crops |
| **Agronomic Rules** | `crop_knowledge.json` | Stores ICAR NPK targets, growth timelines, yield bands, pests & weather risks | 22 crops (EN/MR) |
| **Hydrology Rules** | `crop_knowledge.json` ($K_c$) | Computes FAO-56 $ET_c = ET_o \times K_c$ across 4 growth stages | Stage-wise $K_c$ & mm bounds |
| **Spatial & Weather** | `maharashtra_districts.json`, `mandis.json`, Open-Meteo | Resolves 36 district coordinates, GPS nearest district/APMC, and live weather | 36 Maharashtra districts + 16 APMCs |

---

## 10. Machine Learning & Explainable AI Implementation

### Crop Classification & Multi-Criteria Ranking (`train_crop_model.py`, `recommender.py`)
Four supervised classifiers were trained on an 80/20 stratified split and evaluated with 5-fold cross-validation across the 2,200-sample, 22-crop dataset:

| Model | Test Accuracy | 5-Fold CV Accuracy |
| :--- | :---: | :---: |
| **Random Forest (Selected)** | **87.27%** | **87.91%** |
| SVM (RBF, Calibrated) | 86.59% | 85.91% |
| Logistic Regression | 86.36% | 85.73% |
| Decision Tree | 80.68% | 79.64% |

At inference time, `recommender.py` blends `RandomForestClassifier.predict_proba()` with a farm-context score (season match, soil type match, water availability, agronomic band alignment, and optional budget fit) to rank the Top 5 crops.

### Tree-SHAP Feature Attribution (`xai_explainer.py`)
`backend/app/ml/xai_explainer.py` computes exact **tree-path feature contribution decomposition** across every decision tree inside the `RandomForestClassifier`, satisfying:

$$\text{Base Prior}_c + \sum_{i=1}^{7} \phi_i(x, c) = P_{\text{RF}}(y = c \mid x)$$

![AI-Powered Crop Analysis and Explainable AI](docs/screenshots/03_ai_crop_analysis.png)
*AI-Powered Crop Analysis showing Top 5 ranked crop cards, the multi-metric comparison chart & table (left), and the Tree-SHAP feature attribution breakdown alongside 4 agronomic rationale cards (right).*

### APMC Price Range Forecasting (`train_price_model.py`)
Three `GradientBoostingRegressor` models trained with `loss="quantile"` (`alpha = 0.15, 0.50, 0.85`) on temporal lag features (`lag_1`, `lag_3`, `lag_12`, `roll_3`) and cyclic monthly Fourier terms (`month_sin`, `month_cos`) predict calibrated price bounds (`2.56%` test MAPE across 2,112 evaluated temporal records).

---

## 11. Weather API & GPS Integration

`backend/app/engines/weather.py` and `backend/app/routers/weather.py` strictly separate **GPS mode** from **District selection mode**:
- **District Mode (`mode=district`):** Resolves the selected district against all **36 districts** in `maharashtra_districts.json` (including aliases `Aurangabad → Chhatrapati Sambhajinagar`, `Ahmednagar → Ahilyanagar`, `Osmanabad → Dharashiv`) and queries Open-Meteo using that district's exact coordinates.
- **GPS Mode (`mode=gps`):** Captures fresh browser geolocation (`maximumAge: 0`, `enableHighAccuracy: true` with network-assisted fallback), queries Open-Meteo and OpenStreetMap Nominatim concurrently for those exact `(lat, lon)` coordinates, matches administrative `state_district` / `county` / `city` boundaries to resolve the true district before falling back to nearest-HQ Haversine distance, and surfaces explicit user notifications on permission denial or sensor errors instead of silently defaulting to Pune.
- **Resilient Regional Fallback:** If Open-Meteo is unreachable, the engine marks `is_live: false` and computes district-specific climatology and 7-day forecast payloads from each district's climate offsets and seasonal rainfall profile.

![Weather Intelligence Across District and GPS Modes](docs/screenshots/05_weather_intelligence.png)
*Weather Intelligence inside the Farmer & Weather Input Studio comparing live Open-Meteo telemetry for Nagpur (`21.146°N, 79.088°E`, left) and browser GPS coordinates locked at Amravati (`20.932°N, 77.752°E`, right), displaying temperature, humidity, seasonal rainfall, wind speed, pressure, cloud cover, 5-day rain probability, and telemetry source status.*

---

## 12. Agricultural Intelligence Modules

Selecting any crop from the Top 5 cards opens `/advisory/:cropKey` with 7 ordered modules alongside dedicated Welfare Schemes and Loan Guidance pages:

### 12.1 Crop Timeline, Water Management & Fertilizer Intelligence
- **Crop Timeline:** 6 operational milestones (`Land Preparation → Sowing → Germination → Vegetative Growth → Flowering → Harvest`) with day ranges and field tips.
- **Water Management (FAO-56):** Penman-Monteith $ET_o$, stage-wise $ET_c = ET_o \times K_c$, seasonal mm, daily/weekly Liters/acre, interactive Drip/Sprinkler/Flood planner with electricity & labor costs, and water conservation tips.
- **Fertilizer Intelligence (ICAR):** Stoichiometric **Urea (46-0-0)**, **DAP (18-46-0)**, and **MOP (0-0-60)** dosages (accounting for DAP's 18% nitrogen contribution), 3-stage split schedules (**Basal Dose**, **First Top Dressing**, **Second Top Dressing**), organic alternatives (**Vermicompost**, **FYM**, **Bio-fertilizers**), and rain-window **Smart Weather Alerts**.

![Crop Timeline, Water Management and Fertilizer Intelligence](docs/screenshots/04_agricultural_advisory.png)
*Unified Crop Advisory view combining the 6-stage Crop Timeline (top-left), FAO-56 Water Management & Interactive Irrigation Planner (bottom-left), and ICAR Fertilizer Intelligence with split schedules & Smart Weather Alert (right).*

### 12.2 Market Intelligence & APMC Price Forecasting
Maps the nearest regional APMC mandi via Haversine distance, displays current modal rates, 24-month historical min/modal/max price curves, peak selling months, quantile ML future price ranges (`₹/Q`), and estimated gross revenue range—while intentionally omitting Net Profit with an explicit note on uncontrollable labor, transport, and storage fluctuations.

![Market Intelligence and Revenue Comparison](docs/screenshots/06_market_intelligence.png)
*Market Intelligence module (left) displaying Pune APMC distance, current rate, 24-month historical price area chart, quantile ML price forecast, gross revenue range, and net-profit omission note alongside the Top 5 comparison matrix (right).*

### 12.3 Risk Analysis, Government Schemes & Agricultural Loans
- **Crop Advantages & Risks:** Evaluates soil chemistry fit, climatic resilience, water efficiency, and market alignment alongside pest/disease susceptibility, waterlogging sensitivity, price volatility, and extreme weather hazards.
- **Government Schemes (`/schemes`):** Filterable catalog for **PM-KISAN**, **PMFBY**, **Soil Health Card (SHC)**, **PMKSY**, and **e-NAM** with eligibility criteria, benefits, documents, and official portal links.
- **Agricultural Loans (`/loans`):** Distinct banking workflow comparing **Short-Term Crop Loans (KCC)** vs. **Long-Term Equipment & Term Loans**, an interactive **7/12 Extract & Bank Checklist**, and KCC interest subvention terms (`7%` base rate − `3%` prompt repayment incentive = `4%` effective rate up to `₹3,00,000`).

![Risk Analysis, Government Schemes and Agricultural Loans](docs/screenshots/07_risk_and_financial_advisory.png)
*Risk & Financial Advisory combining Crop Risks & Advantages (left), Government Schemes & Subsidies (top-right), and Agricultural Loan Procedures with KCC steps (bottom-right).*

---

## 13. Installation and Setup Instructions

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

*(Optional)* Regenerate datasets and retrain ML models:
```powershell
cd backend
..\.venv\Scripts\python.exe -m app.ml.dataset_builder
..\.venv\Scripts\python.exe -m app.ml.train_crop_model
..\.venv\Scripts\python.exe -m app.ml.train_price_model
```

---

## 14. Backend Execution

```powershell
cd backend
..\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

Interactive Swagger documentation is available at `http://127.0.0.1:8000/docs`.

---

## 15. Frontend Execution

```powershell
cd frontend
npm.cmd run dev
```

Open `http://127.0.0.1:5173`. Vite proxies all `/api/*` requests to `http://127.0.0.1:8000`.

For a production build:
```powershell
cd frontend
npm.cmd run build
```

---

## 16. Environment Variables and API Configuration

KRISHIVED works out of the box with keyless **Open-Meteo** weather telemetry and local APMC datasets. To optionally configure OpenWeatherMap or data.gov.in AGMARKNET live feeds, create `backend/.env`:

```env
KRISHIVED_WEATHER_PROVIDER=open-meteo
KRISHIVED_OPENWEATHER_API_KEY=
KRISHIVED_AGMARKNET_API_KEY=
KRISHIVED_WEATHER_TIMEOUT_SECONDS=6.0
```

---

## 17. API Endpoints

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

## 18. Testing

Run the automated backend unit and integration suite:

```powershell
cd backend
..\.venv\Scripts\python.exe -m pytest -v tests/test_krishived.py
```

Verified test coverage includes:
- Random Forest evaluation metrics and exact Tree-SHAP additivity (`base + sum(contributions) == predict_proba`)
- ICAR NPK stoichiometry (`Urea`, `DAP`, `MOP`) and Smart Weather Alert activation thresholds
- FAO-56 $ET_o$ / $ET_c$ calculations and Drip vs. Flood irrigation cost comparison
- End-to-end API contract verification across `/api/recommend`, `/api/advisory/{crop_key}`, `/api/schemes`, and `/api/loans`
- 100% translation key parity between `frontend/src/i18n/en.json` and `frontend/src/i18n/mr.json`
- Multi-district coordinate resolution (`Pune`, `Nagpur`, `Kolhapur`), `GPS` mode isolation (`Amravati`), alias resolution (`Aurangabad → Chhatrapati Sambhajinagar`), and invalid district HTTP `400` validation

---

## 19. Future Scope

- IoT soil moisture and pH sensor integration for automated field telemetry updates
- Image-based leaf pest and disease detection within the Crop Advisory risk module
- Satellite NDVI crop health monitoring and automated sowing-calendar SMS/WhatsApp reminders
- Live e-NAM / AGMARKNET daily arrival synchronization across Maharashtra APMCs
- Voice-assisted Marathi interface for low-literacy field accessibility

---

## 20. Acknowledgements

- **Open-Meteo** for free, keyless meteorological and 7-day forecast APIs
- **Indian Council of Agricultural Research (ICAR)** and **FAO Irrigation & Drainage Paper 56** for crop nutrient and evapotranspiration standards
- **Ministry of Agriculture & Farmers Welfare / NABARD / MahaDBT** public documentation for PM-KISAN, PMFBY, Soil Health Card, PMKSY, and KCC interest subvention references
- **Department of Computer Engineering (Data Science), BRACT's Vishwakarma Institute of Technology, Pune** for academic guidance and support
