"""Regression tests for FraudGuard scoring pipeline, guardrails, and API endpoints."""

import sys
from pathlib import Path

import pytest

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app import app, score_upi_transaction  # noqa: E402


@pytest.fixture()
def client():
    app.config["TESTING"] = True
    with app.test_client() as test_client:
        yield test_client


def test_health_endpoint(client):
    resp = client.get("/api/health")
    assert resp.status_code == 200
    data = resp.get_json()
    assert data["status"] == "healthy"
    assert data["model_loaded"] is True


def test_model_info_endpoint(client):
    resp = client.get("/api/model-info")
    assert resp.status_code == 200
    data = resp.get_json()
    assert data["success"] is True
    assert data["n_features"] == 40


def test_clean_routine_transaction_low_risk(client):
    payload = {
        "amount": 450,
        "oldbalanceOrg": 25000,
        "newbalanceOrig": 24550,
        "oldbalanceDest": 5000,
        "newbalanceDest": 5450,
        "transaction_type": "P2M",
        "merchant_category": "Grocery",
        "sender_bank": "SBI",
        "receiver_bank": "SBI",
        "hour": 14,
        "ip_risk_score": 10,
        "velocity_10min": 1,
        "remote_access_flag": 0,
        "mule_account_link": 0,
        "failed_attempts": 0,
    }
    resp = client.post("/api/predict", json=payload)
    assert resp.status_code == 200
    data = resp.get_json()
    assert data["success"] is True
    assert data["risk_tier"] == "LOW RISK"
    assert data["fraud_probability"] < 0.02


def test_malware_circuit_breaker_guardrail():
    scored = score_upi_transaction(
        {
            "amount": 1500,
            "oldbalanceOrg": 50000,
            "newbalanceOrig": 48500,
            "hour": 14,
            "remote_access_flag": 1,
            "ip_risk_score": 10,
            "velocity_10min": 1,
        },
        compute_shap=False,
    )
    assert scored["final_prob"] >= 0.85
    assert scored["tier"] == "CRITICAL RISK"
    assert any("remote screen-sharing" in g.lower() for g in scored["applied_guardrails"])


def test_benign_liquidation_dampener_guardrail():
    scored = score_upi_transaction(
        {
            "amount": 10000,
            "oldbalanceOrg": 10000,
            "newbalanceOrig": 0,
            "oldbalanceDest": 5000,
            "newbalanceDest": 15000,
            "transaction_type": "P2M",
            "merchant_category": "Utilities",
            "sender_bank": "HDFC",
            "receiver_bank": "HDFC",
            "sender_age_group": "26-35",
            "receiver_age_group": "26-35",
            "hour": 14,
            "ip_risk_score": 10,
            "velocity_10min": 1,
            "remote_access_flag": 0,
            "mule_account_link": 0,
            "failed_attempts": 0,
        },
        compute_shap=False,
    )
    assert scored["final_prob"] <= 0.015
    assert scored["tier"] == "LOW RISK"
    assert any("benign daytime balance liquidation" in g.lower() for g in scored["applied_guardrails"])


def test_predict_batch_endpoint(client):
    batch = [
        {"amount": 350, "oldbalanceOrg": 15000, "newbalanceOrig": 14650, "hour": 13, "remote_access_flag": 0},
        {"amount": 85000, "oldbalanceOrg": 85000, "newbalanceOrig": 0, "hour": 3, "remote_access_flag": 1},
    ]
    resp = client.post("/api/predict/batch", json=batch)
    assert resp.status_code == 200
    data = resp.get_json()
    assert data["success"] is True
    assert data["total_transactions"] == 2
    assert data["fraud_transactions"] >= 1
    assert data["fraud_transactions"] + data["legitimate_transactions"] == 2


def test_predict_empty_payload_returns_400(client):
    resp = client.post("/api/predict", json={})
    assert resp.status_code == 400
    assert resp.get_json()["success"] is False
