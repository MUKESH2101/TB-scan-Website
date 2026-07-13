"""
Chest X-ray preprocessing pipeline.

Mirrors the "Data pre-processing" subsection of the paper as closely as
possible for a production setting:

  1. Load DICOM (with VOI LUT) or a standard image file.
  2. Percentile-based contrast normalisation (0.5th - 99.5th percentile).
  3. Convert to 8-bit grayscale.
  4. Histogram equalisation.
  5. Central lung-field crop (removes borders / embedded markings).
  6. Resize to 512x512 (paper's input resolution, see Table 1).

The output of `preprocess_image` is exactly what should be fed into the
model(s) in `app/models/`.
"""

from __future__ import annotations

import io
from dataclasses import dataclass

import cv2
import numpy as np
from PIL import Image

from app.config import IMAGE_SIZE, LOWER_PERCENTILE, UPPER_PERCENTILE


@dataclass
class PreprocessResult:
    tensor: np.ndarray          # float32, shape (1, IMAGE_SIZE, IMAGE_SIZE), range [0, 1]
    display_png: bytes          # PNG bytes of the pre-processed image, for the UI
    original_png: bytes         # PNG bytes of the original image (re-encoded), for the UI


def _read_any(file_bytes: bytes, filename: str) -> np.ndarray:
    """Loads DICOM or a standard raster image into a single-channel uint16/uint8 array."""
    lower = filename.lower()
    if lower.endswith((".dcm", ".dicom")):
        return _read_dicom(file_bytes)
    try:
        img = Image.open(io.BytesIO(file_bytes)).convert("L")
        return np.array(img)
    except Exception:
        # Fall back to DICOM in case the extension lied about the format.
        return _read_dicom(file_bytes)


def _read_dicom(file_bytes: bytes) -> np.ndarray:
    import pydicom
    from pydicom.pixel_data_handlers.util import apply_voi_lut

    ds = pydicom.dcmread(io.BytesIO(file_bytes))
    arr = ds.pixel_array
    try:
        arr = apply_voi_lut(arr, ds)
    except Exception:
        pass
    if getattr(ds, "PhotometricInterpretation", "") == "MONOCHROME1":
        arr = arr.max() - arr
    return arr.astype(np.float32)


def _percentile_normalise(arr: np.ndarray) -> np.ndarray:
    """Sets the 0.5th percentile as black and the 99.5th as white, per the paper."""
    arr = arr.astype(np.float32)
    lo = np.percentile(arr, LOWER_PERCENTILE)
    hi = np.percentile(arr, UPPER_PERCENTILE)
    if hi <= lo:
        hi = arr.max() if arr.max() > lo else lo + 1
    arr = np.clip((arr - lo) / (hi - lo), 0, 1)
    return (arr * 255).astype(np.uint8)


def _histogram_equalise(arr_u8: np.ndarray) -> np.ndarray:
    return cv2.equalizeHist(arr_u8)


def _central_lung_crop(arr_u8: np.ndarray) -> np.ndarray:
    """
    Removes large black margins (common in the NLM collections) and then
    takes a central crop so the lung field is centred, following the
    "automated central cropping" step described in the paper.
    """
    h, w = arr_u8.shape
    mask = arr_u8 > 10  # non-black content
    if mask.any():
        rows = np.any(mask, axis=1)
        cols = np.any(mask, axis=0)
        top, bottom = np.where(rows)[0][[0, -1]]
        left, right = np.where(cols)[0][[0, -1]]
        arr_u8 = arr_u8[top:bottom + 1, left:right + 1]

    h, w = arr_u8.shape
    side = min(h, w)
    top = (h - side) // 2
    left = (w - side) // 2
    return arr_u8[top:top + side, left:left + side]


def preprocess_image(file_bytes: bytes, filename: str) -> PreprocessResult:
    raw = _read_any(file_bytes, filename)

    original_display = _percentile_normalise(raw)
    original_png = _encode_png(original_display)

    normalised = _percentile_normalise(raw)
    equalised = _histogram_equalise(normalised)
    cropped = _central_lung_crop(equalised)
    resized = cv2.resize(cropped, (IMAGE_SIZE, IMAGE_SIZE), interpolation=cv2.INTER_AREA)

    display_png = _encode_png(resized)
    tensor = (resized.astype(np.float32) / 255.0)[np.newaxis, ...]  # (1, H, W)

    return PreprocessResult(tensor=tensor, display_png=display_png, original_png=original_png)


def _encode_png(arr_u8: np.ndarray) -> bytes:
    ok, buf = cv2.imencode(".png", arr_u8)
    if not ok:
        raise RuntimeError("Failed to encode image for display")
    return buf.tobytes()
