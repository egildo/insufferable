# Puts crops side by side with their names: python3 states-and-time-sheet.py out.png file…
import sys, os
from PIL import Image, ImageDraw
out, files = sys.argv[1], sys.argv[2:]
ims = [Image.open(f).convert('RGB') for f in files]
W = int(os.environ.get('W', 1400)); x = y = row = 0; at = []
for im in ims:
    if x and x + im.width > W: x, y, row = 0, y + row + 22, 0
    at.append((x, y)); x += max(im.width, 230) + 12; row = max(row, im.height)
sheet = Image.new('RGB', (max(W, max(i.width for i in ims)), y + row + 22), (128, 128, 128))
d = ImageDraw.Draw(sheet)
for im, (x, y), f in zip(ims, at, files):
    d.text((x + 2, y + 3), os.path.basename(f)[:-4], fill=(0, 0, 0)); sheet.paste(im, (x, y + 16))
sheet.save(out)
