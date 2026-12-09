"""Make a black-label vial photo for a product that has none yet, by
re-lettering the name on an existing one (Dec 9 2026, AU new products).

  python3 scripts/make-vial-label.py            -> writes every ITEMS entry

Writes public/images/certified/vials/<slug>.webp (PDP) and
public/images/certified/vials-cutout/<slug>.webp (shop card cutout).
The label only carries the name (no strength), like every other vial.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1] / "public" / "images" / "certified"
FONT = "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"
BASE = "selank-10mg"  # single short line, clean label to re-letter
ITEMS = {
    "cerebrolysin-60mg": ["CEREBROLYSIN"],
    "cjc-1295-dac-5mg": ["CJC-1295 DAC"],
    "hcg-5000iu": ["HCG"],
    "humanin-10mg": ["HUMANIN"],
    "selank-semax-blend-10mg": ["SELANK + SEMAX", "BLEND"],
}


# Where the name sits on the BASE photo, per folder: (label x0, x1, name y0, y1).
# Measured on selank-10mg.webp; the label shading changes along x only.
GEOMETRY = {
    "vials": (422, 833, 808, 838),
    "vials-cutout": (270, 530, 516, 535),
}


def reletter(folder: str, lines, out: Path):
    img = Image.open(ROOT / folder / f"{BASE}.webp")
    a = np.asarray(img.convert("RGBA")).astype(float)
    lx0, lx1, ny0, ny1 = GEOMETRY[folder]
    cap = ny1 - ny0 + 1
    pad = max(4, cap // 3)
    clean = a[ny0 - pad - 8 : ny0 - pad, lx0 + 3 : lx1 - 2, :3].mean(0)
    for y in range(ny0 - pad, ny1 + pad + 1):
        a[y, lx0 + 3 : lx1 - 2, :3] = clean
    out_img = Image.fromarray(a.clip(0, 255).astype("uint8"), "RGBA")
    draw = ImageDraw.Draw(out_img)
    cx = (lx0 + lx1) / 2
    maxw = (lx1 - lx0) * 0.86
    size = int(cap * 1.38 * (0.78 if len(lines) > 1 else 1))
    font = ImageFont.truetype(FONT, size)
    while size > 6 and max(draw.textlength(t, font=font) for t in lines) > maxw:
        size -= 1
        font = ImageFont.truetype(FONT, size)
    hb = font.getbbox("H")
    line_cap = hb[3] - hb[1]
    gap = int(line_cap * 0.6)
    total = line_cap * len(lines) + gap * (len(lines) - 1)
    top = (ny0 + ny1) / 2 - total / 2
    for i, t in enumerate(lines):
        draw.text((cx, top + line_cap + i * (line_cap + gap)), t, font=font, fill=(242, 242, 242, 255), anchor="ms")
    if img.mode == "RGBA":
        out_img.save(out, "WEBP", quality=90, method=6)
    else:
        out_img.convert("RGB").save(out, "WEBP", quality=90, method=6)


if __name__ == "__main__":
    for slug, lines in ITEMS.items():
        for folder in ("vials", "vials-cutout"):
            reletter(folder, lines, ROOT / folder / f"{slug}.webp")
            print(folder, slug)
