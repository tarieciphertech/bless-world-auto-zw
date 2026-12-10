#!/usr/bin/env python3
"""Download approved vehicle photos, convert to optimized WebP, and write credits.

Run from the repository root:
  python3 -m pip install --user requests pillow
  python3 scripts/download_vehicle_images.py
Then review the output and commit/push the new assets.
"""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse
import re
import sys

import requests
from PIL import Image
from io import BytesIO

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "images" / "vehicles"
OUT.mkdir(parents=True, exist_ok=True)

# Individual photo pages only. Collection/search pages are deliberately excluded.
SOURCES = [
    ("toyota-corolla", "Toyota Corolla", "https://unsplash.com/photos/a-white-car-parked-in-a-parking-lot-x06lguTO7Hg", "Unsplash License", "Unsplash photo page"),
    ("mercedes-c-class", "Mercedes-Benz C-Class", "https://unsplash.com/photos/white-mercedes-benz-c-class-parked-near-trees-during-daytime-aqYhtONnj-8", "Unsplash License", "Unsplash photo page"),
    ("toyota-hilux-chobe", "Toyota Hilux", "https://unsplash.com/photos/white-pickup-truck-parked-in-a-dry-dusty-landscape-KRoyhQCQXHc", "Unsplash License", "Unsplash photo page; Chobe National Park, Botswana"),
    ("toyota-hilux-savanna", "Toyota Hilux", "https://unsplash.com/photos/white-pickup-truck-driving-through-dry-grassy-savanna-JwoibPDe7NA", "Unsplash License", "Unsplash photo page; Botswana"),
    ("toyota-hilux-pexels", "Toyota Hilux", "https://www.pexels.com/photo/black-toyota-hilux-pickup-truck-in-the-parking-lot-18240251/", "Pexels License", "Pexels photo page"),
    ("ford-ranger", "Ford Ranger", "https://www.pexels.com/photo/a-pickup-truck-parked-by-the-roadside-10842901/", "Pexels License", "Pexels photo page; South Africa"),
    ("range-rover-sport-dusk", "Range Rover Sport", "https://www.pexels.com/photo/range-rover-sport-at-dusk-17571484/", "Pexels License", "Pexels photo page"),
    ("range-rover-sport-road", "Range Rover Sport", "https://www.pexels.com/photo/black-range-rover-sport-on-road-in-winter-16510641/", "Pexels License", "Pexels photo page"),
]

class MetaParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.og = None
    def handle_starttag(self, tag, attrs):
        if tag.lower() != "meta":
            return
        a = dict(attrs)
        if a.get("property") == "og:image" or a.get("name") == "twitter:image":
            self.og = a.get("content")

session = requests.Session()
session.headers.update({"User-Agent": "Mozilla/5.0 (compatible; BlessWorldVehicleAssetFetcher/1.0)"})
credits = [
    "# Vehicle image credits and licenses",
    "",
    "Images are sourced from individual Unsplash/Pexels photo pages and stored locally as optimized WebP.",
    "Review each original page for creator attribution and current license terms before commercial publication.",
    "Unsplash License: https://unsplash.com/license",
    "Pexels License: https://www.pexels.com/license/",
    "",
    "| Local file | Vehicle | Original photo page | License |",
    "|---|---|---|---|",
]
ok = 0
for slug, vehicle, page_url, license_name, note in SOURCES:
    try:
        page = session.get(page_url, timeout=40)
        page.raise_for_status()
        parser = MetaParser()
        parser.feed(page.text)
        image_url = parser.og
        if not image_url or not image_url.startswith("https://"):
            raise RuntimeError("Could not find a valid og:image on the source page")
        img_response = session.get(image_url, timeout=60)
        img_response.raise_for_status()
        image = Image.open(BytesIO(img_response.content)).convert("RGB")
        image.thumbnail((1800, 1200), Image.Resampling.LANCZOS)
        target = OUT / f"{slug}.webp"
        image.save(target, "WEBP", quality=82, method=6)
        credits.append(f"| `{target.relative_to(ROOT)}` | {vehicle} | [Source]({page_url}) ({note}) | {license_name} |")
        print(f"OK  {target.relative_to(ROOT)}  {target.stat().st_size // 1024} KB")
        ok += 1
    except Exception as exc:
        print(f"SKIP {slug}: {exc}", file=sys.stderr)
        credits.append(f"| — | {vehicle} | [Source]({page_url}) | {license_name} | Download failed: {exc} |")

(OUT / "CREDITS.md").write_text("\n".join(credits) + "\n", encoding="utf-8")
print(f"\nDownloaded {ok}/{len(SOURCES)} images.")
print("Review public/images/vehicles/CREDITS.md, then commit the new WebP files.")
if ok == 0:
    sys.exit(1)
