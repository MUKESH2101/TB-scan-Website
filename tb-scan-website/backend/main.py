"""
TB Screening API.

Run with:  uvicorn main:app --reload --port 8000
Docs at:   http://localhost:8000/docs
"""

import base64
import logging

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from app.config import ALLOWED_CONTENT_TYPES, MAX_UPLOAD_MB, REFERENCE_METRICS
from app.inference import engine
from app.preprocessing import preprocess_image
from app.schemas import HealthResponse, ModelInfoResponse, ScanResponse

logging.basicConfig(level=logging.INFO)

app = FastAPI(
    title="TB Screening API",
    description="Automated pulmonary tuberculosis screening from chest X-rays "
                "(CAE-NN + MS-CNN ensemble).",
    version="1.0.0",
)

# During development the frontend runs on a different port (Vite: 5173),
# so CORS is opened up. Tighten this to your real domain before deploying.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health", response_model=HealthResponse)
def health():
    return HealthResponse(
        status="ok",
        demo_mode=engine.demo_mode,
        device=str(engine.device),
    )


@app.get("/api/model-info", response_model=ModelInfoResponse)
def model_info():
    return ModelInfoResponse(
        name="CAE-NN + MS-CNN Ensemble",
        description=(
            "Ensemble of a Convolutional Autoencoder classifier (CAE-NN) and a "
            "multi-scale ResNet with deep layer aggregation (MS-CNN), fused at "
            "the feature-map level. Trained and evaluated on the Montgomery "
            "County, Shenzhen, and Songklanagarind Hospital chest X-ray datasets."
        ),
        reference_metrics=REFERENCE_METRICS,
    )


@app.post("/api/scan", response_model=ScanResponse)
async def scan(file: UploadFile = File(...)):
    if file.content_type not in ALLOWED_CONTENT_TYPES and not file.filename.lower().endswith((".dcm", ".dicom")):
        raise HTTPException(415, f"Unsupported file type: {file.content_type}")

    raw = await file.read()
    if len(raw) > MAX_UPLOAD_MB * 1024 * 1024:
        raise HTTPException(413, f"File exceeds {MAX_UPLOAD_MB}MB limit")

    try:
        result = preprocess_image(raw, file.filename)
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(422, f"Could not read or process this image: {exc}") from exc

    prediction = engine.predict(result.tensor)

    return ScanResponse(
        filename=file.filename,
        label=prediction["label"],
        probability=prediction["probability"],
        threshold=prediction["threshold"],
        demo_mode=prediction["demo_mode"],
        original_image=base64.b64encode(result.original_png).decode("ascii"),
        processed_image=base64.b64encode(result.display_png).decode("ascii"),
    )
