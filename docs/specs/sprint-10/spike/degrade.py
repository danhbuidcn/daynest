# Harder copies (held out from rule tuning): 7 degree tilt, blur 1.5, scale 0.7 — a careless phone shot.
import json, sys
from PIL import Image, ImageFilter
src, out = sys.argv[1], sys.argv[2]
meta = [m for m in json.load(open(f'{src}/meta.json')) if m['file'][:3] in {f'r{i:02d}' for i in range(1, 13)}]
for m in meta:
    im = Image.open(f"{src}/{m['file']}.jpg").convert('L')
    im = im.rotate(7, expand=True, fillcolor=250).filter(ImageFilter.GaussianBlur(1.5))
    im.resize((int(im.width * 0.7), int(im.height * 0.7))).convert('RGB').save(f"{out}/{m['file']}.jpg", quality=55)
json.dump(meta, open(f'{out}/meta.json', 'w'), ensure_ascii=False)
