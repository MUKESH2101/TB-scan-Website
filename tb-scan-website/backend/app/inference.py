"""
Inference engine.

Loads the EnsembleModel once at startup. If no trained weights are present
in app/models/weights/, falls back to a deterministic "demo mode" so the
full website (upload -> preprocess -> result) works end-to-end before the
modelling team hands off `ensemble.pt`.

Nothing in main.py or the frontend needs to change when real weights are
added — just drop the .pt file in app/models/weights/ and restart the API.
"""

from __future__ import annotations

import hashlib
import logging
from pathlib import Path

import numpy as np
import torch

from app.config import DECISION_THRESHOLD, WEIGHTS_DIR
from app.models.ensemble import EnsembleModel

logger = logging.getLogger("tb_screening.inference")


class TBInferenceEngine:
    def __init__(self):
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self.model = EnsembleModel().to(self.device)
        self.model.eval()
        self.demo_mode = True
        self._try_load_weights()

    def _try_load_weights(self):
        weight_path = Path(WEIGHTS_DIR) / "ensemble.pt"
        if weight_path.exists():
            try:
                state = torch.load(weight_path, map_location=self.device)
                self.model.load_state_dict(state)
                self.demo_mode = False
                logger.info("Loaded trained ensemble weights from %s", weight_path)
            except Exception as exc:  # noqa: BLE001
                logger.warning("Found %s but failed to load it (%s). Staying in demo mode.", weight_path, exc)
        else:
            logger.warning(
                "No trained weights found at %s — serving DEMO MODE placeholder predictions. "
                "See docs/MODEL_INTEGRATION_GUIDE.md.",
                weight_path,
            )

    @torch.no_grad()
    def predict(self, image_tensor: np.ndarray) -> dict:
        """
        image_tensor: float32 numpy array, shape (1, H, W), range [0, 1]
        (this is exactly PreprocessResult.tensor from app/preprocessing.py)
        """
        if self.demo_mode:
            return self._demo_predict(image_tensor)

        x = torch.from_numpy(image_tensor).unsqueeze(0).to(self.device)  # (1, 1, H, W)
        logits, _, _ = self.model(x)
        prob = torch.sigmoid(logits).item()
        return self._package(prob)

    def _demo_predict(self, image_tensor: np.ndarray) -> dict:
        """
        Deterministic placeholder: hashes the pixel content into a stable
        pseudo-probability so the same image always yields the same demo
        result, and lightly weights it by mean intensity / contrast so the
        UI has *some* variation to show across different uploads. This is
        NOT a diagnostic signal — it exists purely so the product can be
        demoed and QA'd before real weights are plugged in.
        """
        digest = hashlib.sha256(image_tensor.tobytes()).digest()
        seed = int.from_bytes(digest[:4], "big") / 0xFFFFFFFF  # in [0, 1]
        contrast = float(image_tensor.std())
        prob = 0.15 + 0.7 * seed * (0.5 + contrast)
        prob = float(np.clip(prob, 0.02, 0.98))
        return self._package(prob)

    def _package(self, prob: float) -> dict:
        label = "TB Suspected" if prob >= DECISION_THRESHOLD else "Normal"
        return {
            "probability": round(prob, 4),
            "label": label,
            "threshold": DECISION_THRESHOLD,
            "demo_mode": self.demo_mode,
        }


# Singleton, created once when the FastAPI app starts.
engine = TBInferenceEngine()
