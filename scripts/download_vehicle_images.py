#!/usr/bin/env python3
"""Download verified direct vehicle-photo assets, optimize them as WebP, and write credits.

Run from the repository root:
  python3 -m pip install requests Pillow
  python3 scripts/download_vehicle_images.py
"""
from io import BytesIO
from pathlib import Path
import sys

import requests
from PIL import Image, UnidentifiedImageError

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "images" / "vehicles"

# Direct image-CDN URLs avoid scraping photo pages, which block GitHub Actions.
# Each source page remains recorded for license and photographer credit.
SOURCES = [
    ("toyota-corolla", "Toyota Corolla", "https://images.unsplash.com/photo-1642130204821-74126d1cb88e?auto=format&fit=crop&fm=jpg&q=85&w=1800", "https://unsplash.com/photos/a-white-car-parked-in-a-parking-lot-x06lguTO7Hg", "Unsplash License", "2018 Toyota Corolla XSE; photographer Clementine"),
    ("mercedes-c-class", "Mercedes-Benz C-Class", "https://images.unsplash.com/photo-1622594247243-749afe4cf9b9?auto=format&fit=crop&fm=jpg&q=85&w=1800", "https://unsplash.com/photos/white-mercedes-benz-c-class-parked-near-trees-during-daytime-aqYhtONnj-8", "Unsplash License", "Mercedes-Benz C-Class; photographer Rei Yamazaki"),
    ("toyota-hilux-chobe", "Toyota Hilux", "https://images.unsplash.com/photo-1759213281196-6c5e463b3021?auto=format&fit=crop&fm=jpg&q=85&w=1800", "https://unsplash.com/photos/white-pickup-truck-parked-in-a-dry-dusty-landscape-KRoyhQCQXHc", "Unsplash License", "Toyota Hilux, Chobe National Park, Botswana; photographer Ed Wingate"),
    ("toyota-hilux-savanna", "Toyota Hilux", "https://images.unsplash.com/photo-1759131384820-c710de76997c?auto=format&fit=crop&fm=jpg&q=85&w=1800", "https://unsplash.com/photos/white-pickup-truck-driving-through-dry-grassy-savanna-JwoibPDe7NA", "Unsplash License", "Toyota Hilux on Makgadikgadi salt pans, Botswana; photographer Ed Wingate"),
    ("toyota-hilux-pexels", "Toyota Hilux", "https://images.pexels.com/photos/18240251/pexels-photo-18240251.jpeg?cs=srgb&fm=jpg", "https://www.pexels.com/photo/black-toyota-hilux-pickup-truck-in-the-parking-lot-18240251/", "Pexels License", "Black Toyota Hilux; photographer Mohsin Mirza"),
    ("ford-ranger", "Ford Ranger", "https://images.pexels.com/photos/10842901/pexels-photo-10842901.jpeg?cs=srgb&fm=jpg", "https://www.pexels.com/photo/a-pickup-truck-parked-by-the-roadside-10842901/", "Pexels License", "Blue Ford Ranger in Dorset, KwaZulu-Natal, South Africa; photographer Timothy Works"),
    ("range-rover-sport-dusk", "Range Rover Sport", "https://images.pexels.com/photos/17571484/pexels-photo-17571484.jpeg?cs=srgb&fm=jpg", "https://www.pexels.com/photo/range-rover-sport-at-dusk-17571484/", "Pexels License", "Range Rover Sport at dusk; photographer Geancarlo Peruzzolo"),
    ("range-rover-sport-road", "Range Rover Sport", "https://images.pexels.com/photos/16510641/pexels-photo-16510641.jpeg?cs=srgb&fm=jpg", "https://www.pexels.com/photo/black-range-rover-sport-on-road-in-winter-16510641/", "Pexels License", "Black Range Rover Sport; photographer Luke Miller"),
]


def write_credits(rows):
    credits = [
        "# Vehicle image credits and licenses",
        "",
        "Images are downloaded from direct image-CDN URLs and stored locally as optimized WebP.",
        "Original photo pages are linked below for photographer details and license records.",
        "Unsplash License: https://unsplash.com/license",
        "Pexels License: https://www.pexels.com/license/",
        "",
        "| Local file | Vehicle | Original photo page | License | Photographer / notes |",
        "|---|---|---|---|---|",
        *rows,
    ]
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "CREDITS.md").write_text("\n".join(credits) + "\n", encoding="utf-8")


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    session = requests.Session()
    session.headers.update({"User-Agent": "BlessWorldVehicleAssetFetcher/2.0"})
    credits_rows = []
    successes = 0

    for slug, vehicle, image_url, page_url, license_name, note in SOURCES:
        target = OUT / f"{slug}.webp"
        temporary = OUT / f".{slug}.webp.tmp"
        try:
            response = session.get(image_url, timeout=60)
            response.raise_for_status()
            content_type = response.headers.get("Content-Type", "").lower()
            if "image/" not in content_type:
                raise RuntimeError(f"direct asset returned non-image content type: {content_type or 'missing'}")
            with Image.open(BytesIO(response.content)) as source_image:
                source_image.load()
                image = source_image.convert("RGB")
            image.thumbnail((1800, 1200), Image.Resampling.LANCZOS)
            image.save(temporary, format="WEBP", quality=82, method=6)
            with Image.open(temporary) as check:
                check.verify()
                if check.format != "WEBP" or check.width > 1800 or check.height > 1200:
                    raise RuntimeError("encoded output failed WebP/dimension validation")
            temporary.replace(target)

            relative_path = target.relative_to(ROOT).as_posix()
            size_kb = target.stat().st_size // 1024
            print(f"OK  {relative_path}  {size_kb} KB")
            credits_rows.append(f"| `{relative_path}` | {vehicle} | [Source]({page_url}) | {license_name} | {note} |")
            successes += 1
        except (requests.RequestException, OSError, UnidentifiedImageError, ValueError, RuntimeError) as exc:
            temporary.unlink(missing_ok=True)
            print(f"FAIL {slug}: {exc}", file=sys.stderr)
            credits_rows.append(f"| — | {vehicle} | [Source]({page_url}) | {license_name} | Download failed: {exc} |")
        except Exception as exc:
            temporary.unlink(missing_ok=True)
            print(f"FAIL {slug}: unexpected error: {exc}", file=sys.stderr)
            credits_rows.append(f"| — | {vehicle} | [Source]({page_url}) | {license_name} | Download failed: {exc} |")

    write_credits(credits_rows)
    failures = len(SOURCES) - successes
    print(f"\nDownload summary: {successes} successful, {failures} failed, {len(SOURCES)} configured.")
    print(f"Credits written to {OUT.relative_to(ROOT) / 'CREDITS.md'}")
    if successes == 0:
        print("ERROR: no vehicle images were downloaded successfully.", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
