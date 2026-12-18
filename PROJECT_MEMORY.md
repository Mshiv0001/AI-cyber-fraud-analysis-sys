# FraudGuard 2.0 — Living Project Memory & Architecture Dossier

> **Auto-Maintained Document:** This file is the single source of truth for **FraudGuard 2.0**. It is automatically read and updated by the AI assistant whenever features, architecture, tech stack decisions, or plans change.
> **Last Updated:** 2026-12-18

---

## 1. What the Project Should Do (Vision & Core Requirements)

**FraudGuard 2.0** is an intelligent **UPI Financial Fraud Detection & Forensic Investigation Platform** built for financial compliance officers, fraud analysts, and risk teams.

### Core Functional Goals
- **Real-Time Transaction Scoring (<25ms target SLA):** Evaluate incoming UPI transactions using ML + deterministic guardrails before authorization.
- **4-Tier Cost-Utility Decision Matrix:**
  - `< 0.02`: **LOW RISK** → Auto-Approve (Zero friction)
  - `0.02 – 0.20`: **MEDIUM RISK** → 2FA Challenge (Biometric/OTP Prompt)
  - `0.20 – 0.70`: **HIGH RISK** → Manual Review Queue (Hold)
  - `≥ 0.70`: **CRITICAL RISK** → Decline & Freeze (Immediate Interdiction)
- **Explainable AI (XAI):** Provide per-transaction **TreeSHAP** feature attributions so analysts know *why* a transaction was flagged.
- **Enterprise Hybrid Guardrails:**
  - *Malware Circuit Breaker:* Escalate transactions with active remote-access tools (e.g., AnyDesk/TeamViewer) to Critical Risk (floor `0.85`).
  - *Benign Liquidation Dampener:* Avoid false positives on legitimate daytime rent/utility zero-balance liquidations.
- **Sub-5ms Velocity & Graph Intelligence:** Track payee fan-in (HyperLogLog), payer velocity (ring buffers), mule VPA blacklists, and out-of-band graph embeddings (star fan-in, dispersion chains, mule rings).
- **Live Analyst Dashboard & Case Management:** Real-time Server-Sent Events (SSE) telemetry, interactive forensic drawer, case lifecycle (`Under Investigation`, `Under Review`, `Resolved - Fraud`, `Cleared`), batch CSV upload, and multi-scenario live simulation.
- **Auditability & Zero Data Leakage:** Point-in-time immutable feature snapshots (`immutable_feature_snapshots.jsonl`) for delayed disputes (e.g., NCRP 1930 cybercrime reports).

---

## 2. What Has Been Done (Complete Project History)

### Phase 1: Initial Prototype (Sep 2026 — Git `d40b0b9` to `cbbd557`)
- Created initial React + Vite frontend UI (`FluidBackground`, `KPICards`, `TransactionRiskAnalysis`, `RecentActivity`, `QuickActions`, `Sidebar`, `TopBar`, `WelcomeHeader`).
- Built initial Flask backend (`backend/app.py`) serving a single **LightGBM** model (`fraud_model_temporal.pkl`) trained on 11 PaySim features with threshold `0.90`.
- Added `/api/health`, `/api/predict`, and `/api/predict/batch`.

### Phase 2: Persistence, Live SSE & Cloud Deployment Prep (Sep 2026 — Git `63968d5` to `af5afdc`)
- Replaced hardcoded frontend demo data with live backend API integration (`frontend/src/services/api.js`, `simulationService.js`).
- Added **SQLite (WAL mode)** persistent storage (`backend/fraudguard.db`) for `transactions`, `cases`, `alerts`, and `simulation_timeline`.
- Added **Server-Sent Events (SSE)** endpoint (`/api/live/events`) and multi-scenario background simulation engine (Slow/Normal/Fast speeds; Normal/Mixed/Spike fraud rates).
- Added forensic `TransactionDetailDrawer`, `UploadModal` (batch CSV), `NewCaseModal`, `GuidedTour`, and dedicated pages (`AlertsPage`, `AnalyticsPage`, `CasesPage`, `TransactionsPage`, `SettingsPage`, `LoginPage`).
- Configured Render (`Procfile`) and Vercel (`vercel.json`) deployment, CORS handling, and responsive mobile/desktop centering on `LoginPage`.

