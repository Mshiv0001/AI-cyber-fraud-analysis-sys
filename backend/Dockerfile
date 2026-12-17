# Production Dockerfile for FraudGuard Flask Backend
FROM python:3.12-slim

# Install system dependencies needed for LightGBM and XGBoost OpenMP
RUN apt-get update && apt-get install -y --no-install-recommends \
    libgomp1 \
    curl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy dependency definition and install
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy backend source code, model binaries, and configuration
COPY . .

# Environment variables
ENV PORT=5000 \
    PYTHONUNBUFFERED=1 \
    MODEL_PATH=/app/final_upi_fraud_model.joblib \
    THRESHOLD_PATH=/app/fraud_threshold.txt

EXPOSE 5000

# Health check probe
HEALTHCHECK --interval=30s --timeout=10s --start-period=15s --retries=3 \
    CMD curl -f http://localhost:5000/api/health || exit 1

# Start via Gunicorn multi-threaded worker
CMD ["gunicorn", "--bind", "0.0.0.0:5000", "-w", "1", "--threads", "8", "--timeout", "120", "app:app"]

