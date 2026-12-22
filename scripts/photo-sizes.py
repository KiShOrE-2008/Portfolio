"""Make phone-size copies and blur previews for the Fieldwork photos.

Run it again after adding or replacing a photo in public/img:

    python3 scripts/photo-sizes.py

For every photo listed in PHOTOS it writes:
  public/img/<name>-800.webp   an 800px-wide copy that phones download instead of the full one
  public/img/<name>.avif       the same photo as AVIF, about 20% smaller (most browsers pick it)
  public/img/<name>-800.avif   the phone copy as AVIF
and it rewrites src/data/photo-previews.json with a tiny blurred preview of each photo
(a data URL of a few hundred bytes) that shows while the real photo loads.
"""

import base64
import io
import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
IMG = ROOT / 'public' / 'img'
OUT = ROOT / 'src' / 'data' / 'photo-previews.json'

# Keep in step with `photos` in src/data/profile.js.
PHOTOS = [
    'internship_5.webp',
    'internship_4.webp',
    'internship_6.webp',
    'internship_3.webp',
    'internship_7.webp',
    'apcsip_certificate.webp',
]

PHONE_WIDTH = 800
PREVIEW_WIDTH = 24
# Chosen by eye against the WebP files: same look, about a fifth smaller.
AVIF_QUALITY = 60


def save_avif(img, dest, original):
    img.save(dest, 'AVIF', quality=AVIF_QUALITY, speed=4)
    print(f'{dest.name}: {dest.stat().st_size // 1024} KB (WebP {original.stat().st_size // 1024} KB)')


def main():
    previews = {}
    for name in PHOTOS:
        src = IMG / name
        img = Image.open(src).convert('RGB')
        save_avif(img, IMG / name.replace('.webp', '.avif'), src)

        # Phone copy: only if the original is wider, never upscaled.
        if img.width > PHONE_WIDTH:
            h = round(img.height * PHONE_WIDTH / img.width)
            small = img.resize((PHONE_WIDTH, h), Image.LANCZOS)
            dest = IMG / name.replace('.webp', f'-{PHONE_WIDTH}.webp')
            small.save(dest, 'WEBP', quality=78, method=6)
            print(f'{dest.name}: {small.width}x{small.height}, {dest.stat().st_size // 1024} KB '
                  f'(full {src.stat().st_size // 1024} KB)')
            save_avif(small, IMG / name.replace('.webp', f'-{PHONE_WIDTH}.avif'), dest)

        # Blur preview: tiny and soft, the CSS blur does the rest.
        h = max(1, round(img.height * PREVIEW_WIDTH / img.width))
        tiny = img.resize((PREVIEW_WIDTH, h), Image.LANCZOS)
        buf = io.BytesIO()
        tiny.save(buf, 'WEBP', quality=40)
        previews[f'/img/{name}'] = 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()

    OUT.write_text(json.dumps(previews, indent=2) + '\n')
    total = sum(len(v) for v in previews.values())
    print(f'{OUT.relative_to(ROOT)}: {len(previews)} previews, {total} bytes in all')


if __name__ == '__main__':
    main()
