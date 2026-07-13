from pydantic import BaseModel


class ScanResponse(BaseModel):
    filename: str
    label: str
    probability: float
    threshold: float
    demo_mode: bool
    original_image: str  # base64 PNG
    processed_image: str  # base64 PNG


class HealthResponse(BaseModel):
    status: str
    demo_mode: bool
    device: str


class ModelInfoResponse(BaseModel):
    name: str
    description: str
    reference_metrics: dict
