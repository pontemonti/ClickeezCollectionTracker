from PIL import Image
import os

SRC = "collection-sheets/series3-scan.jpg"
OUT = "assets/img/series3"
os.makedirs(OUT, exist_ok=True)

img = Image.open(SRC).convert("RGB")
IW, IH = img.size

GRID_TOP = 125
PITCH_Y = 100
CONTENT_H = 72

# (x0, pitch_x, content_w, ids)
PANELS = {
    "magical-glow": (5, 112, 112, list(range(103, 115))),
    "baked-goodies": (385, 120, 115, list(range(115, 127))),
    "forest-pals": (753, 140, 115, list(range(127, 139))),
    "pink-life": (1153, 140, 115, list(range(139, 151))),
}

boxes = {}

for panel_name, (x0, pitch_x, content_w, ids) in PANELS.items():
    for i, char_id in enumerate(ids):
        row = i // 3
        col = i % 3
        left = x0 + col * pitch_x
        top = GRID_TOP + row * PITCH_Y
        right = left + content_w
        bottom = top + CONTENT_H
        boxes[char_id] = (left, top, right, bottom)

# Epic: 152-163, 6 cols x 2 rows
EPIC_X0 = 5
EPIC_PITCH_X = 121
EPIC_CONTENT_W = 105
EPIC_TOP = 585
EPIC_PITCH_Y = 200
EPIC_CONTENT_H = 150
epic_ids = list(range(152, 164))
for i, char_id in enumerate(epic_ids):
    row = i // 6
    col = i % 6
    left = EPIC_X0 + col * EPIC_PITCH_X
    top = EPIC_TOP + row * EPIC_PITCH_Y
    right = left + EPIC_CONTENT_W
    bottom = top + EPIC_CONTENT_H
    boxes[char_id] = (left, top, right, bottom)

# X-clusive: 164-167
XCL_X0 = 765
XCL_PITCH_X = 110
XCL_CONTENT_W = 95
xcl_ids = [164, 165, 166, 167]
for i, char_id in enumerate(xcl_ids):
    left = XCL_X0 + i * XCL_PITCH_X
    boxes[char_id] = (left, 575, left + XCL_CONTENT_W, 665)

# Legendary: 2x2 grid
leg_rows = [[168, 169], [170, 171]]
for r, row_ids in enumerate(leg_rows):
    for c, char_id in enumerate(row_ids):
        left = XCL_X0 + c * XCL_PITCH_X
        top = 720 + r * 100
        boxes[char_id] = (left, top, left + XCL_CONTENT_W, top + 95)

# Limited Edition
boxes[172] = (1000, 720, 1200, 920)

boxes[150] = (1410, 400, 1500, 480)
boxes[151] = (1395, 505, 1500, 600)

for char_id, box in boxes.items():
    left, top, right, bottom = box
    left = max(0, min(left, IW - 1))
    top = max(0, min(top, IH - 1))
    right = max(left + 1, min(IW, right))
    bottom = max(top + 1, min(IH, bottom))
    crop = img.crop((left, top, right, bottom))
    crop.save(f"{OUT}/{char_id}.jpg", quality=90)

print(f"Cropped {len(boxes)} characters")
