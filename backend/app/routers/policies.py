from __future__ import annotations

import json
from pathlib import Path
from fastapi import APIRouter

DATA_DIR = Path(__file__).resolve().parent.parent / "data"

schemes_router = APIRouter(prefix="/api/schemes", tags=["Government Schemes"])
loans_router = APIRouter(prefix="/api/loans", tags=["Agricultural Loans"])


@schemes_router.get("")
def list_schemes():
    with open(DATA_DIR / "schemes.json", "r", encoding="utf-8") as f:
        return {"schemes": json.load(f)}


@loans_router.get("")
def get_loan_procedures():
    with open(DATA_DIR / "loans.json", "r", encoding="utf-8") as f:
        return json.load(f)
