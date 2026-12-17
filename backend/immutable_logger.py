"""
immutable_logger.py
Point-in-Time Immutable Feature Logger for Zero Data Leakage.
Essential for delayed NCRP 1930 / Cyber Crime disputes arriving days later.
"""

import os
import json
import time
import hashlib
from pathlib import Path
from typing import Dict, Any, Optional

OUTPUTS_DIR = Path(__file__).resolve().parent / "outputs"
SNAPSHOT_FILE = OUTPUTS_DIR / "immutable_feature_snapshots.jsonl"


class ImmutableFeatureLogger:
    def __init__(self):
        OUTPUTS_DIR.mkdir(parents=True, exist_ok=True)
        if not SNAPSHOT_FILE.exists():
            SNAPSHOT_FILE.touch()

    def log_snapshot(
        self,
        tx_id: str,
        features: Dict[str, Any],
        prediction: str,
        score: float,
        model_version: str = "UPI-Ensemble-v2.4"
    ) -> str:
        """
        Appends frozen point-in-time feature snapshot with SHA-256 integrity hash.
        """
        now_ts = time.time()
        record = {
            "tx_id": tx_id,
            "timestamp": now_ts,
            "model_version": model_version,
            "prediction": prediction,
            "score": score,
            "features": features,
        }
        serialized = json.dumps(record, sort_keys=True)
        record_hash = hashlib.sha256(serialized.encode("utf-8")).hexdigest()
        record["hash"] = record_hash

        with open(SNAPSHOT_FILE, "a", encoding="utf-8") as f:
            f.write(json.dumps(record) + "\n")

        return record_hash

    def lookup_snapshot(self, tx_id: str) -> Optional[Dict[str, Any]]:
        """
        Retrieves the exact frozen feature vector for delayed 1930 dispute joins.
        """
        if not SNAPSHOT_FILE.exists():
            return None
        try:
            with open(SNAPSHOT_FILE, "r", encoding="utf-8") as f:
                for line in reversed(f.readlines()):
                    if tx_id in line:
                        data = json.loads(line)
                        if data.get("tx_id") == tx_id:
                            return data
        except Exception as e:
            print(f"Snapshot lookup error: {e}")
        return None


immutable_logger = ImmutableFeatureLogger()

