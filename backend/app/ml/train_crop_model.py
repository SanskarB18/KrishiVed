"""
Trains and evaluates 4 ML classifiers (Logistic Regression, Decision Tree, SVM, Random Forest)
on the 2,200-sample, 22-crop dataset and persists the winning Random Forest model + metrics.
"""

from __future__ import annotations

import json
from pathlib import Path

import joblib
import pandas as pd
from sklearn.calibration import CalibratedClassifierCV
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, classification_report
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC
from sklearn.tree import DecisionTreeClassifier

BASE_DIR = Path(__file__).resolve().parent
DATA_PATH = BASE_DIR.parent / "data" / "crop_recommendation.csv"
ARTIFACTS_DIR = BASE_DIR / "artifacts"
FEATURES = ["N", "P", "K", "temperature", "humidity", "ph", "rainfall"]


def train_and_save() -> dict:
    if not DATA_PATH.exists():
        from app.ml.dataset_builder import main as build_datasets
        build_datasets()

    df = pd.read_csv(DATA_PATH)
    X = df[FEATURES]
    y = df["label"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    candidates = {
        "Logistic Regression": Pipeline([
            ("scaler", StandardScaler()),
            ("clf", LogisticRegression(max_iter=2000, random_state=42)),
        ]),
        "Decision Tree": DecisionTreeClassifier(max_depth=16, random_state=42),
        "SVM (RBF)": Pipeline([
            ("scaler", StandardScaler()),
            ("clf", CalibratedClassifierCV(SVC(kernel="rbf", random_state=42), cv=3)),
        ]),
        "Random Forest": RandomForestClassifier(
            n_estimators=220, max_depth=18, min_samples_leaf=2, random_state=42, n_jobs=-1
        ),
    }

    comparison = {}
    trained_models = {}
    for name, model in candidates.items():
        model.fit(X_train, y_train)
        preds = model.predict(X_test)
        acc = float(accuracy_score(y_test, preds))
        cv = float(cross_val_score(model, X, y, cv=5, scoring="accuracy").mean())
        comparison[name] = {
            "test_accuracy": round(acc * 100, 2),
            "cv_5fold_accuracy": round(cv * 100, 2),
        }
        trained_models[name] = model

    rf_model = trained_models["Random Forest"]
    rf_preds = rf_model.predict(X_test)
    report = classification_report(y_test, rf_preds, output_dict=True)

    # Precompute class-wise feature means from training data for XAI baseline comparison
    feature_means = df.groupby("label")[FEATURES].mean().round(2).to_dict(orient="index")
    global_means = df[FEATURES].mean().round(2).to_dict()

    ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)
    joblib.dump(rf_model, ARTIFACTS_DIR / "rf_crop_model.joblib")

    metrics_payload = {
        "dataset_samples": int(len(df)),
        "num_crops": int(y.nunique()),
        "features": FEATURES,
        "selected_model": "Random Forest",
        "model_comparison": comparison,
        "rf_macro_f1": round(report["macro avg"]["f1-score"] * 100, 2),
        "feature_importances": {
            feat: round(float(imp), 4) for feat, imp in zip(FEATURES, rf_model.feature_importances_)
        },
        "class_feature_means": feature_means,
        "global_feature_means": global_means,
    }
    with open(ARTIFACTS_DIR / "crop_model_metrics.json", "w", encoding="utf-8") as f:
        json.dump(metrics_payload, f, indent=2)

    return metrics_payload


if __name__ == "__main__":
    res = train_and_save()
    print(json.dumps(res["model_comparison"], indent=2))
