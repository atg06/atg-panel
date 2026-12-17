#!/usr/bin/env python3 -I
"""Render one PNG per gallery layout into assets/screens/ (simulated values, no hardware needed).
Usage: python3 -I tools/make-screens.py [path/to/ui/index.html]   (needs: pip install playwright + Chrome)
Re-run after changing the gallery (the gallery is the source, see tools/make-gallery.py), then commit assets/screens/."""
import json, os, sys
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UI = sys.argv[1] if len(sys.argv) > 1 else (os.path.join(ROOT, 'ui', 'index.html') if os.path.exists(os.path.join(ROOT, 'ui', 'index.html')) else os.path.join(ROOT, 'index.html'))
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
OUT = os.path.join(ROOT, 'assets', 'screens')
os.makedirs(OUT, exist_ok=True)
idx = json.load(open(os.path.join(ROOT, 'gallery', 'index.json'), encoding='utf-8'))

keep = {os.path.splitext(e.get('file') or e.get('url'))[0] + '.png' for e in idx}
for fn in sorted(os.listdir(OUT)):   # a screenshot whose layout is gone from the gallery is removed, so README links stay honest
    if fn.endswith('.png') and fn not in keep: os.remove(os.path.join(OUT, fn)); print('removed stale', fn)

with sync_playwright() as p:
    kw = {'executable_path': CHROME} if os.path.exists(CHROME) else {}
    b = p.chromium.launch(args=['--no-sandbox'], **kw)
    for e in idx:
        f = e.get('file') or e.get('url')
        lay = json.load(open(os.path.join(ROOT, 'gallery', f), encoding='utf-8'))
        pg = b.new_page(viewport={'width': 1500, 'height': 1000}, device_scale_factor=1)
        errs = []
        pg.on('pageerror', lambda x: errs.append(str(x)))
        pg.goto('file://' + UI + '?panel=1')
        pg.wait_for_timeout(500)
        pg.evaluate('l => { useLayout(sanitizeLayout(l)); }', lay)
        pg.wait_for_timeout(4000)  # let the intro animation and simulated values settle
        stage = pg.query_selector('#stage')
        out = os.path.join(OUT, os.path.splitext(f)[0] + '.png')
        stage.screenshot(path=out)
        try:  # keep the repo small: max 960 px wide, palette-quantised PNG
            from PIL import Image
            im = Image.open(out).convert('RGB'); im.thumbnail((960, 960), Image.LANCZOS)
            im.quantize(256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(out, optimize=True)
        except ImportError:
            pass
        print(out, 'errors:' if errs else 'ok', errs[:2] if errs else '')
        pg.close()
    b.close()
