# 🛡️ FraudGuard — Intelligent UPI Financial Fraud Detection Platform

> **FraudGuard** helps financial compliance officers, fraud analysts, and risk teams detect and prevent UPI cybercrime in real time.
>
> Powered by an enterprise-grade **Two-Stage Transfer Learning & Dual-Ensemble Architecture** (LightGBM 60% + XGBoost 40%), it evaluates 40 interaction and telemetry features—including bank corridors, demographic pairing risk, TreeSHAP attributions, and Enterprise Hybrid Guardrails (Malware Circuit Breaker & Benign Liquidation Dampener).

---

## 📁 Project Architecture & Structure

The repository is organized into three primary modules:

```text
FraudGuard 2.0/
├── frontend/               # React 19 + Vite + Tailwind CSS User Interface
│   ├── src/                # Components, pages, hooks, and services
│   ├── public/             # Static assets and downloadable sample UPI datasets
│   ├── package.json        # Frontend scripts and NPM dependencies
│   └── vite.config.js      # Vite build configuration
│
├── backend/                # Python Flask REST API & Real-Time SSE Engine
│   ├── app.py              # Main Flask server, dual-ensemble scoring, SSE streaming, SQLite WAL
│   ├── final_upi_fraud_model.joblib # Production model artifact (LightGBM + XGBoost + Global Prior)
│   ├── fraud_threshold.txt # Decision threshold configuration (0.50)
│   ├── requirements.txt    # Python dependencies (Flask, LightGBM, XGBoost, SHAP, etc.)
│   ├── fraudguard.db       # Persistent SQLite database (WAL mode)
│   └── Procfile            # Cloud deployment manifest
│
└── ml_model/               # Machine Learning Research, Training & Adversarial Suites
    ├── models/
    │   └── final_upi_fraud_model.joblib # Production ensemble bundle
    ├── train_model.ipynb   # Complete Two-Stage Transfer & Ensembled training pipeline
    ├── run_custom_stress_test.py        # 5-scenario stress tests & TreeSHAP attributions
    ├── run_redteam_adversarial_test.py  # Red-team attacks (Digital arrest, AnyDesk, Smurfing)
    ├── test_transactions.csv            # 20-row sample UPI testing dataset
    └── data/                            # Curated global & Indian UPI datasets
```

---

## ⚡ Core Capabilities

- **Dual-Ensemble UPI Scoring:** Evaluates transactions with sub-25ms latency using a blended ensemble of LightGBM (60%) and XGBoost (40%) trained on real Indian UPI transaction logs.
- **Two-Stage Transfer Learning:** Extracts ledger anomaly representations from global benchmarks (PaySim/ULB) via Step 1 `global_ledger_prior` feature stacking.
- **Enterprise Hybrid Guardrails:**
  - *Malware Circuit Breaker:* Flags active AnyDesk/TeamViewer remote screen-sharing tools instantly to Critical Risk (floor 0.85).
  - *Benign Liquidation Dampener:* Differentiates authorized daytime rent/utility zero-balance liquidations from malicious account drainage.
- **4-Tier Cost-Utility Decision Matrix:**
  - `< 0.02`: **LOW RISK** → Auto-Approve (Zero friction)
  - `0.02 – 0.20`: **MEDIUM RISK** → 2FA Challenge (Biometric/OTP Prompt)
  - `0.20 – 0.70`: **HIGH RISK** → Manual Review Queue (Hold)
  - `≥ 0.70`: **CRITICAL RISK** → Decline & Freeze (Immediate Interdiction)
- **TreeSHAP Attributions:** Instant feature importance attribution for every evaluated transaction.
- **Live SSE Telemetry:** Server-Sent Events stream live transactions, forensic cases, and timeline metrics straight to the interactive dashboard.
- **Forensic Drawer & Investigation:** Full case management with status transitions (`Under Investigation`, `Under Review`, `Resolved - Fraud`, `Cleared`).
- **Batch CSV Analysis:** Drag-and-drop CSV batch upload with instant risk breakdowns and downloadable UPI templates.
- **Adaptive Glassmorphic UI:** Clean, modern interface supporting both Light and Dark themes.

---

## 🚀 Quick Start

### 1. Prerequisites
- **Node.js** (v18+ recommended)
- **Python** (v3.10+ recommended)

### 2. Backend Setup
```bash
cd backend
pip install -r requirements.txt
python app.py
```
*Backend runs on `http://localhost:5000`*

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
*Frontend runs on `http://localhost:5173`*

### 4. Stress Testing & Adversarial Evaluation
```bash
python ml_model/run_custom_stress_test.py
python ml_model/run_redteam_adversarial_test.py
```

---

## 🛠️ Tech Stack

- **Frontend:** React 19, Vite, TailwindCSS, Lucide Icons
- **Backend:** Python 3.13, Flask 3.x, Gunicorn, Server-Sent Events (SSE), SQLite WAL
- **Machine Learning:** LightGBM, XGBoost, SHAP (TreeSHAP), Scikit-Learn, Pandas, NumPy, Joblib
