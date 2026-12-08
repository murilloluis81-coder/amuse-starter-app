#!/usr/bin/env python3
"""Build the scanner's ORB index from the app's local artwork references.

Requires opencv-python-headless. Run from any directory with
python3 scripts/build_art_scan_index.py.
"""
import base64
import json
from pathlib import Path

import cv2
import numpy as np


ROOT = Path(__file__).resolve().parents[1]
LONG_EDGE = 840
FEATURES = 1000


def encode(data: bytes) -> str:
    return base64.b64encode(data).decode("ascii")


def main():
    records = json.loads((ROOT / "src/data/madrid/artwork-images.json").read_text())
    orb = cv2.ORB_create(FEATURES)
    index = []
    for artwork_id, record in records.items():
        if record["status"] != "ready":
            continue
        path = ROOT / "public" / record["assetPath"].lstrip("/")
        image = cv2.imread(str(path), cv2.IMREAD_GRAYSCALE)
        if image is None:
            raise ValueError(f"Unable to read reference image: {path}")
        height, width = image.shape
        scale = min(1, LONG_EDGE / max(width, height))
        width, height = round(width * scale), round(height * scale)
        image = cv2.resize(image, (width, height), interpolation=cv2.INTER_AREA)
        points, descriptors = orb.detectAndCompute(cv2.equalizeHist(image), None)
        if descriptors is None or len(points) < 20:
            raise ValueError(f"Too few visual features: {artwork_id}")
        coordinates = np.rint([p.pt for p in points]).astype("<u2")
        index.append([artwork_id, width, height, encode(coordinates.tobytes()), encode(descriptors.tobytes())])

    output = ROOT / "public/art-scanner-index.json"
    output.write_text(json.dumps({"version": 1, "references": index}, separators=(",", ":")) + "\n")
    print(f"Indexed {len(index)} references ({output.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
