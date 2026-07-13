Drop trained weight files here (created by the modelling team from the notebook
in `training/`, or however the model is trained):

  ensemble.pt   - state_dict for app.models.ensemble.EnsembleModel   (preferred)
  cae_nn.pt     - state_dict for app.models.cae_nn.CAENN             (optional, standalone)
  ms_cnn.pt     - state_dict for app.models.ms_cnn.MSCNN             (optional, standalone)

Save with plain `torch.save(model.state_dict(), "ensemble.pt")`.

Until `ensemble.pt` exists here, the API automatically runs in DEMO MODE:
it still runs the full preprocessing pipeline, but returns a deterministic
placeholder score instead of a real prediction, and marks
`"demo_mode": true` in every API response so the frontend can show a
banner. See docs/MODEL_INTEGRATION_GUIDE.md for the full handoff steps.
