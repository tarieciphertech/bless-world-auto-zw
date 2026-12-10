#!/usr/bin/env python3
"""Download vehicle photos, optimize them as WebP, and write source credits.

Run from the repository root:
  python3 -m pip install requests Pillow
  python3 scripts/download_vehicle_images.py
"""
from html.parser import HTMLParser
from io import BytesIO
from pathlib import Path
import sys

import requests
from PIL import Image, UnidentifiedImageError

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "images" / "vehicles"

# Individual photo pages only. Collection/search pages are deliberately excluded.
SOURCES = [
    ("toyota-corolla", "Toyota Corolla", "https://unsplash.com/photos/a-white-car-parked-in-a-parking-lot-x06lguTO7Hg", "Unsplash License", "Unsplash photo page"),
    ("mercedes-c-class", "Mercedes-Benz C-Class", "https://unsplash.com/photos/white-mercedes-benz-c-class-parked-near-trees-during-daytime-aqYhtONnj-8", "Unsplash License", "Unsplash photo page"),
    ("toyota-hilux-chobe", "Toyota Hilux", "https://unsplash.com/photos/white-pickup-truck-parked-in-a-dry-dusty-landscape-KRoyhQCQXHc", "Unsplash License", "Unsplash photo page; Chobe National Park"),
    ("toyota-hilux-savanna", "Toyota Hilux", "https://unsplash.com/photos/white-pickup-truck-driving-through-dry-grassy-savanna-JwoibPDe7NA", "Unsplash License", "Unsplash photo page; Botswana"),
    ("toyota-hilux-pexels", "Toyota Hilux", "https://www.pexels.com/photo/black-toyota-hilux-pickup-truck-in-the-parking-lot-18240251/", "Pexels License", "Pexels photo page"),
    ("ford-ranger", "Ford Ranger", "https://www.pexels.com/photo/a-pickup-truck-parked-by-the-roadside-10842901/", "Pexels License", "Pexels photo page; South Africa"),
    ("range-rover-sport-dusk", "Range Rover Sport", "https://www.pexels.com/photo/range-rover-sport-at-dusk-17571484/", "Pexels License", "Pexels photo page"),
    ("range-rover-sport-road", "Range Rover Sport", "https://www.pexels.com/photo/black-range-rover-sport-on-road-in-winter-16510641/", "Pexels License", "Pexels photo page"),
]


class MetaParser(HTMLParser):
    """Find an Open Graph or Twitter image URL in a photo page."""

    def __init__(self):
        super().__init__()
        self.image_url = None

    def handle_starttag(self, tag, attrs):
        if tag.lower() != "meta":
            return
        attrs = {key.lower(): value for key, value in attrs if key}
        if attrs.get("property", "").lower() == "og:image" or attrs.get("name", "").lower() == "twitter:image":
            self.image_url = attrs.get("content")
            if self.image_url:
                return


def write_credits(rows):
    credits = [
        "# Vehicle image credits and licenses",
        "",
        "Images are sourced from the individual Unsplash/Pexels photo pages below and stored locally as optimized WebP.",
        "Check each source page for the photographer's attribution details and review current license terms before publication.",
        "Unsplash License: https://unsplash.com/license",
        "Pexels License: https://www.pexels.com/license/",
        "",
        "| Local file | Vehicle | Original photo page | License | Notes/status |",
        "|---|---|---|---|---|",
        *rows,
    ]
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "CREDITS.md").write_text("\n".join(credits) + "\n", encoding="utf-8")


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    session = requests.Session()
    session.headers.update({"User-Agent": "Mozilla/5.0 (compatible; BlessWorldVehicleAssetFetcher/1.0)"})
    credits_rows = []
    successes = 0

    for slug, vehicle, page_url, license_name, note in SOURCES:
        target = OUT / f"{slug}.webp"
        temporary = OUT / f".{slug}.webp.tmp"
        try:
            page = session.get(page_url, timeout=40)
            page.raise_for_status()
            parser = MetaParser()
            parser.feed(page.text)
            image_url = parser.image_url
            if not image_url or not image_url.startswith("https://"):
                raise RuntimeError("could not find a valid HTTPS og:image/twitter:image URL")

            response = session.get(image_url, timeout=60)
            response.raise_for_status()
            with Image.open(BytesIO(response.content)) as source_image:
                source_image.load()
                image = source_image.convert("RGB")
            image.thumbnail((1800, 1200), Image.Resampling.LANCZOS)
            image.save(temporary, format="WEBP", quality=82, method=6)
            # Reopen the encoded file before publishing it at the final path.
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