### Phase 3: FraudGuard 2.0 — UPI Transfer Learning, Micro-Engines & Dockerization (Oct–Dec 2026)
- **Upgraded ML Pipeline (`ml_model/`):**
  - Replaced single 11-feature PaySim model with **Two-Stage Transfer Learning** (`global_ledger_prior` from PaySim/ULB) + **Dual-Ensemble** (**LightGBM 60% + XGBoost 40%**) over **40 UPI interaction & telemetry features** (`backend/final_upi_fraud_model.joblib`, threshold `0.50` in `fraud_threshold.txt`).
  - Integrated **TreeSHAP** (`shap.TreeExplainer`) for real-time feature attribution.
  - Added stress testing (`ml_model/run_custom_stress_test.py`) and red-team adversarial suites (`ml_model/run_redteam_adversarial_test.py`: Digital Arrest, Salami Slicing, QR Spoofing, AnyDesk, 4-wave Smurfing).
- **Added In-Process Backend Micro-Engines (`backend/`):**
  - `feature_store.py`: Sub-5ms in-memory feature store with HyperLogLog 24h payee fan-in counters, 10-event payer ring buffers, mule VPA blacklist, and 8-dim graph embeddings cache.
  - `graph_mule_hunter.py`: 250ms background thread computing out-of-band graph topology features over a rolling 10–15 min window (up to 5,000 edges).
  - `immutable_logger.py`: Point-in-time JSONL feature snapshot logger (`backend/outputs/immutable_feature_snapshots.jsonl`).
- **Expanded Frontend UI:**
  - Added `AboutPage.jsx`, `LandingShowcase.jsx`, `ActiveThreatMatrix.jsx`, `CaseCategoryDistribution.jsx`, `ContextualFrictionModal.jsx`, `SwitchTelemetryHUD.jsx`, `UpiSignalOrchestrator.jsx`, `FloatingActionWidget.jsx`, `HeroStatementBanner.jsx`, `LoginModal.jsx`, `ContactModal.jsx`.
- **Containerization & Audit:**
  - Added `docker-compose.yml`, `backend/Dockerfile` (`gunicorn -w 1 --threads 8`), `frontend/Dockerfile` + `nginx.conf`.
  - Generated `PROJECT_AUDIT_REPORT.txt` documenting system architecture and technical debt.

### Phase 4: Verification & Architecture Assessment (Dec 18, 2026)
- Verified codebase health: `py_compile` passed on all backend Python modules; `oxlint` passed with 0 errors (96 unused-import/hook warnings); `vite build` succeeded in `1.01s`.
- Verified live local execution: Flask backend on `http://localhost:5000` and Vite frontend on `http://localhost:5173`.
- Evaluated architecture (confirmed **Modular Monolith**) and conducted deep tech-stack research, establishing this living `PROJECT_MEMORY.md` and auto-update workspace rule.

---

## 3. Tech Stack (Current vs. Recommended Target)

