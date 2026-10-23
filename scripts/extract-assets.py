"""Derive every brand asset for Standout Scholars from the single source logo.

The supplied ``images/ss_logo.png`` is a full-bleed teal (#03414D) panel with
the brand artwork knocked out in white:

    [ crest | rule | STANDOUT / SCHOLARS / LEARN BOLDLY. LIVE TO INSPIRE. ]

This script pulls the white artwork off the teal field as a clean alpha matte
and re-colours it, then renders the social card and the app icons with
headless Chrome so the real Poppins/Inter faces are used.

Usage:  python scripts/extract-assets.py
Output: public/brand/*.png
"""

from __future__ import annotations

import base64
import html
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "images" / "ss_logo.png"
OUT_DIR = ROOT / "public" / "brand"

BRAND_TEAL = (3, 65, 77)
WHITE = (255, 255, 255)

# Region boundaries in source pixels, measured from the artwork alpha profile.
CREST_END = 2500  # crest occupies x 303..2344
TEXT_START = 2700  # wordmark block starts at the "S" of STANDOUT (x 2872)

CHROME_CANDIDATES = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
]

POPPINS = ROOT / "node_modules" / "@fontsource" / "poppins" / "files" / "poppins-latin-600-normal.woff2"
POPPINS_MEDIUM = ROOT / "node_modules" / "@fontsource" / "poppins" / "files" / "poppins-latin-500-normal.woff2"
INTER = ROOT / "node_modules" / "@fontsource-variable" / "inter" / "files" / "inter-latin-wght-normal.woff2"


# --------------------------------------------------------------------------- #
# Logo extraction
# --------------------------------------------------------------------------- #
def load_artwork() -> tuple[np.ndarray, np.ndarray]:
    """Return (alpha matte of the white artwork, source alpha) as float arrays."""
    image = Image.open(SOURCE).convert("RGBA")
    pixels = np.asarray(image).astype(np.float32)

    rgb = pixels[..., :3]
    source_alpha = pixels[..., 3] / 255.0

    luma = 0.299 * rgb[..., 0] + 0.587 * rgb[..., 1] + 0.114 * rgb[..., 2]
    teal_luma = 0.299 * BRAND_TEAL[0] + 0.587 * BRAND_TEAL[1] + 0.114 * BRAND_TEAL[2]
    white_luma = 255.0

    # Un-mix the white artwork from the teal field to recover a clean alpha.
    coverage = np.clip((luma - teal_luma) / (white_luma - teal_luma), 0.0, 1.0)
    alpha = coverage * source_alpha
    return alpha, source_alpha


def to_image(alpha: np.ndarray, colour: tuple[int, int, int]) -> Image.Image:
    height, width = alpha.shape
    rgba = np.zeros((height, width, 4), dtype=np.uint8)
    rgba[..., 0] = colour[0]
    rgba[..., 1] = colour[1]
    rgba[..., 2] = colour[2]
    rgba[..., 3] = np.clip(alpha * 255.0, 0, 255).astype(np.uint8)
    return Image.fromarray(rgba, "RGBA")


def crop_to_content(image: Image.Image, pad_ratio: float = 0.04) -> Image.Image:
    """Trim fully transparent margins, then re-pad by a proportional margin."""
    bbox = image.getbbox()
    if bbox is None:
        return image
    trimmed = image.crop(bbox)
    pad = int(max(trimmed.width, trimmed.height) * pad_ratio)
    canvas = Image.new("RGBA", (trimmed.width + pad * 2, trimmed.height + pad * 2), (0, 0, 0, 0))
    canvas.paste(trimmed, (pad, pad))
    return canvas


def region(alpha: np.ndarray, x_from: int, x_to: int) -> np.ndarray:
    out = alpha.copy()
    out[:, :x_from] = 0.0
    out[:, x_to:] = 0.0
    return out


def downscale(image: Image.Image, max_width: int) -> Image.Image:
    if image.width <= max_width:
        return image
    height = round(image.height * max_width / image.width)
    return image.resize((max_width, height), Image.LANCZOS)


