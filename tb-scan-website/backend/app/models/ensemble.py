"""
Ensemble model.

Per the "Ensemble learning" section: concatenate the last convolutional
feature maps of the CAE-NN encoder and the MS-CNN (both at an 8x8 spatial
resolution for 512x512 input), then reuse the CAE-NN classifier head
architecture (conv3x3-256 -> conv3x3-128 -> flatten -> dense-1) on the
fused feature map.
"""

from __future__ import annotations

import torch
import torch.nn as nn

from app.models.cae_nn import CAENN, CAEClassifierHead
from app.models.ms_cnn import MSCNN


class EnsembleModel(nn.Module):
    def __init__(self):
        super().__init__()
        self.cae = CAENN()
        self.ms_cnn = MSCNN()
        # 128 (CAE encoder channels) + 512 (MS-CNN final stage channels)
        self.classifier = CAEClassifierHead(in_channels=128 + 512, feature_hw=8)

    def forward(self, x: torch.Tensor):
        cae_feat = self.cae.encode(x)          # (B, 128, 8, 8)
        ms_feat = self.ms_cnn.feature_map(x)    # (B, 512, 8, 8)
        fused = torch.cat([cae_feat, ms_feat], dim=1)
        logits = self.classifier(fused)
        return logits, cae_feat, ms_feat