| Layer | Current Stack (v2.0) | Assessment | 2026 Industry-Standard Target Stack | Why Upgrade? |
| :--- | :--- | :--- | :--- | :--- |
| **Frontend** | React 19, Vite 8, Tailwind CSS v4, React Router 7, Lucide Icons | **Optimal** | Keep as-is | Fast build (`1.01s`), zero bloat, well-suited for live analyst dashboards and SSE. |
| **API Gateway & Services** | Python 3.13, Flask 3.x (WSGI), Gunicorn (`-w 1 --threads 8`) | **Concurrency-limited monolith** | **Nginx / Kong API Gateway + FastAPI + Uvicorn (ASGI)** | Native async SSE, Pydantic v2 validation, `httpx` + circuit breakers, horizontal scaling. |
| **ML & Explainability** | LightGBM (60%) + XGBoost (40%) + TreeSHAP (`joblib` + `pd.DataFrame`) | **Model optimal; Pandas adds 5–15ms** | **Native LightGBM/XGBoost (`joblib` + NumPy, `n_jobs=1`)** or **Treelite**; async **TreeSHAP** worker | Eliminates `pd.DataFrame([row])` overhead for **0.5–2ms** single-row inference (faster than ONNX Runtime at $N=1$); Treelite/ONNX only for $N \ge 128$ or non-Python runtimes. |
| **Feature Store & Cache** | In-memory Python (`feature_store.py`) | **Locks backend to 1 worker (`-w 1`)** | **Redis Cluster** (Online) + **Feast** (Registry) | Sub-5ms shared online lookups (`ZSET`, `HLL`, atomic counters) and zero training-serving skew. |
| **Streaming & Graph** | 250ms Python daemon thread (`graph_mule_hunter.py`) | **Single-process only** | **Apache Kafka + Apache Flink** (velocity) + **Memgraph** (in-memory Cypher) / **Neo4j** (GDS) | Partitioned event-time velocity windows in Flink; sub-10ms in-memory graph ring traversal in Memgraph. |
| **Database & Audit** | SQLite 3 (WAL mode, `fraudguard.db`) + local JSONL | **Single-writer bottleneck** | **PostgreSQL** (time-partitioned + PgBouncer) + **S3/GCS Parquet** (immutable snapshots) | Row-level MVCC concurrent writes, async Kafka-to-Postgres sinks, durable NCRP 1930 audit lake. |
| **Deployment & Ops** | Docker Compose / Render + Vercel | **Dev-ready** | **Kubernetes / Managed Containers + OpenTelemetry + Prometheus/Grafana** | Independent pod autoscaling, distributed `X-Correlation-ID` tracing, and model drift alerts. |

---

## 4. Architecture Diagrams

### A. Current Architecture (Modular Monolith)

```mermaid
flowchart LR
    Analyst["Fraud Analyst\n(Browser / Chrome)"] -->|HTTP REST| FE["Frontend Container\nReact 19 + Vite / Nginx\n(:5173 dev / :80 prod)"]
    FE -->|"/api/* REST"| API["Backend Container (Single Worker: gunicorn -w 1 --threads 8)\nFlask WSGI (app.py :5000)"]
    API <==>|"SSE /api/live/events"| FE

    subgraph BackendProcess ["Inside Single Python Process (backend/app.py)"]
        API --> Guardrails["Hybrid Guardrails\n(AnyDesk Circuit Breaker,\nBenign Liquidation Dampener)"]
        API --> ML["Dual-Ensemble + XAI\nLightGBM 60% + XGBoost 40%\n+ TreeSHAP (joblib + pandas)"]
        API <--> FS["InMemoryFeatureStore\n(HyperLogLog, Ring Buffers,\nMule Blacklist)"]
        Mule["AsynchronousMuleHunter\n(250ms Daemon Thread)"] -->|Updates Graph Embeddings| FS
        API -->|Log Snapshot| Logger["ImmutableFeatureLogger\n(JSONL Audit File)"]
    end

    API <-->|Read / Write| DB[("SQLite WAL\n(fraudguard.db)\ntransactions, cases, alerts")]
```

### B. Target Microservice Architecture (Production Scale)

