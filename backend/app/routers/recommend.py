from __future__ import annotations

from fastapi import APIRouter

from app.engines.recommender import get_model_metrics, recommend_top_5
from app.schemas import FarmerInput, RecommendResponse

router = APIRouter(prefix="/api", tags=["Recommendation"])


@router.post("/recommend", response_model=RecommendResponse)
def recommend_crops(payload: FarmerInput):
    result = recommend_top_5(payload.model_dump())
    return {
        **result,
        "input_echo": payload,
    }


@router.get("/model-metrics")
def model_metrics():
    return get_model_metrics()
