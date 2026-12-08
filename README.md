# KRISHIVED — AI for Sustainable Agriculture

An end-to-end, Explainable AI-based Agricultural Decision Support System (ADSS) for regional farmers, supporting **English** and **Marathi (मराठी)**.

## Architecture
- **`backend/` (FastAPI + scikit-learn + ICAR/FAO-56 Engines)**
  - `app/ml/dataset_builder.py` — 2,200-sample, 22-crop recommendation dataset + ICAR/FAO-56 `crop_knowledge.json` + 12,672-row `apmc_mandi_prices.csv`.
  - `app/ml/train_crop_model.py` — Trains & compares Logistic Regression, Decision Tree, SVM, and Random Forest (`rf_crop_model.joblib`).
  - `app/ml/train_price_model.py` — Quantile Gradient Boosting time-series price range forecaster (`price_quantile_forecaster.joblib`).
  - `app/ml/xai_explainer.py` — Exact Tree-path SHAP feature contributions + bilingual agronomic rationale.
  - `app/engines/weather.py` — Keyless Open-Meteo real-time + 7-day forecast (plus optional OpenWeatherMap & regional climatology fallback).
  - `app/engines/hydrology.py` — FAO-56 Penman-Monteith `ETo` & `ETc = ETo * Kc`, daily/weekly Liters/acre, irrigation planner, and conservation tips.
  - `app/engines/fertilizer.py` — ICAR NPK gap stoichiometry (`Urea 46-0-0`, `DAP 18-46-0`, `MOP 0-0-60`), split stages, organic alternatives, and Smart Weather Alert.
  - `app/engines/market.py` — Haversine nearest APMC mandi lookup, historical trends, ML price range forecast, Gross Revenue Range (explicitly omitting Net Profit).
- **`frontend/` (React + Vite + Recharts + Bilingual i18n)**
  - Persistent `AppContext` ensuring real-time Marathi ↔ English toggle preserves all inputs, filters, and active crop advisories.

## Quick Start
### 1. Backend
```powershell
cd backend
..\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

### 2. Frontend
```powershell
cd frontend
npm run dev
```
Open http://localhost:5173

## Optional Environment Variables (`backend/.env`)
```env
KRISHIVED_WEATHER_PROVIDER=open-meteo
KRISHIVED_OPENWEATHER_API_KEY=
KRISHIVED_AGMARKNET_API_KEY=
```