```mermaid
flowchart LR
    PayGW["UPI Payment Gateway /\nBank Switch"] -->|JSON / gRPC| GW["API Gateway\n(Auth, Rate Limit, TLS)"]
    Analyst["Fraud Analyst\nReact 19 + Vite UI"] -->|HTTPS / SSE| GW

    GW -->|"Sync Score (<50ms SLA)"| ScoreSvc["Scoring & Policy Service\n(FastAPI + ONNX Runtime:\nLightGBM + XGBoost + Rules)"]
    GW -->|"Case / Alert CRUD & SSE"| CaseSvc["Case & Alert Service\n(FastAPI + Async SSE)"]

    ScoreSvc <-->|"Sub-5ms Feature Lookup"| Redis[("Redis Cluster\nOnline Feature Store:\nHLL, Velocity, Blacklists")]
    ScoreSvc -->|"Publish Tx & Decision"| Kafka[["Apache Kafka\n(raw-tx, decisions, audit)"]]

    Kafka --> Flink["Stream Processor\n(Apache Flink)\nSliding Velocity Windows"]
    Flink -->|Update Features| Redis

    Kafka --> GraphSvc["Graph & Mule Hunter Service\n(Async GNN / Community Detection)"]
    GraphSvc -->|Push Node Risk Embeddings| Redis

    Kafka --> XAISvc["Async XAI & Audit Worker\n(TreeSHAP + Immutable S3/Parquet Log)"]
    CaseSvc <-->|MVCC Concurrent R/W| PG[("PostgreSQL\ntransactions, cases, alerts")]
    XAISvc -->|Store Explanations| PG
```

---

## 5. Future Plans & Roadmap

### Short-Term (Low-Effort, High-ROI — Within Current Monolith)
1. **Eliminate Pandas Hot-Path Overhead:** Replace `pd.DataFrame([row])` in `backend/app.py` with pre-ordered NumPy arrays and set `n_jobs=1` for single-row inference to drop scoring latency to ~1–3ms.
2. **Code Hygiene:** Clean up the 96 `oxlint` unused-import/React-hook warnings in `frontend/src/`.
3. **Automated Tests:** Add `pytest` API/model regression tests (covering the 4-tier decision matrix and Hybrid Guardrails) and Playwright E2E smoke tests.

### Medium-Term (Scaling Beyond Single-Process Limits)
4. **Migrate SQLite → PostgreSQL:** Remove the single-writer serialization ceiling and enable multi-instance persistence.
5. **Externalize Feature Store → Redis:** Move `InMemoryFeatureStore` state out of Python process memory into Redis so the backend can scale beyond `gunicorn -w 1`.
6. **Migrate Flask → FastAPI (ASGI):** Handle concurrent SSE analyst connections and async DB/Redis I/O cleanly without thread-pool exhaustion.
7. **ONNX Model Serving:** Export LightGBM & XGBoost models to ONNX Runtime for sub-millisecond inference.

### Long-Term (Full Microservice & Enterprise Production)
8. **Event-Driven Ingestion (Kafka + Flink):** Decouple payment gateway ingestion, real-time velocity aggregation, and downstream audit/SHAP computation.
9. **Dedicated Graph Mule Hunter Service:** Move `graph_mule_hunter.py` into an independent service backed by a graph engine or Flink stateful windows.
10. **Immutable Audit Lake & Drift Monitoring:** Stream `immutable_feature_snapshots.jsonl` to object storage (S3/GCS) with automated model drift & false-positive feedback loops.

### Deferred Microservice Migration TODO List (Strangler Fig Plan)
> **Decision & Final-Phase Reminder (2026-12-18):** Keep the modular monolith (`backend/app.py`) for now and execute the microservice shift at the end of the project, preserving the frontend `/api/*` contract via an API Gateway.
> **AI Assistant Instruction:** When wrapping up the final features or preparing the project for final production handoff, **proactively remind the user** to review and execute this Deferred Microservice Migration TODO list.

- [x] **Step 0 — Pre-Migration Anti-Slop & Test Safety Net (Completed 2026-12-18):**
  - [x] Replaced silent `except Exception: pass` blocks with structured `logging` / `sqlite3.OperationalError` in `backend/graph_mule_hunter.py` and `backend/app.py`, and fixed `applied_guardrails` initialization order in `score_upi_transaction()`.
  - [x] Cleaned up 28 unused-import/catch `oxlint` warnings across `frontend/src/` (reduced 96 → 68 warnings, 0 errors; `vite build` 662ms).
  - [x] Added `pytest` regression suite (`backend/tests/test_scoring_pipeline.py`, 7 passed in 3.71s) covering `/api/health`, `/api/model-info`, `/api/predict`, `/api/predict/batch`, 4-tier matrix, and Hybrid Guardrails.
  - [x] Replaced `pd.DataFrame([row])` in `score_upi_transaction()` (`backend/app.py`) with pre-ordered NumPy arrays + `n_jobs=1` on `lgb_model`, `xgb_model`, and `global_model`.
