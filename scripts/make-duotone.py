#!/usr/bin/env python3
"""
Turn any image into a dim duotone that sits in the site's dark palette,
for use with src/components/BgArt.astro.

    python3 scripts/make-duotone.py INPUT OUTPUT [--tone red|slate] [--crop L,T,R,B]
                                                 [--max 1000] [--quality 74]

  INPUT     any image Pillow can read (jpg, png, webp, ...)
  OUTPUT    usually src/assets/art/<name>-duo.webp
  --tone    red   = blood-red tint (default, matches the crimson accent)
            slate = cool navy tint (for calmer pages)
  --crop    trim margins, as fractions of width/height, e.g. 0.05,0.04,0.05,0.08
  --max     longest side in pixels after resizing (default 1000)

Dark parts of the image become near-black, light parts become the tint colour,
so line art and engravings read as a faint print in the dark. Then use it:

    ---
    import BgArt from "../components/BgArt.astro";
    import art from "../assets/art/<name>-duo.webp";
    ---
    <BgArt src={art} class="right-0 top-0 h-full" />

Needs Pillow (python-pillow on Arch).
"""
import argparse
import sys

from PIL import Image, ImageOps

TONES = {
    # (ink colour, paper colour)
    "red": ((16, 12, 16), (62, 34, 38)),
    "slate": ((14, 15, 22), (54, 57, 74)),
}


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("input")
    ap.add_argument("output")
    ap.add_argument("--tone", choices=TONES, default="red")
    ap.add_argument("--crop", default="0,0,0,0", help="L,T,R,B fractions to trim")
    ap.add_argument("--max", type=int, default=1000, help="longest side in px")
    ap.add_argument("--quality", type=int, default=74)
    a = ap.parse_args()

    try:
        l, t, r, b = (float(x) for x in a.crop.split(","))
    except ValueError:
        print("--crop needs four comma-separated fractions, e.g. 0.05,0.04,0.05,0.08", file=sys.stderr)
        return 2

    img = Image.open(a.input).convert("L")
    w, h = img.size
    img = img.crop((int(w * l), int(h * t), int(w * (1 - r)), int(h * (1 - b))))
    img = ImageOps.autocontrast(img, cutoff=1)
    ink, paper = TONES[a.tone]
    out = ImageOps.colorize(img, ink, paper)
    out.thumbnail((a.max, a.max))
    out.save(a.output, quality=a.quality)
    print(f"{a.output}: {out.size[0]}x{out.size[1]} ({a.tone})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
