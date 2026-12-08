"""
Trains quantile Gradient Boosting time-series forecasting models on the APMC Mandi Price Dataset
to forecast future modal price ranges (lower 15th percentile, median, upper 85th percentile)
per crop and regional mandi.
"""

from __future__ import annotations

import json
import math
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.metrics import mean_absolute_percentage_error
from sklearn.preprocessing import OrdinalEncoder

BASE_DIR = Path(__file__).resolve().parent
DATA_PATH = BASE_DIR.parent / "data" / "apmc_mandi_prices.csv"
ARTIFACTS_DIR = BASE_DIR / "artifacts"


def _build_features(df: pd.DataFrame) -> pd.DataFrame:
    df = df.sort_values(["crop", "mandi_id", "date"]).copy()
    dt = pd.to_datetime(df["date"])
    df["month"] = dt.dt.month
    df["time_idx"] = (dt.dt.year - 2024) * 12 + (dt.dt.month - 1)
    df["month_sin"] = np.sin(2 * np.pi * df["month"] / 12.0)
    df["month_cos"] = np.cos(2 * np.pi * df["month"] / 12.0)

    grouped = df.groupby(["crop", "mandi_id"])["modal_price"]
    df["lag_1"] = grouped.shift(1)
    df["lag_3"] = grouped.shift(3)
    df["lag_12"] = grouped.shift(12)
    df["roll_3"] = grouped.transform(lambda s: s.shift(1).rolling(3, min_periods=1).mean())
    df = df.dropna(subset=["lag_1", "lag_3", "lag_12", "roll_3"]).reset_index(drop=True)
    return df


def train_and_save() -> dict:
    if not DATA_PATH.exists():
        from app.ml.dataset_builder import main as build_datasets
        build_datasets()

    raw_df = pd.read_csv(DATA_PATH)
    df = _build_features(raw_df)

    encoder = OrdinalEncoder(handle_unknown="use_encoded_value", unknown_value=-1)
    cat_cols = encoder.fit_transform(df[["crop", "mandi_id"]])
    df["crop_enc"] = cat_cols[:, 0]
    df["mandi_enc"] = cat_cols[:, 1]

    feature_cols = [
        "crop_enc",
        "mandi_enc",
        "time_idx",
        "month_sin",
        "month_cos",
        "lag_1",
        "lag_3",
        "lag_12",
        "roll_3",
    ]

    # Temporal split: train on months < 30, evaluate on last 6 months
    train_mask = df["time_idx"] < 30
    X_train, y_train = df.loc[train_mask, feature_cols], df.loc[train_mask, "modal_price"]
    X_test, y_test = df.loc[~train_mask, feature_cols], df.loc[~train_mask, "modal_price"]

    models = {}
    for label, alpha in [("low", 0.15), ("median", 0.50), ("high", 0.85)]:
        gbr = GradientBoostingRegressor(
            loss="quantile",
            alpha=alpha,
            n_estimators=140,
            max_depth=4,
            learning_rate=0.06,
            random_state=42,
        )
        gbr.fit(X_train, y_train)
        models[label] = gbr

    med_preds = models["median"].predict(X_test)
    mape = float(mean_absolute_percentage_error(y_test, med_preds) * 100)

    ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)
    joblib.dump(
        {"models": models, "encoder": encoder, "feature_cols": feature_cols},
        ARTIFACTS_DIR / "price_quantile_forecaster.joblib",
    )

    metrics = {
        "rows_trained": int(len(X_train)),
        "rows_evaluated": int(len(X_test)),
        "test_mape_pct": round(mape, 2),
        "quantiles": [0.15, 0.50, 0.85],
    }
    with open(ARTIFACTS_DIR / "price_model_metrics.json", "w", encoding="utf-8") as f:
        json.dump(metrics, f, indent=2)
    return metrics


if __name__ == "__main__":
    print(json.dumps(train_and_save(), indent=2))
