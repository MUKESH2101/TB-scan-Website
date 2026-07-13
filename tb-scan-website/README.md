# Pulmo — AI-Assisted TB Screening Website

A complete, working website for automated pulmonary tuberculosis screening from
chest X-rays, built around the ensemble architecture (CAE-NN + MS-CNN) from:

> García Seco de Herrera, A. et al. "Ensemble deep learning architectures for
> detecting pulmonary tuberculosis in chest X-rays." *Scientific Reports* 16,
> 1242 (2026).

It's split into two independent pieces so you (frontend) and your teammate
(model training) can work in parallel:

```
tb-scan-website/
├── frontend/    React + Vite + Tailwind — everything the user sees
├── backend/     FastAPI — upload endpoint, preprocessing, model inference
└── docs/        API contract, architecture notes, model handoff guide
```

**The site already runs today**, end-to-end, without a trained model —
it serves realistic-looking "demo mode" predictions until your teammate
drops in real weights. See [`docs/MODEL_INTEGRATION_GUIDE.md`](docs/MODEL_INTEGRATION_GUIDE.md).

---

## Quick start

You need two terminals — one for the backend, one for the frontend.

### 1. Backend (FastAPI)

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Check it's alive: open `http://localhost:8000/docs` — you should see the
interactive API docs. `GET /api/health` should return `"demo_mode": true`
until real weights are added.

### 2. Frontend (React)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The app talks to `http://localhost:8000` by
default (see `frontend/.env.example` — copy to `.env` to change it).

### 3. Try it

Go to **Scan**, drop in any chest X-ray image (or honestly any image — the
pipeline will still run), and you'll see the full flow: upload → preprocessing
→ result panel with a probability gauge. It'll show a "Demo mode" banner
until real model weights are in place.

---

## What's already built

**Frontend**
- Home page: hero, "how it works" pipeline explainer, model architecture
  breakdown (CAE-NN / MS-CNN / ensemble fusion), and real validation stats
  from the paper (per-dataset AUROC/accuracy/sensitivity/specificity).
- Scan page: drag-and-drop upload, animated scanning state, results with
  a radial probability gauge, pre-processed image preview, and a demo-mode
  disclosure banner.
- About page: dataset breakdown table, known failure modes (from the
  paper's radiologist review), and a clinical-use disclaimer.
- Fully responsive, keyboard-accessible, dark "radiology viewbox" visual
  identity (see design notes below).

**Backend**
- `POST /api/scan` — accepts PNG/JPEG/TIFF/DICOM, runs the full
  preprocessing pipeline (percentile normalisation, histogram equalisation,
  lung-field crop, resize to 512×512), runs inference, returns a structured
  JSON result plus both the original and pre-processed images as base64 PNG.
- `GET /api/health`, `GET /api/model-info`.
- PyTorch model definitions for `CAENN`, `MSCNN`, and `EnsembleModel`,
  matching the paper's described architectures — ready for your teammate to
  train against and drop weights into.
- Automatic demo-mode fallback so the whole product works before training
  finishes, with no code changes needed when real weights arrive.
- Test suite (`backend/tests/test_api.py`) covering health, model-info, and
  a full scan round-trip — passes today, in demo mode.

## What your teammate needs to do

1. Train `CAENN`, `MSCNN`, and `EnsembleModel` (already defined in
   `backend/app/models/`) — or their own architecture, following the same
   shape contract.
2. Save weights as `backend/app/models/weights/ensemble.pt`.
3. Restart the backend. Done — the frontend automatically stops showing the
   demo-mode banner.

Full details, including the exact tensor shapes and training-stage notes
from the paper (frozen-encoder stage → fine-tuning stage), are in
[`docs/MODEL_INTEGRATION_GUIDE.md`](docs/MODEL_INTEGRATION_GUIDE.md).

---

## Design notes

The visual language is a "radiology viewbox": a dark reading-room chrome
(near-black, `#0B1013`) around a bright lit "film" surface where the actual
X-ray is displayed — the same light/dark contrast a PACS viewer uses in a
darkened reading room. The reticle corner-brackets on every image panel
(`Viewbox.jsx`) are the one recurring signature element, tying the hero
mockup, the uploader, and the result view together. Accent colours: teal-cyan
for normal/primary actions, amber for TB-suspected findings — matching the
convention of annotation tools rather than a generic brand palette.

Typefaces: **Fraunces** (display headlines), **Inter** (body), **IBM Plex
Mono** (stats, filenames, model readouts) — loaded via Google Fonts in
`frontend/index.html`.

---

## Production deployment (when you're ready)

- **Frontend**: `npm run build` in `frontend/` produces a static `dist/`
  folder — deploy to Vercel, Netlify, Cloudflare Pages, S3+CloudFront, etc.
  Set `VITE_API_BASE` to your deployed backend URL at build time.
- **Backend**: containerize with a standard `uvicorn`/`gunicorn` setup on
  any host with enough RAM/GPU for your trained model; tighten the CORS
  `allow_origins` in `backend/main.py` from `"*"` to your real frontend
  domain before going live.

---

## Project structure reference

```
backend/
  main.py                     FastAPI app + routes
  requirements.txt
  app/
    config.py                 image size, threshold, upload limits, reference metrics
    preprocessing.py          DICOM/PNG loading + paper's preprocessing pipeline
    inference.py              model loading + demo-mode fallback
    schemas.py                Pydantic response models
    models/
      cae_nn.py                CAE-NN (Table 1 architecture)
      ms_cnn.py                MS-CNN (multi-scale ResNet + deep layer aggregation)
      ensemble.py               feature-level fusion of the two
      weights/                 drop ensemble.pt here (see MODEL_INTEGRATION_GUIDE.md)
  tests/
    test_api.py

frontend/
  index.html
  src/
    main.jsx / App.jsx
    api/client.js              fetch wrappers for the backend
    components/
      Navbar.jsx, Footer.jsx
      Viewbox.jsx               signature reticle-frame component
      Hero.jsx, HowItWorks.jsx, ModelArchitecture.jsx, PerformanceStats.jsx
      UploadCard.jsx, Loader.jsx, ResultPanel.jsx, Gauge.jsx
    pages/
      Home.jsx, Scan.jsx, About.jsx

docs/
  API_CONTRACT.md              request/response shapes for every endpoint
  ARCHITECTURE.md               how the two halves fit together
  MODEL_INTEGRATION_GUIDE.md    step-by-step handoff for the modelling teammate
```
