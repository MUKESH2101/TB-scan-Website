# Model integration guide

This is for whoever is training the model. The website already runs end-to-end
in **demo mode** (fake but stable predictions), so you can plug in real weights
whenever training is done — nothing else needs to change.

## 1. Train against the same architecture the site expects

The backend already defines the three networks from the paper, ready to train:

| File | Class | What it is |
|---|---|---|
| `backend/app/models/cae_nn.py` | `CAENN` | Convolutional autoencoder + classifier (Table 1 of the paper) |
| `backend/app/models/ms_cnn.py` | `MSCNN` | Multi-scale ResNet with deep layer aggregation |
| `backend/app/models/ensemble.py` | `EnsembleModel` | Fuses both models' feature maps, single classifier head |

You're welcome to train `CAENN` and `MSCNN` independently first (matching the
paper's two-stage approach: freeze the autoencoder, train the classifier head,
then fine-tune everything), then build `EnsembleModel` on top the same way the
paper describes — reusing the CAE-NN classifier configuration on the
concatenated feature map.

If you'd rather change the architecture (deeper stages, different scale
factor, etc.), that's fine — just keep the three class names and the shape
contract below, or update `backend/app/inference.py` to match.

## 2. Shape contract

- Input: `(batch, 1, 512, 512)` float32 tensor, pixel values in `[0, 1]`.
  This is exactly what `app/preprocessing.py` produces — use it to preprocess
  your training set too, so training and inference stay consistent.
- `EnsembleModel.forward(x)` returns `(logits, cae_features, ms_features)`
  where `logits` is `(batch, 1)` — apply `torch.sigmoid` for a probability.
  `1.0` = TB suspected, `0.0` = normal (matches the paper's convention).

## 3. Drop in your weights

Once trained:

```python
torch.save(model.state_dict(), "ensemble.pt")
```

Copy `ensemble.pt` into:

```
backend/app/models/weights/ensemble.pt
```

Restart the API (`uvicorn main:app --reload`). On startup you'll see either:

```
INFO  Loaded trained ensemble weights from .../weights/ensemble.pt
```

or, if something's off (mismatched architecture, corrupted file):

```
WARNING  Found .../ensemble.pt but failed to load it (...). Staying in demo mode.
```

You can check current status anytime at `GET /api/health` — it returns
`"demo_mode": true|false`.

## 4. Update the reference metrics (optional, recommended)

`backend/app/config.py` has a `REFERENCE_METRICS` dict with the numbers from
the original paper (shown in the "Validation" section of the homepage).
Once you've benchmarked your own retrained model on held-out data, swap
these for your real numbers so the site reflects the model that's actually
running.

## 5. Notes on preprocessing consistency

`app/preprocessing.py` is written to match the paper's pipeline: percentile
contrast normalisation (0.5th–99.5th), 8-bit conversion, histogram
equalisation, central lung-field crop, resize to 512×512. If your training
notebook does anything different (different crop logic, different
augmentation left "on" at inference time, etc.) either:

- update `app/preprocessing.py` to match your training pipeline exactly, or
- adjust your training pipeline to match `app/preprocessing.py`.

Whichever direction you pick, the two need to be identical, or accuracy at
inference time won't reflect your validation numbers.
