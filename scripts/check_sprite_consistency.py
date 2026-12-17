#!/usr/bin/env python3
"""Verify height uniformity, foot-baseline anchor stability, alpha cleanliness,
and palette adherence against a locked Master Reference Sheet before packing."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
import numpy as np
from PIL import Image


def extract_palette(img: Image.Image, max_colors: int = 48) -> np.ndarray:
    """Return quantized RGB palette array (N, 3) from opaque pixels of an image."""
    rgba = np.array(img.convert("RGBA"))
    mask = rgba[:, :, 3] >= 180
    if not np.any(mask):
        return np.zeros((0, 3), dtype=np.float32)
    rgb = rgba[mask][:, :3]
    # Use Pillow median-cut quantization on opaque pixels packed into a 1D strip
    strip = Image.fromarray(rgb.reshape(1, -1, 3), mode="RGB").quantize(
        colors=max_colors, method=Image.Quantize.MEDIANCUT
    )
    pal = np.array(strip.getpalette()[: max_colors * 3], dtype=np.float32).reshape(-1, 3)
    return pal


def nearest_palette_distances(rgb: np.ndarray, palette: np.ndarray) -> np.ndarray:
    """Compute minimum Euclidean RGB distance from each pixel to the locked palette."""
    if len(rgb) == 0 or len(palette) == 0:
        return np.zeros(0, dtype=np.float32)
    # Chunked computation to keep memory minimal
    dists = np.empty(len(rgb), dtype=np.float32)
    chunk = 8192
    for i in range(0, len(rgb), chunk):
        sub = rgb[i : i + chunk].astype(np.float32)
        diff = sub[:, None, :] - palette[None, :, :]
        d2 = np.sum(diff * diff, axis=2)
        dists[i : i + chunk] = np.sqrt(np.min(d2, axis=1))
    return dists


def inspect_frame(
    img: Image.Image,
    master_palette: np.ndarray,
    alpha_thresh: int = 24,
    pal_tol: float = 36.0,
) -> dict:
    rgba = np.array(img.convert("RGBA"))
    alpha = rgba[:, :, 3]
    ys, xs = np.where(alpha >= alpha_thresh)
    if len(xs) == 0:
        return {"empty": True}

    x0, x1 = int(xs.min()), int(xs.max())
    y0, y1 = int(ys.min()), int(ys.max())
    bbox_w = x1 - x0 + 1
    bbox_h = y1 - y0 + 1
    cx = float(np.mean(xs))

    opaque_mask = alpha >= 180
    opaque_rgb = rgba[opaque_mask][:, :3]
    dists = nearest_palette_distances(opaque_rgb, master_palette)
    within_ratio = float(np.mean(dists <= pal_tol)) if len(dists) > 0 else 1.0
    mean_pal_dist = float(np.mean(dists)) if len(dists) > 0 else 0.0

    # Check border/magenta key residue on visible non-opaque fringe
    fringe_mask = (alpha > 8) & (alpha < 220)
    magenta_spill = 0
    if np.any(fringe_mask):
        fr = rgba[fringe_mask][:, :3].astype(np.int16)
        magenta_spill = int(np.sum((fr[:, 0] > 180) & (fr[:, 2] > 180) & (fr[:, 1] < 95)))

    return {
        "empty": False,
        "bbox": [x0, y0, x1, y1],
        "width": bbox_w,
        "height": bbox_h,
        "top_y": y0,
        "foot_y": y1,
        "center_x": round(cx, 1),
        "palette_match_ratio": round(within_ratio, 4),
        "mean_palette_dist": round(mean_pal_dist, 2),
        "magenta_spill_px": magenta_spill,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Check directional/animation frame consistency against master ref.")
    parser.add_argument("--master", required=True, help="Path to locked master reference PNG")
    parser.add_argument("--frames-dir", required=True, help="Directory of PNG frames (or recursive)")
    parser.add_argument("--height-tol-pct", type=float, default=8.0, help="Allowed height deviation %%")
    parser.add_argument("--foot-tol-px", type=int, default=3, help="Allowed foot baseline Y drift px")
    parser.add_argument("--min-palette-match", type=float, default=0.88, help="Min fraction within locked palette")
    parser.add_argument("--out-json", default="", help="Optional JSON report path")
    args = parser.parse_args()

    master_img = Image.open(args.master).convert("RGBA")
    master_palette = extract_palette(master_img, max_colors=56)

    frames_dir = Path(args.frames_dir)
    frame_paths = sorted(p for p in frames_dir.rglob("*.png"))
    if not frame_paths:
        print(json.dumps({"status": "error", "message": f"No PNG frames found in {frames_dir}"}))
        return 1

    records = []
    for fp in frame_paths:
        rel = fp.relative_to(frames_dir).as_posix()
        im = Image.open(fp)
        info = inspect_frame(im, master_palette)
        info["file"] = rel
        info["canvas_size"] = list(im.size)
        records.append(info)

    valid = [r for r in records if not r.get("empty")]
    if not valid:
        print(json.dumps({"status": "error", "message": "All frames empty"}))
        return 1

    heights = np.array([r["height"] for r in valid], dtype=np.float32)
    foots = np.array([r["foot_y"] for r in valid], dtype=np.float32)
    pal_ratios = np.array([r["palette_match_ratio"] for r in valid], dtype=np.float32)
    spills = [r["magenta_spill_px"] for r in valid]

    med_h = float(np.median(heights))
    med_foot = float(np.median(foots))
    max_h_dev_pct = float(np.max(np.abs(heights - med_h) / max(1.0, med_h)) * 100.0)
    max_foot_drift = int(np.max(np.abs(foots - med_foot)))
    min_pal = float(np.min(pal_ratios))
    max_spill = int(max(spills))

    warnings = []
    failures = []
    if max_h_dev_pct > args.height_tol_pct:
        failures.append(f"height deviation {max_h_dev_pct:.1f}% > {args.height_tol_pct}%")
    if max_foot_drift > args.foot_tol_px:
        failures.append(f"foot baseline drift {max_foot_drift}px > {args.foot_tol_px}px")
    if min_pal < args.min_palette_match:
        warnings.append(f"min palette match {min_pal:.3f} < {args.min_palette_match}")
    if max_spill > 12:
        warnings.append(f"magenta edge spill max={max_spill}px")

    summary = {
        "status": "fail" if failures else ("warn" if warnings else "pass"),
        "master": str(args.master),
        "frame_count": len(valid),
        "height_px": {
            "min": int(heights.min()),
            "median": round(med_h, 1),
            "max": int(heights.max()),
            "max_deviation_pct": round(max_h_dev_pct, 2),
        },
        "foot_baseline_y": {
            "min": int(foots.min()),
            "median": round(med_foot, 1),
            "max": int(foots.max()),
            "max_drift_px": max_foot_drift,
        },
        "palette_adherence": {
            "min_ratio": round(min_pal, 4),
            "mean_ratio": round(float(np.mean(pal_ratios)), 4),
            "max_magenta_spill_px": max_spill,
        },
        "failures": failures,
        "warnings": warnings,
        "frames": records,
    }

    if args.out_json:
        Path(args.out_json).write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(json.dumps(summary, indent=2))
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
