from PIL import Image
import os

SRC = "collection-sheets/winter-holiday-scan.jpg"
OUT = "assets/img/winter-holiday"
os.makedirs(OUT, exist_ok=True)

img = Image.open(SRC).convert("RGB")

boxes = {
    173: (100, 195, 300, 435),
    174: (490, 195, 695, 435),
    175: (875, 195, 1090, 435),
    176: (100, 505, 300, 750),
    177: (490, 505, 695, 750),
}

for char_id, box in boxes.items():
    crop = img.crop(box)
    crop.save(f"{OUT}/{char_id}.jpg", quality=90)

print(f"Cropped {len(boxes)} characters")
