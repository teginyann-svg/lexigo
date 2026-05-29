#!/usr/bin/env python3
"""Resize vocab catalog covers to CSS display size (1x) and retina (2x)."""

from __future__ import annotations

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
COVERS = ROOT / "public" / "assets" / "vocab-catalog" / "covers"
SOURCE = ROOT / "scripts" / "vocab-catalog-covers-source"

# Matches rendered size (~296×179) and CSS aspect-ratio 315/191.
W1, H1 = 296, 179
W2, H2 = W1 * 2, H1 * 2
JPEG_QUALITY = 82


def cover_crop_resize(img: Image.Image, target_w: int, target_h: int) -> Image.Image:
    src_w, src_h = img.size
    scale = max(target_w / src_w, target_h / src_h)
    new_w = round(src_w * scale)
    new_h = round(src_h * scale)
    resized = img.resize((new_w, new_h), Image.Resampling.LANCZOS)
    left = (new_w - target_w) // 2
    top = (new_h - target_h) // 2
    return resized.crop((left, top, left + target_w, top + target_h))


def main() -> None:
    SOURCE.mkdir(parents=True, exist_ok=True)
    sources = sorted(SOURCE.glob("cover-[0-9].jpg"))
    if not sources:
        sources = sorted(p for p in COVERS.glob("cover-*.jpg") if "@" not in p.stem)
    for path in sources:
        if "@" in path.stem:
            continue
        out_name = path.name
        with Image.open(path) as img:
            rgb = img.convert("RGB")
            out_1x = COVERS / out_name
            out_2x = COVERS / f"{Path(out_name).stem}@2x.jpg"
            cover_crop_resize(rgb, W1, H1).save(
                out_1x, "JPEG", quality=JPEG_QUALITY, optimize=True
            )
            cover_crop_resize(rgb, W2, H2).save(
                out_2x, "JPEG", quality=JPEG_QUALITY, optimize=True
            )
            print(f"{out_name}: {out_1x.stat().st_size // 1024}KB, @2x {out_2x.stat().st_size // 1024}KB")


if __name__ == "__main__":
    main()
