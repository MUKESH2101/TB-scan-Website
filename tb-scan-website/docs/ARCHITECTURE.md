# Architecture overview

```
┌──────────────────┐        multipart/form-data        ┌───────────────────────┐
│   Frontend (SPA)  │ ────────────────────────────────▶ │   Backend (FastAPI)   │
│  React + Vite     │                                    │                       │
│  localhost:5173    │ ◀──────────────────────────────── │   localhost:8000      │
└──────────────────┘        JSON (label, prob, PNGs)     └───────────┬───────────┘
                                                                       │
                                                          ┌────────────┴────────────┐
                                                          │  preprocessing.py        │
                                                          │  (normalise, crop,       │
                                                          │   resize to 512x512)     │
                                                          └────────────┬────────────┘
                                                                       │ float32 tensor
                                                          ┌────────────┴────────────┐
                                                          │  inference.py            │
                                                          │  EnsembleModel           │
                                                          │  (CAE-NN + MS-CNN)       │
                                                          │  loads weights/*.pt      │
                                                          │  or falls back to demo   │
                                                          └──────────────────────────┘
```

## Frontend (`frontend/`)

React SPA (Vite, Tailwind, `react-router-dom`). Three routes:

- `/` — marketing/explainer homepage (`pages/Home.jsx`): hero, "how it
  works", model architecture explainer, validation stats — all pulled
  directly from the paper's real numbers.
- `/scan` — the actual tool (`pages/Scan.jsx`): upload → loading →
  result, backed entirely by `POST /api/scan`.
- `/about` — model/data documentation and safety disclaimers
  (`pages/About.jsx`).

No client-side state management library is used — scan state lives in a
simple `useState` state machine in `Scan.jsx` (`idle | loading | done |
error`). All backend calls go through `src/api/client.js`.

## Backend (`backend/`)

FastAPI app (`main.py`) with three endpoints, documented in
`docs/API_CONTRACT.md`. Internals:

- `app/preprocessing.py` — DICOM/PNG/JPEG loading, percentile contrast
  normalisation, histogram equalisation, central lung-field crop, resize.
  This is a straight translation of the paper's "Data pre-processing"
  section.
- `app/models/` — PyTorch definitions of `CAENN`, `MSCNN`, and
  `EnsembleModel`, matching the paper's described architectures (see
  `docs/MODEL_INTEGRATION_GUIDE.md` for the full mapping back to the paper).
- `app/inference.py` — loads `weights/ensemble.pt` if present; otherwise
  serves deterministic demo predictions so the product works before
  training finishes.
- `app/config.py` — the one file you'll touch most: image size, decision
  threshold, upload limits, and the reference metrics shown in the UI.

## Why it's split this way

The frontend never talks to PyTorch directly, and the backend never renders
UI — the only contract between them is the JSON in `docs/API_CONTRACT.md`.
That means:

- The frontend developer can build and demo the whole site against demo-mode
  predictions without installing PyTorch or waiting on a trained model.
- The modelling teammate can iterate on `app/models/` and drop in
  `ensemble.pt` without touching a single frontend file.
- Either half can be redeployed independently later (e.g. backend on a GPU
  box, frontend on a static host) since they only communicate over HTTP.
