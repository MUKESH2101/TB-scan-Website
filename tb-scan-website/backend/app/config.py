"""
Central configuration for the TB Screening backend.

Change WEIGHTS_DIR / thresholds here once real trained weights are dropped in
by the modelling teammate — nothing else in the codebase needs to change.
"""

import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
WEIGHTS_DIR = BASE_DIR / "app" / "models" / "weights"

# Input size used everywhere in the paper (Table 1 / preprocessing section)
IMAGE_SIZE = 512

# Decision threshold on the ensemble's sigmoid output. 0.5 is the paper's
# implicit default; expose it here so it can be tuned per-deployment
# without touching inference code.
DECISION_THRESHOLD = float(os.environ.get("TB_DECISION_THRESHOLD", "0.5"))

# Percentile clipping used for contrast normalisation (Materials & Methods,
# "Data pre-processing")
LOWER_PERCENTILE = 0.5
UPPER_PERCENTILE = 99.5

# Reported paper metrics (Table 5, with augmentation) — shown in the UI as
# reference performance until the teammate's freshly trained weights are
# benchmarked and these are replaced with real numbers.
REFERENCE_METRICS = {
    "SK": {"name": "Songklanagarind Hospital", "auroc": 0.97, "accuracy": 0.93, "sensitivity": 0.94, "specificity": 0.92},
    "MC": {"name": "Montgomery County", "auroc": 0.77, "accuracy": 0.77, "sensitivity": 0.81, "specificity": 0.73},
    "SZ": {"name": "Shenzhen No.3 People's Hospital", "auroc": 0.99, "accuracy": 0.96, "sensitivity": 0.99, "specificity": 0.94},
}

ALLOWED_CONTENT_TYPES = {
    "image/png", "image/jpeg", "image/jpg", "image/tiff",
    "application/dicom", "application/octet-stream",
}
MAX_UPLOAD_MB = 25
