# API contract

Base URL (local dev): `http://localhost:8000`
Interactive docs (auto-generated): `http://localhost:8000/docs`

## `GET /api/health`

Quick status check.

```json
{
  "status": "ok",
  "demo_mode": true,
  "device": "cpu"
}
```

## `GET /api/model-info`

Static info about the model, plus reference metrics from the paper (see
`app/config.py` to update these once you have your own benchmarks).

```json
{
  "name": "CAE-NN + MS-CNN Ensemble",
  "description": "...",
  "reference_metrics": {
    "SK": { "name": "Songklanagarind Hospital", "auroc": 0.97, "accuracy": 0.93, "sensitivity": 0.94, "specificity": 0.92 },
    "MC": { "...": "..." },
    "SZ": { "...": "..." }
  }
}
```

## `POST /api/scan`

Multipart form upload. Field name: `file`.

Accepted types: PNG, JPEG, TIFF, DICOM (`.dcm`/`.dicom`). Max size: 25MB
(configurable in `app/config.py`).

**Request** (example with curl):

```bash
curl -X POST http://localhost:8000/api/scan \
  -F "file=@/path/to/chest_xray.png"
```

**Response `200`:**

```json
{
  "filename": "chest_xray.png",
  "label": "Normal",
  "probability": 0.2168,
  "threshold": 0.5,
  "demo_mode": true,
  "original_image": "<base64 PNG>",
  "processed_image": "<base64 PNG>"
}
```

- `label`: `"Normal"` or `"TB Suspected"`, derived from `probability >= threshold`.
- `probability`: model's sigmoid output, `0`–`1`.
- `demo_mode`: `true` until real weights are loaded (see
  `docs/MODEL_INTEGRATION_GUIDE.md`) — the frontend shows a banner when this
  is `true`.
- `original_image` / `processed_image`: base64-encoded PNGs, decode with
  `data:image/png;base64,<value>` on the frontend (already done in
  `ResultPanel.jsx`).

**Error responses:**

| Status | Meaning |
|---|---|
| `415` | Unsupported file type |
| `413` | File too large |
| `422` | File couldn't be read/decoded as an image |

```json
{ "detail": "Could not read or process this image: ..." }
```
