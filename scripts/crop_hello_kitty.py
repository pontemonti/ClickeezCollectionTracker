from PIL import Image
import os

SRC = "collection-sheets/hello-kitty-scan.jpg"
OUT = "assets/img/hello-kitty"
os.makedirs(OUT, exist_ok=True)

img = Image.open(SRC).convert("RGB")
IW, IH = img.size

# (x0, top, pitch_x, content_w, content_h, ids) - each theme row calibrated independently
ROWS = [
    (390, 78, 152, 110, 110, list(range(1, 6))),     # Pretty Pastels
    (390, 213, 153, 110, 110, list(range(6, 11))),    # Fruity Picnic
    (392, 393, 150, 110, 110, list(range(11, 16))),   # Sunny Paradise
]

boxes = {}

for x0, top, pitch_x, content_w, content_h, ids in ROWS:
    for i, char_id in enumerate(ids):
        left = x0 + i * pitch_x
        boxes[char_id] = (left, top, left + content_w, top + content_h)

# Classics: 16-23, single row of 8
CL_X0 = 58
CL_PITCH = 130
CL_W = 90
CL_TOP = 565
CL_H = 85
for i, char_id in enumerate(range(16, 24)):
    left = CL_X0 + i * CL_PITCH
    boxes[char_id] = (left, CL_TOP, left + CL_W, CL_TOP + CL_H)

# Epic: 24-28
EP_X0 = 22
EP_PITCH = 150
EP_W = 100
EP_TOP = 720
EP_H = 175
for i, char_id in enumerate(range(24, 29)):
    left = EP_X0 + i * EP_PITCH
    boxes[char_id] = (left, EP_TOP, left + EP_W, EP_TOP + EP_H)

# Legendary: 29-30
LEG_X0 = 830
LEG_PITCH = 150
for i, char_id in enumerate([29, 30]):
    left = LEG_X0 + i * LEG_PITCH
    boxes[char_id] = (left, 720, left + 100, 830)

boxes[20] = (615, 550, 720, 650)
boxes[21] = (770, 550, 870, 655)
boxes[22] = (895, 550, 995, 655)
boxes[23] = (1015, 550, 1118, 655)
boxes[8] = (700, 222, 810, 330)
boxes[30] = (1030, 715, 1130, 825)

# Limited Edition: 31
boxes[31] = (1195, 450, 1345, 650)

# Bonus charms (not part of the 31-character total)
boxes["c1"] = (1165, 705, 1260, 775)
boxes["c2"] = (1245, 705, 1340, 775)
boxes["c3"] = (1375, 705, 1470, 775)
boxes["c4"] = (1195, 775, 1290, 845)
boxes["c5"] = (1335, 775, 1430, 845)

for char_id, box in boxes.items():
    left, top, right, bottom = box
    left = max(0, min(left, IW - 1))
    top = max(0, min(top, IH - 1))
    right = max(left + 1, min(IW, right))
    bottom = max(top + 1, min(IH, bottom))
    crop = img.crop((left, top, right, bottom))
    crop.save(f"{OUT}/{char_id}.jpg", quality=90)

print(f"Cropped {len(boxes)} characters")
