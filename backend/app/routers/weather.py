from __future__ import annotations

from typing import Optional
from fastapi import APIRouter, Query

from app.engines.weather import fetch_weather, load_mandis

router = APIRouter(prefix="/api/weather", tags=["Weather"])


@router.get("/districts")
def list_districts():
    mandis = load_mandis()
    return {
        "districts": [
            {
                "id": m["id"],
                "district": m["district"],
                "district_mr": m["district_mr"],
                "state": m["state"],
                "lat": m["lat"],
                "lon": m["lon"],
                "default_soil": m["default_soil"],
                "seasonal_rainfall_mm": m["seasonal_rainfall_mm"],
            }
            for m in mandis
        ]
    }


@router.get("/current")
async def get_current_weather(
    district: Optional[str] = Query(default=None),
    lat: Optional[float] = Query(default=None),
    lon: Optional[float] = Query(default=None),
    season: str = Query(default="Kharif"),
):
    return await fetch_weather(district=district, latitude=lat, longitude=lon, season=season)
