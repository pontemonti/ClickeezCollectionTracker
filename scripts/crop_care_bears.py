from PIL import Image
import os

SRC = "collection-sheets/care-bears-scan.jpg"
OUT = "assets/img/care-bears"
os.makedirs(OUT, exist_ok=True)

img = Image.open(SRC).convert("RGB")
IW, IH = img.size

GRID_TOP = 140
PITCH_Y = 140
CONTENT_H = 78
X0 = 513
PITCH_X = 142
CONTENT_W = 110

boxes = {}

# Common: rows aren't evenly spaced in this scan, so each row's top is calibrated
# individually rather than derived from a single global pitch.
ROW_TOPS = [140, 280, 400, 545, 620]
for row, row_top in enumerate(ROW_TOPS):
    for col in range(5):
        char_id = row * 5 + col + 1
        left = X0 + col * PITCH_X
        boxes[char_id] = (left, row_top, left + CONTENT_W, row_top + CONTENT_H)

# Epic: 26-28 (top row of 3), 29-30 (bottom row of 2, centered)
ep_row1_x0 = 25
ep_row1_pitch = 158
ep_w = 145
for i, char_id in enumerate([26, 27, 28]):
    left = ep_row1_x0 + i * ep_row1_pitch
    boxes[char_id] = (left, 525, left + ep_w, 725)

ep_row2_x0 = 95
ep_row2_pitch = 215
for i, char_id in enumerate([29, 30]):
    left = ep_row2_x0 + i * ep_row2_pitch
    boxes[char_id] = (left, 720, left + ep_w, 905)

# Legendary: 31-32
leg_x0 = 498
leg_pitch = 182
for i, char_id in enumerate([31, 32]):
    left = leg_x0 + i * leg_pitch
    boxes[char_id] = (left, 795, left + 150, 905)

# Limited Edition: 33
boxes[33] = (1265, 450, 1430, 690)

# Bonus charms (not part of the 33-character total)
charm_x0 = 858
charm_pitch = 150
for i, cid in enumerate(["c1", "c2", "c3", "c4", "c5"]):
    left = charm_x0 + i * charm_pitch
    boxes[cid] = (left, 793, left + 100, 900)

for char_id, box in boxes.items():
    left, top, right, bottom = box
    left = max(0, min(left, IW - 1))
    top = max(0, min(top, IH - 1))
    right = max(left + 1, min(IW, right))
    bottom = max(top + 1, min(IH, bottom))
    crop = img.crop((left, top, right, bottom))
    crop.save(f"{OUT}/{char_id}.jpg", quality=90)

print(f"Cropped {len(boxes)} characters")