def quantise(image: Image.Image) -> Image.Image:
    """Reduce to a 256-colour palette.

    The brand artwork is flat colour with an anti-aliased alpha edge, so an
    indexed PNG holds it losslessly enough to read and is a fraction of the
    size of the 32-bit original.
    """
    return image.quantize(colors=256, method=Image.FASTOCTREE)


def save(image: Image.Image, name: str) -> Path:
    path = OUT_DIR / name
    image.save(path, optimize=True)
    print(f"  {path.relative_to(ROOT)}  ({image.width}x{image.height}, {path.stat().st_size // 1024} KB)")
    return path


# --------------------------------------------------------------------------- #
# Headless Chrome rendering
# --------------------------------------------------------------------------- #
def find_chrome() -> str | None:
    for candidate in CHROME_CANDIDATES:
        if Path(candidate).exists():
            return candidate
    return None


def data_uri(path: Path) -> str:
    suffix = path.suffix.lstrip(".")
    payload = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:image/{suffix};base64,{payload}"


def font_face(path: Path, family: str, weight: str) -> str:
    if not path.exists():
        return ""
    payload = base64.b64encode(path.read_bytes()).decode("ascii")
    return (
        "@font-face{font-family:'%s';font-style:normal;font-weight:%s;"
        "src:url(data:font/woff2;base64,%s) format('woff2');}" % (family, weight, payload)
    )


def render(chrome: str, markup: str, width: int, height: int, out_path: Path) -> None:
    with tempfile.TemporaryDirectory() as tmp:
        page = Path(tmp) / "page.html"
        page.write_text(markup, encoding="utf-8")
        target = out_path.resolve()
        subprocess.run(
            [
                chrome,
                "--headless=new",
                "--disable-gpu",
                "--hide-scrollbars",
                "--no-sandbox",
                "--force-device-scale-factor=1",
                "--default-background-color=00000000",
                f"--window-size={width},{height}",
                f"--screenshot={target}",
                page.as_uri(),
            ],
            check=True,
            capture_output=True,
        )


def og_markup(logo: Path) -> str:
    return f"""<!doctype html>
<html><head><meta charset="utf-8"><style>
  {font_face(POPPINS, 'Poppins', '600')}
  {font_face(INTER, 'Inter', '400')}
  *{{margin:0;padding:0;box-sizing:border-box}}
  html,body{{width:1200px;height:630px;overflow:hidden}}
  body{{
    font-family:'Inter',sans-serif;
    background:
      radial-gradient(900px 520px at 82% 12%, rgba(32,129,195,.55), transparent 62%),
      radial-gradient(700px 420px at 12% 92%, rgba(120,213,215,.28), transparent 60%),
      linear-gradient(135deg, #03414D 0%, #0B2545 58%, #13315C 100%);
    display:flex;align-items:center;justify-content:center;flex-direction:column;gap:34px;
  }}
  .grid{{
    position:absolute;inset:0;
    background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),
                     linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);
    background-size:60px 60px;
  }}
  .frame{{position:relative;display:flex;flex-direction:column;align-items:center;gap:34px}}
  img{{width:760px;display:block}}
  .rule{{width:120px;height:3px;background:#78D5D7;border-radius:99px}}
  .sub{{font-family:'Poppins',sans-serif;font-weight:600;font-size:27px;letter-spacing:.01em;color:#fff}}
  .meta{{font-size:20px;color:rgba(255,255,255,.72);letter-spacing:.02em}}
</style></head>
<body>
  <div class="grid"></div>
  <div class="frame">
    <img src="{data_uri(logo)}" alt="Standout Scholars">
    <div class="rule"></div>
    <div class="sub">Mathematics &amp; Physics — one-to-one online lessons</div>
    <div class="meta">Free test class available · TSh 25,000 per hour</div>
  </div>
</body></html>"""