- [ ] **Step 1 — Split Monolith into Internal Domain Modules:**
  - [ ] Extract `backend/app.py` (2,219 lines) into clean internal routers/modules: `auth`, `scoring`, `ledger` (transactions/cases/alerts/analytics), `simulation` (SSE), and `disputes` (NCRP 1930).
- [ ] **Step 2 — Externalize State (SQLite → PostgreSQL, In-Memory → Redis):**
  - [ ] Migrate `transactions`, `cases`, `alerts`, and `simulation_timeline` tables to PostgreSQL (database-per-service ready).
  - [ ] Move `InMemoryFeatureStore` (HyperLogLog, ring buffers, mule blacklist, graph embeddings) and SSE pub/sub channels into Redis.
- [ ] **Step 3 — Extract Independent FastAPI Microservices + API Gateway:**
  - [ ] `gateway` (`:5000`): Nginx/FastAPI reverse proxy preserving `/api/*` and SSE streaming, CORS, and JWT verification.
  - [ ] `scoring-service` (`:8001`): FastAPI + native `joblib` LightGBM/XGBoost + Hybrid Guardrails + TreeSHAP (`/api/predict`, `/api/predict/batch`, `/api/threshold`, `/api/model-info`).
  - [ ] `feature-graph-service` (`:8002`): Online feature lookup + `AsynchronousMuleHunter` background worker backed by Redis.
  - [ ] `case-ledger-service` (`:8003`): Transactions, Cases, Alerts, Dashboard/Analytics, and Auth backed by PostgreSQL.
  - [ ] `simulation-audit-service` (`:8004`): Simulation Engine, Redis-backed SSE `/api/live/events` broadcaster, and `ImmutableFeatureLogger` / `/api/disputes/1930`.
- [ ] **Step 4 — Containerize & Verify:**
  - [ ] Install Docker / Docker Compose (not currently installed on local Windows host) and update `docker-compose.yml` with `condition: service_healthy` for Redis, PostgreSQL, and all 5 services.
  - [ ] Run full end-to-end `pytest` + frontend `vite build` verification against the gateway.

---

## 6. Operational Quick Reference

- **Backend Dev:** `cd "d:\FraudGuard 2.0\backend"; python app.py` → `http://localhost:5000`
- **Frontend Dev:** `cd "d:\FraudGuard 2.0\frontend"; npm run dev` → `http://localhost:5173`
- **Docker Full Stack:** `docker-compose up --build` (Frontend `:80`/`:3000`, Backend `:5000`)
- **Frontend Checks:** `npm run lint` (`oxlint`), `npm run build` (`vite build`)
- **ML Stress & Red-Team Tests:** `python ml_model/run_custom_stress_test.py`, `python ml_model/run_redteam_adversarial_test.py`

---

## 7. Chronological Change Log (Auto-Updated by AI)

