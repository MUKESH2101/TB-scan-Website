"""
Multi-scale Convolutional Neural Network (MS-CNN).

Implements the "Multi-scale convolutional neural network (MS-CNN)" section:
a Res2Net-style residual block (Gao et al., multi-scale feature
representation with a hierarchical 4-way split) stacked and combined
through a Deep Layer Aggregation (DLA, Yu et al.) tree.

NOTE FOR THE MODELLING TEAM:
This module is a faithful *starter* implementation of the block-level
design described in the paper (1x1 conv -> 4-way multi-scale 3x3 module
with cardinality -> 1x1 conv, batch-norm + PReLU aggregation nodes). The
exact tree topology (8 iterative nodes / 5 tree nodes / 3 root nodes over
16 blocks) should be tuned to match your training setup — `DLA_STAGE_DEPTHS`
below is the one knob you'll likely want to experiment with first.
"""

from __future__ import annotations

import torch
import torch.nn as nn

# Number of Res2Net blocks per DLA stage. 4 stages x 4 blocks = 16 blocks,
# matching the paper's "16 multi-scale residual blocks".
DLA_STAGE_DEPTHS = [4, 4, 4, 4]
STAGE_CHANNELS = [64, 128, 256, 512]


class Res2NetBlock(nn.Module):
    """Residual block: 1x1 conv -> 4-way multi-scale 3x3 module -> 1x1 conv."""

    def __init__(self, in_ch: int, out_ch: int, scale: int = 4, stride: int = 1):
        super().__init__()
        assert out_ch % scale == 0
        self.scale = scale
        width = out_ch // scale

        self.reduce = nn.Sequential(
            nn.Conv2d(in_ch, out_ch, kernel_size=1, stride=stride),
            nn.BatchNorm2d(out_ch),
            nn.PReLU(out_ch),
        )
        # 3 convs (groups don't process the first split, per the paper)
        self.convs = nn.ModuleList(
            [nn.Conv2d(width, width, kernel_size=3, padding=1, groups=1) for _ in range(scale - 1)]
        )
        self.bns = nn.ModuleList([nn.BatchNorm2d(width) for _ in range(scale - 1)])
        self.expand = nn.Sequential(
            nn.Conv2d(out_ch, out_ch, kernel_size=1),
            nn.BatchNorm2d(out_ch),
        )
        self.act = nn.PReLU(out_ch)
        self.shortcut = (
            nn.Sequential(nn.Conv2d(in_ch, out_ch, kernel_size=1, stride=stride), nn.BatchNorm2d(out_ch))
            if (in_ch != out_ch or stride != 1)
            else nn.Identity()
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        identity = self.shortcut(x)
        feat = self.reduce(x)
        splits = torch.chunk(feat, self.scale, dim=1)

        outputs = [splits[0]]
        prev = None
        for i, conv in enumerate(self.convs):
            s = splits[i + 1] if prev is None else splits[i + 1] + prev
            y = torch.relu(self.bns[i](conv(s)))
            outputs.append(y)
            prev = y

        merged = torch.cat(outputs, dim=1)
        out = self.expand(merged)
        return self.act(out + identity)


class AggregationNode(nn.Module):
    """1x1 conv + batch norm + PReLU, fusing two feature branches (DLA node)."""

    def __init__(self, channels: int):
        super().__init__()
        self.fuse = nn.Sequential(
            nn.Conv2d(channels * 2, channels, kernel_size=1),
            nn.BatchNorm2d(channels),
            nn.PReLU(channels),
        )

    def forward(self, a: torch.Tensor, b: torch.Tensor) -> torch.Tensor:
        return self.fuse(torch.cat([a, b], dim=1))


class DLAStage(nn.Module):
    """A stack of Res2Net blocks combined pairwise via aggregation nodes (tree merge)."""

    def __init__(self, in_ch: int, out_ch: int, depth: int, downsample: bool):
        super().__init__()
        stride = 2 if downsample else 1
        self.blocks = nn.ModuleList(
            [Res2NetBlock(in_ch if i == 0 else out_ch, out_ch, stride=stride if i == 0 else 1) for i in range(depth)]
        )
        self.nodes = nn.ModuleList([AggregationNode(out_ch) for _ in range(depth - 1)])

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        outputs = []
        for block in self.blocks:
            x = block(x)
            outputs.append(x)

        # Iteratively aggregate outputs in a tree (root aggregation of the stage)
        agg = outputs[0]
        for i, node in enumerate(self.nodes):
            agg = node(agg, outputs[i + 1])
        return agg


class MSCNN(nn.Module):
    """Full MS-CNN: stem conv + 4 DLA stages (16 residual blocks) + classifier head."""

    def __init__(self, in_channels: int = 1):
        super().__init__()
        self.stem = nn.Sequential(
            nn.Conv2d(in_channels, 64, kernel_size=7, stride=2, padding=3),
            nn.BatchNorm2d(64),
            nn.PReLU(64),
        )
        self.pool = nn.MaxPool2d(kernel_size=3, stride=2, padding=1)

        # stem (stride 2) + pool (stride 2) + 4 stages (stride 2 each) = 2^6
        # total downsampling, giving an 8x8 feature map for 512x512 input —
        # matching the CAE-NN encoder output so the two can be concatenated
        # in EnsembleModel (see paper: "downsampling factor of 2^6").
        stages = []
        in_ch = 64
        for depth, out_ch in zip(DLA_STAGE_DEPTHS, STAGE_CHANNELS):
            stages.append(DLAStage(in_ch, out_ch, depth, downsample=True))
            in_ch = out_ch
        self.stages = nn.ModuleList(stages)

        self.classifier = nn.Sequential(
            nn.AdaptiveAvgPool2d(1),
            nn.Flatten(),
            nn.Linear(STAGE_CHANNELS[-1], 1),
        )

    def feature_map(self, x: torch.Tensor) -> torch.Tensor:
        """Returns the last convolutional feature map, used for the ensemble fusion."""
        x = self.stem(x)
        x = self.pool(x)
        for stage in self.stages:
            x = stage(x)
        return x

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        feat = self.feature_map(x)
        return self.classifier(feat)  # logits