def icon_markup(crest: Path) -> str:
    return f"""<!doctype html>
<html><head><meta charset="utf-8"><style>
  *{{margin:0;padding:0;box-sizing:border-box}}
  html,body{{width:512px;height:512px;overflow:hidden;background:transparent}}
  .tile{{
    width:512px;height:512px;border-radius:116px;
    background:linear-gradient(140deg,#04606F 0%,#03414D 52%,#0B2545 100%);
    display:flex;align-items:center;justify-content:center;
    box-shadow:inset 0 2px 0 rgba(255,255,255,.16);
  }}
  img{{width:330px;height:330px;object-fit:contain}}
</style></head>
<body><div class="tile"><img src="{data_uri(crest)}" alt="Standout Scholars"></div></body></html>"""


# --------------------------------------------------------------------------- #
# Main
# --------------------------------------------------------------------------- #
def main() -> int:
    if not SOURCE.exists():
        print(f"Missing source logo: {SOURCE}", file=sys.stderr)
        return 1

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    print("Extracting brand assets from", SOURCE.relative_to(ROOT))

    alpha, _ = load_artwork()

    full_white = to_image(alpha, WHITE)
    full_teal = to_image(alpha, BRAND_TEAL)
    crest_white = to_image(region(alpha, 0, CREST_END), WHITE)
    crest_teal = to_image(region(alpha, 0, CREST_END), BRAND_TEAL)
    word_white = to_image(region(alpha, TEXT_START, alpha.shape[1]), WHITE)

    logo_white = crop_to_content(full_white)
    logo_teal = crop_to_content(full_teal)
    crest = crop_to_content(crest_white)
    crest_in_teal = crop_to_content(crest_teal)
    wordmark = crop_to_content(word_white)

    # Sizes are matched to how the UI actually renders them (roughly 2x for
    # high-density screens) so nothing is shipped larger than it is used.
    save(quantise(downscale(logo_white, 760)), "logo-white.png")
    save(quantise(downscale(crest, 448)), "crest-white.png")
    save(quantise(downscale(crest_in_teal, 448)), "crest-teal.png")

    # Reference renders, kept out of the published output.
    reference_dir = ROOT / "brand-reference"
    reference_dir.mkdir(exist_ok=True)
    quantise(downscale(logo_teal, 1600)).save(reference_dir / "logo-teal.png", optimize=True)
    quantise(downscale(wordmark, 1200)).save(reference_dir / "wordmark-white.png", optimize=True)
    print(f"  {reference_dir.relative_to(ROOT)}/  (logo-teal.png, wordmark-white.png — not published)")

    chrome = find_chrome()
    if chrome is None:
        print("  ! Chrome/Edge not found — skipped og-image and icons", file=sys.stderr)
        return 0

    print("  rendering with", chrome)
    with tempfile.TemporaryDirectory() as tmp:
        tmp_dir = Path(tmp)
        og_logo = downscale(logo_white, 760)
        og_logo_path = tmp_dir / "logo.png"
        og_logo.save(og_logo_path)

        og_out = OUT_DIR / "og-image.png"
        render(chrome, og_markup(og_logo_path), 1200, 630, og_out)
        # The card is a smooth gradient: JPEG avoids the banding a 256-colour
        # palette would introduce, and every social crawler accepts it.
        og_jpg = OUT_DIR / "og-image.jpg"
        Image.open(og_out).convert("RGB").save(
            og_jpg, "JPEG", quality=88, optimize=True, progressive=True, subsampling=1
        )
        og_out.unlink()
        print(f"  {og_jpg.relative_to(ROOT)}  (1200x630, {og_jpg.stat().st_size // 1024} KB)")

        crest_path = tmp_dir / "crest.png"
        downscale(crest, 448).save(crest_path)

        for size, name in ((64, "favicon.png"), (180, "apple-touch-icon.png")):
            out = OUT_DIR / name
            render(chrome, icon_markup(crest_path), size, size, out)
            quantised = quantise(Image.open(out).convert("RGBA"))
            quantised.save(out, optimize=True)
            print(f"  {out.relative_to(ROOT)}  ({size}x{size}, {out.stat().st_size // 1024} KB)")

    print("Done.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