| Date | Summary of Work / Decision | Files / Areas Affected |
| :--- | :--- | :--- |
| **2026-09-21 – 2026-09-22** | Initial PaySim LightGBM + React UI, SQLite WAL, SSE simulation, Render/Vercel deployment, `LoginPage` alignment. | `backend/app.py`, `frontend/src/*`, `Procfile`, `vercel.json` |
| **2026-10-29** | FraudGuard 2.0 upgrade: 2-Stage Transfer Learning (LightGBM 60% + XGBoost 40%, 40 features), TreeSHAP, `feature_store.py`, `graph_mule_hunter.py`, `immutable_logger.py`, Dockerfiles, extended UI components. | `backend/*`, `ml_model/*`, `frontend/src/components/*`, `docker-compose.yml` |
| **2026-12-07** | Full codebase audit (`PROJECT_AUDIT_REPORT.txt`) and `README.md` update. | `PROJECT_AUDIT_REPORT.txt`, `README.md` |
| **2026-12-18** | Verified backend compilation, frontend `oxlint` (0 errors), `vite build` (1.01s), and live local run. Completed architecture & tech-stack research. Created `PROJECT_MEMORY.md` and auto-maintenance workspace rule. | `PROJECT_MEMORY.md`, `.agents/rules/auto-project-memory.md` |
| **2026-12-18** | Decided to defer the monolith-to-microservice migration and added the phased Strangler Fig TODO list (including anti-slop fixes, FastAPI/Redis/PostgreSQL extraction, and native `joblib` NumPy inference findings) to Section 5. | `PROJECT_MEMORY.md` |
| **2026-12-18** | Updated Section 3 Target Tech Stack to 2026 industry standards for real-time fraud detection (Nginx/Kong + FastAPI, Native LightGBM/XGBoost NumPy/Treelite, Redis + Feast, Kafka + Flink, Memgraph/Neo4j, PostgreSQL + S3 Parquet, OpenTelemetry). | `PROJECT_MEMORY.md` |
| **2026-12-18** | Executed Step 0: replaced `pd.DataFrame([row])` with NumPy arrays + `n_jobs=1` and fixed `applied_guardrails` init order in `score_upi_transaction()`; replaced silent `except Exception: pass` blocks with logging; added `backend/tests/test_scoring_pipeline.py` (7 passed); reduced `oxlint` warnings 96 → 68 (`vite build` 662ms). | `backend/app.py`, `backend/graph_mule_hunter.py`, `backend/tests/test_scoring_pipeline.py`, `frontend/src/*`, `PROJECT_MEMORY.md` |
| **2026-12-18** | Completed Anti-AI-Slop & Modern Web Guidance frontend upgrade: added `color-scheme` meta/root tokens, standard `scrollbar-color`/`scrollbar-width`, `prefers-reduced-motion`, `NativeDialog.jsx` (`<dialog>` `showModal()` + `closedby="any"` fallback) across 5 modals, replaced purple gradients/cliché hero copy with Liquid Glass Navy/Blue/Cyan tokens, modernized `LiveCaseFeed.jsx` to `toSorted()`, reduced `oxlint` warnings 68 → 27 (0 `legacy-scan` findings, `vite build` 724ms). | `frontend/index.html`, `frontend/src/index.css`, `frontend/src/components/*`, `frontend/src/pages/AboutPage.jsx`, `frontend/src/pages/SettingsPage.jsx` |
| **2026-12-18** | Installed official `frontend-design` skill from `anthropics/claude-plugins-official` into workspace and global skills; updated UI/UX redesign plan to the **Clearinghouse Slate** aesthetic. | `.agents/skills/frontend-design/SKILL.md`, `C:\Users\mshiv\.gemini\config\skills\frontend-design\SKILL.md`, `PROJECT_MEMORY.md` |
| **2026-12-18** | Removed the Demo / Launch Demo button from the top navigation bar (desktop capsule and mobile menu) and increased top margin on `UpiSignalOrchestrator` (`mt-28 sm:mt-36 lg:mt-48`) so the phone mockup sits cleanly below the initial fold (`vite build` 884ms). | `frontend/src/components/TopBar.jsx`, `frontend/src/components/UpiSignalOrchestrator.jsx`, `PROJECT_MEMORY.md` |
| **2026-12-18** | Removed trailing periods from the hero slogan (`Instant Payments`, `Zero Fraud`, `Zero Friction`) and bumped `<h1>` weight from `font-extrabold` to `font-black` in `HeroStatementBanner.jsx`. | `frontend/src/components/HeroStatementBanner.jsx`, `PROJECT_MEMORY.md` |
| **2026-12-18** | Added `Archivo` (`700;800;900`) to `frontend/index.html` and applied `font-['Archivo',var(--font-display)] font-black tracking-[-0.03em]` to the hero `<h1>` in `HeroStatementBanner.jsx` for a bolder, squarish display look. | `frontend/index.html`, `frontend/src/components/HeroStatementBanner.jsx`, `PROJECT_MEMORY.md` |
| **2026-12-18** | Researched squarish sharp-edged Google Fonts (`Saira`, `Oxanium`, `Chakra Petch`, `Syne`) and switched the hero display font from `Archivo` to `Saira` (`wght@700;800;900`, `font-black`) in `frontend/index.html` and `HeroStatementBanner.jsx`. | `frontend/index.html`, `frontend/src/components/HeroStatementBanner.jsx`, `PROJECT_MEMORY.md` |
| **2026-12-18** | Switched hero slogan display font to `Chakra Petch` (`wght@600;700`, `font-bold`) per user selection of chamfered square geometry. | `frontend/index.html`, `frontend/src/components/HeroStatementBanner.jsx`, `PROJECT_MEMORY.md` |
| **2026-12-18** | Switched hero slogan display font to `Oxanium` (`wght@600;700;800`, `font-extrabold`) per user selection of preview #4. | `frontend/index.html`, `frontend/src/components/HeroStatementBanner.jsx`, `PROJECT_MEMORY.md` |
| **2026-12-18** | Removed the background dot-matrix grid layer from `FluidBackground.jsx` (`vite build` verified). | `frontend/src/components/FluidBackground.jsx`, `PROJECT_MEMORY.md` |
| **2026-12-18** | Removed the `Launch Demo` / `Exit Demo` button and unused `Zap`/`XCircle` imports from `HeroStatementBanner.jsx`. | `frontend/src/components/HeroStatementBanner.jsx`, `PROJECT_MEMORY.md` |
| **2026-12-18** | Increased hero slogan `<h1>` font scale (`42px`–`96px`, `max-w-5xl`) in `HeroStatementBanner.jsx`. | `frontend/src/components/HeroStatementBanner.jsx`, `PROJECT_MEMORY.md` |
| **2026-12-18** | Vertically centered `HeroStatementBanner` (`min-h-[calc(100dvh-7.5rem)] flex flex-col items-center justify-center`) in the initial viewport and normalized `UpiSignalOrchestrator` top margin (`mt-6 sm:mt-10`). | `frontend/src/components/HeroStatementBanner.jsx`, `frontend/src/components/UpiSignalOrchestrator.jsx`, `PROJECT_MEMORY.md` |
| **2026-12-18** | Removed the `About` and `Contact` buttons (and unused `Info` import) from the top navigation bar in `TopBar.jsx`. | `frontend/src/components/TopBar.jsx`, `PROJECT_MEMORY.md` |
| **2026-12-18** | Hid visible scrollbars across the app (`scrollbar-width: none`, `-ms-overflow-style: none`, `*::-webkit-scrollbar { display: none }`) in `frontend/src/index.css` while preserving scrolling. | `frontend/src/index.css`, `PROJECT_MEMORY.md` |
| **2026-12-18** | Applied a single unified gradient (`bg-gradient-to-br` + `bg-clip-text text-transparent`) across all three lines of the hero `<h1>` in `HeroStatementBanner.jsx`. | `frontend/src/components/HeroStatementBanner.jsx`, `PROJECT_MEMORY.md` |
| **2026-12-18** | Adjusted `HeroStatementBanner.jsx` vertical centering (`min-h-[calc(100dvh-6.25rem)] pb-16 sm:pb-24`) to optically center the hero block on tall external monitors while keeping the phone section below the fold. | `frontend/src/components/HeroStatementBanner.jsx`, `PROJECT_MEMORY.md` |
| **2026-12-18** | Replaced fixed breakpoint hero font sizes with fluid viewport-responsive `clamp(2.4rem,min(6.2vw,10.5dvh),6.25rem)` in `HeroStatementBanner.jsx`. | `frontend/src/components/HeroStatementBanner.jsx`, `PROJECT_MEMORY.md` |
| **2026-12-18** | Removed top margin between `Zero Friction` and `That’s FraudGuard` (`mt-0 leading-tight`) in `HeroStatementBanner.jsx`. | `frontend/src/components/HeroStatementBanner.jsx`, `PROJECT_MEMORY.md` |
| **2026-12-18** | Created animated Day/Night cityscape `ThemeToggle.jsx` (crescent moon/sun eclipse knob, twinkling stars, drifting clouds, suspension bridge & lit city skyline) and integrated it into `TopBar.jsx`. | `frontend/src/components/ThemeToggle.jsx`, `frontend/src/components/TopBar.jsx`, `frontend/src/index.css`, `PROJECT_MEMORY.md` |
| **2026-12-18** | Muted the light-mode sun disc and rim gradient in `ThemeToggle.jsx` to a softer champagne-gold tone. | `frontend/src/components/ThemeToggle.jsx`, `PROJECT_MEMORY.md` |
| **2026-12-18** | Matched `ThemeToggle.jsx` sun (ivory-to-peach radial gradient + navy-blue ring) and moon (silver-to-lavender radial crescent + midnight-navy shadow) to the user's close-up reference assets. | `frontend/src/components/ThemeToggle.jsx`, `PROJECT_MEMORY.md` |
| **2026-12-18** | Refined light-mode sun disc in `ThemeToggle.jsx` to a warm sunlit gold-amber radial gradient (`#fffbeb` → `#fde047` → `#f59e0b`). | `frontend/src/components/ThemeToggle.jsx`, `PROJECT_MEMORY.md` |
| **2026-12-18** | Replaced the circular moon knob bezel/eclipse disc in `ThemeToggle.jsx` with a standalone transparent-background SVG crescent moon in dark mode. | `frontend/src/components/ThemeToggle.jsx`, `PROJECT_MEMORY.md` |
| **2026-12-18** | Added silver-cyan moonlight rim glow and inner-edge specular reflection to `ThemeToggle.jsx` in dark mode. | `frontend/src/components/ThemeToggle.jsx`, `PROJECT_MEMORY.md` |
| **2026-12-18** | Focused the moonlight rim glow and inner specular reflection in `ThemeToggle.jsx` strictly onto the left curved arc behind the crescent moon (`radial-gradient(circle at 10% 50%, ...)` + `inset 5px 0 8px -3px`). | `frontend/src/components/ThemeToggle.jsx`, `PROJECT_MEMORY.md` |
| **2026-12-18** | Applied the matching right-arc sunlit rim reflection (`radial-gradient(circle at 90% 50%, ...)` + `inset -5px 0 8px -3px`) behind the sun in `ThemeToggle.jsx` light mode. | `frontend/src/components/ThemeToggle.jsx`, `PROJECT_MEMORY.md` |
| **2026-12-18** | Added synchronized full-page circular View Transition (`document.startViewTransition` + `clipPath` expanding from the toggle's sun/moon coordinates in 550ms) across `ThemeToggle.jsx`, `App.jsx`, and `index.css`. | `frontend/src/components/ThemeToggle.jsx`, `frontend/src/App.jsx`, `frontend/src/index.css`, `PROJECT_MEMORY.md` |
| **2026-12-18** | Tuned `ThemeToggle.jsx`, `App.jsx`, and `index.css` for 240fps GPU-composited smoothness (`translate3d`, `will-change`, `transition-[transform,opacity]` replacing `transition-all`, synchronized `680ms cubic-bezier(0.16, 1, 0.3, 1)`). | `frontend/src/components/ThemeToggle.jsx`, `frontend/src/App.jsx`, `frontend/src/index.css`, `PROJECT_MEMORY.md` |
| **2026-12-18** | Removed the `Protected by TLS 1.3 Encryption • SOC-2 Type II Certified Switch` footer from `LoginModal.jsx`. | `frontend/src/components/LoginModal.jsx`, `PROJECT_MEMORY.md` |
| **2026-12-18** | Added `server.allowedHosts: ['.trycloudflare.com']` in `frontend/vite.config.js` to allow mobile previewing over Cloudflare Quick Tunnels. | `frontend/vite.config.js`, `PROJECT_MEMORY.md` |
