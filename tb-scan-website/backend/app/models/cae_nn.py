"""
Convolutional Autoencoder based classifier (CAE-NN).

Architecture follows Table 1 and the "Convolutional autoencoder based DL
(CAE-NN)" subsection of the paper exactly:

  Encoder: 6 conv blocks (conv k3 s2 -> instance norm -> PReLU),
           channels 32, 32, 64, 64, 128, 128   (512 -> 8 spatial)
  Decoder: 6 transposed-conv blocks (mirrored), channels 128, 128, 64, 64, 32, 32
           (8 -> 512 spatial), reconstructing the input.

  Classifier head (frozen-encoder stage 1, fine-tuned stage 2):
    encoder features -> conv3x3(256) -> conv3x3(128) -> flatten -> dense(1) -> sigmoid

`encode()` exposes the last encoder feature map (8x8x128), which is what
gets concatenated with MS-CNN's features inside `EnsembleModel`.
"""

from __future__ import annotations

import torch
import torch.nn as nn


def _conv_block(in_ch, out_ch):
    return nn.Sequential(
        nn.Conv2d(in_ch, out_ch, kernel_size=3, stride=2, padding=1),
        nn.InstanceNorm2d(out_ch, affine=True),
        nn.PReLU(out_ch),
    )


def _deconv_block(in_ch, out_ch):
    return nn.Sequential(
        nn.ConvTranspose2d(in_ch, out_ch, kernel_size=3, stride=2, padding=1, output_padding=1),
        nn.InstanceNorm2d(out_ch, affine=True),
        nn.PReLU(out_ch),
    )


class CAEEncoder(nn.Module):
    def __init__(self, in_channels: int = 1):
        super().__init__()
        channels = [in_channels, 32, 32, 64, 64, 128, 128]
        self.blocks = nn.ModuleList(
            [_conv_block(channels[i], channels[i + 1]) for i in range(6)]
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        for block in self.blocks:
            x = block(x)
        return x  # (B, 128, 8, 8)


class CAEDecoder(nn.Module):
    def __init__(self, out_channels: int = 1):
        super().__init__()
        channels = [128, 128, 64, 64, 32, 32]
        self.blocks = nn.ModuleList(
            [_deconv_block(channels[i], channels[i + 1]) for i in range(5)]
        )
        self.output = nn.Sequential(
            nn.ConvTranspose2d(32, out_channels, kernel_size=3, stride=2, padding=1, output_padding=1),
            nn.Sigmoid(),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        for block in self.blocks:
            x = block(x)
        return self.output(x)  # (B, 1, 512, 512)


class CAEClassifierHead(nn.Module):
    """Two 3x3 convs (256, 128) + flatten + dense(1), as described in the paper."""

    def __init__(self, in_channels: int = 128, feature_hw: int = 8):
        super().__init__()
        self.conv1 = nn.Sequential(
            nn.Conv2d(in_channels, 256, kernel_size=3, padding=1),
            nn.InstanceNorm2d(256, affine=True),
            nn.PReLU(256),
        )
        self.conv2 = nn.Sequential(
            nn.Conv2d(256, 128, kernel_size=3, padding=1),
            nn.InstanceNorm2d(128, affine=True),
            nn.PReLU(128),
        )
        self.flatten = nn.Flatten()
        self.dense = nn.Linear(128 * feature_hw * feature_hw, 1)

    def forward(self, feat: torch.Tensor) -> torch.Tensor:
        x = self.conv1(feat)
        x = self.conv2(x)
        x = self.flatten(x)
        return self.dense(x)  # logits; apply sigmoid outside for probability


class CAENN(nn.Module):
    """Full CAE-NN: encoder + decoder (for unsupervised pre-training) + classifier."""

    def __init__(self, in_channels: int = 1):
        super().__init__()
        self.encoder = CAEEncoder(in_channels)
        self.decoder = CAEDecoder(in_channels)
        self.classifier = CAEClassifierHead()

    def encode(self, x: torch.Tensor) -> torch.Tensor:
        return self.encoder(x)

    def reconstruct(self, x: torch.Tensor) -> torch.Tensor:
        return self.decoder(self.encoder(x))

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        feat = self.encoder(x)
        logits = self.classifier(feat)
        return logits
