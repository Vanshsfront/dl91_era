#!/usr/bin/env python3
"""
Remove background from group photo and extract each person as a separate image.
"""

import os
from pathlib import Path
from PIL import Image
import numpy as np

INPUT_PATH = "/Users/vanshsood/Projects/dl91/(3) Instagram_files/500841954_18044422295565998_7200929797993015674_n.jpg"
OUTPUT_DIR = "/Users/vanshsood/Projects/dl91/output"


def remove_background(img: Image.Image) -> Image.Image:
    from rembg import remove
    return remove(img)


def detect_persons(input_path: str):
    from ultralytics import YOLO
    model = YOLO("yolo11n.pt")
    results = model(input_path, classes=[0], conf=0.3)  # class 0 = person
    return results


def main():
    output_dir = Path(OUTPUT_DIR)
    output_dir.mkdir(exist_ok=True)

    img = Image.open(INPUT_PATH)
    print(f"Image size: {img.size}")

    # 1. Full image background removal
    print("Removing background from full group photo...")
    full_no_bg = remove_background(img)
    final_path = output_dir / "final.png"
    full_no_bg.save(final_path)
    print(f"  Saved: {final_path}")

    # 2. Detect each person
    print("Detecting people in image...")
    results = detect_persons(INPUT_PATH)

    boxes_list = []
    for result in results:
        for box in result.boxes:
            x1, y1, x2, y2 = map(int, box.xyxy[0])
            conf = float(box.conf[0])
            boxes_list.append((x1, y1, x2, y2, conf))

    # Sort left-to-right, top-to-bottom (by vertical center then horizontal center)
    boxes_list.sort(key=lambda b: (round((b[1] + b[3]) / 2 / 200), (b[0] + b[2]) / 2))

    print(f"  Found {len(boxes_list)} people")

    # 3. Crop each person, remove background, save
    for i, (x1, y1, x2, y2, conf) in enumerate(boxes_list, start=1):
        # Add padding proportional to box size
        w, h = x2 - x1, y2 - y1
        pad_x = int(w * 0.08)
        pad_y = int(h * 0.05)
        x1p = max(0, x1 - pad_x)
        y1p = max(0, y1 - pad_y)
        x2p = min(img.width, x2 + pad_x)
        y2p = min(img.height, y2 + pad_y)

        crop = img.crop((x1p, y1p, x2p, y2p))
        print(f"  Person {i}: box=({x1},{y1},{x2},{y2}) conf={conf:.2f} — removing background...")
        crop_no_bg = remove_background(crop)

        out_path = output_dir / f"person_{i}.png"
        crop_no_bg.save(out_path)
        print(f"    Saved: {out_path}")

    print("\nDone! All files saved to:", OUTPUT_DIR)


if __name__ == "__main__":
    main()
