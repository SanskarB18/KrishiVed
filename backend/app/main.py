from __future__ import annotations

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.engines.market import _get_forecaster, _get_price_df
from app.engines.recommender import get_crop_knowledge, get_rf_model
from app.routers.advisory import router as advisory_router
from app.routers.policies import loans_router, schemes_router
from app.routers.recommend import router as recommend_router
from app.routers.weather import router as weather_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Ensure datasets & trained ML artifacts are loaded/ready on startup
    get_crop_knowledge()
    get_rf_model()
    _get_price_df()
    _get_forecaster()
    yield


app = FastAPI(
    title=settings.app_name,
    version="1.0.0",
    description="Explainable AI-based Agricultural Decision Support System (ADSS)",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(weather_router)
app.include_router(recommend_router)
app.include_router(advisory_router)
app.include_router(schemes_router)
app.include_router(loans_router)


@app.get("/api/health")
def health():
    return {"status": "ok", "service": settings.app_name}
