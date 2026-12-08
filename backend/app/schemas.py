from __future__ import annotations

from typing import Literal, Optional
from pydantic import BaseModel, Field


class BilingualText(BaseModel):
    en: str
    mr: str


class FarmerInput(BaseModel):
    # Location & Weather (Auto or Manual)
    district: str = Field(default="Pune")
    latitude: Optional[float] = Field(default=18.5204)
    longitude: Optional[float] = Field(default=73.8567)
    temperature: float = Field(default=27.5, ge=-5, le=55)
    humidity: float = Field(default=72.0, ge=5, le=100)
    rainfall_mm: float = Field(default=580.0, ge=0, le=4000, description="Effective seasonal rainfall (mm)")
    current_rain_mm: float = Field(default=4.0, ge=0, le=500, description="Recent/current 24h precipitation (mm)")
    wind_speed_kmh: float = Field(default=11.5, ge=0, le=150)
    pressure_hpa: float = Field(default=1009.0, ge=850, le=1085)
    cloud_cover_pct: float = Field(default=48.0, ge=0, le=100)
    weather_condition: str = Field(default="Partly Cloudy")
    rain_expected_window: Optional[str] = Field(default="3–5 days")
    rain_probability_next_5d: float = Field(default=68.0, ge=0, le=100)
    forecast_rain_mm_5d: float = Field(default=28.0, ge=0, le=500)

    # Farm & Soil (Manual)
    land_area_acres: float = Field(default=2.0, gt=0, le=500)
    soil_type: str = Field(default="Medium Black")
    ph: float = Field(default=6.8, ge=3.5, le=9.5)
    nitrogen: float = Field(default=42.0, ge=0, le=300)
    phosphorus: float = Field(default=46.0, ge=0, le=200)
    potassium: float = Field(default=38.0, ge=0, le=300)
    water_availability: Literal["Low", "Moderate", "High"] = Field(default="Moderate")
    water_source: str = Field(default="Borewell & Rainfed")
    irrigation_method: Literal["Drip", "Sprinkler", "Flood"] = Field(default="Drip")
    season: Literal["Kharif", "Rabi", "Summer", "Whole Year"] = Field(default="Kharif")
    budget_inr: Optional[float] = Field(default=35000.0, ge=0)


class CropRankCard(BaseModel):
    rank: int
    crop_key: str
    name: BilingualText
    suitability_pct: float
    ml_probability_pct: float
    context_score_pct: float
    revenue_min_inr: int
    revenue_max_inr: int
    water_mm_min: int
    water_mm_max: int
    duration_days_min: int
    duration_days_max: int
    fertilizer_cost_inr: int
    risk_level: BilingualText
    color: str
    short_reason: BilingualText


class RecommendResponse(BaseModel):
    top_crops: list[CropRankCard]
    model_info: dict
    weather_summary: dict
    input_echo: FarmerInput
