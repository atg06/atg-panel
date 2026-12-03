#!/usr/bin/env python3 -I
"""Regenerate gallery/*.json + gallery/index.json from the built-in templates (needs Playwright + Chrome).
Usage: python3 -I tools/make-gallery.py [path/to/index.html]"""
import json, os, sys
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UI = sys.argv[1] if len(sys.argv) > 1 else (os.path.join(ROOT, 'ui', 'index.html') if os.path.exists(os.path.join(ROOT, 'ui', 'index.html')) else os.path.join(ROOT, 'index.html'))
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
G = os.path.join(ROOT, 'gallery')
JOBS = [  # (template, device or None = its own, file, display name)
 ('ATG Nova HUD', 'wide-800', 'atg-nova-hud-800x480', 'ATG Nova HUD 800×480'),
 ('ATG Nova HUD', 'bar-1280', 'atg-nova-hud-1280x400', 'ATG Nova HUD 1280×400'),
 ('ATG Nova HUD', 'aio-round', 'atg-nova-hud-round', 'ATG Nova HUD round AIO'),
 ('ATG Nova HUD', 'qhd-1440', 'atg-nova-hud-1440p', 'ATG Nova HUD monitor 1440p'),
 ('ATG Nova Ember', 'wide-800', 'atg-nova-ember', 'ATG Nova Ember 800×480'),
 ('ATG Nova Emerald', 'wide-800', 'atg-nova-emerald', 'ATG Nova Emerald 800×480'),
 ('Neon Ring (round AIO)', None, 'neon-ring', 'Neon Ring (gold, round)'),
 ('Gamer HUD (800×480)', None, 'gamer-hud', 'Gamer HUD (acid green)'),
 ('Ember Dashboard (1280×400)', None, 'ember-dashboard', 'Ember Dashboard (amber)'),
 ('Cockpit', 'bar-1280', 'cockpit', 'Cockpit (racing)'),
 ('Neon City', 'wide-800', 'neon-city', 'Neon City (magenta + gold)'),
 ('Stealth Carbon (round AIO)', None, 'stealth-carbon', 'Stealth Carbon (crimson)'),
 ('3.5" Compact (480×320)', None, 'compact-3-5in', '3.5" Compact (480×320)'),
 ('Command Center (monitor)', 'qhd-1440', 'command-center-1440p', 'Command Center 1440p'),
 ('Command Center (monitor)', 'uhd-4k', 'command-center-4k', 'Command Center 4K'),
 ('Portrait Stack (monitor)', 'portrait-1080', 'portrait-stack', 'Portrait Stack 1080×1920'),
 ('Overlay Minimal (1080p)', None, 'overlay-minimal', 'Overlay Minimal'),
 ('Corner Compact (1080p)', None, 'corner-compact', 'Corner Compact'),
 ('Corner Detailed (1080p)', None, 'corner-detailed', 'Corner Detailed'),
]
idx = []
with sync_playwright() as p:
    kw = {'executable_path': CHROME} if os.path.exists(CHROME) else {}
    b = p.chromium.launch(args=['--no-sandbox'], **kw)
    pg = b.new_page(viewport={'width': 1400, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file://' + UI); pg.wait_for_timeout(600)
    for tpl, dev, f, name in JOBS:
        lay = pg.evaluate("([t,d]) => { const l = sanitizeLayout(JSON.parse(JSON.stringify(TEMPLATES[t](d || 'none')))); l.name = t; return l; }", [tpl, dev])
        json.dump(lay, open(os.path.join(G, f + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        idx.append({'name': name, 'author': 'ATG', 'file': f + '.json'})
    keep = {e['file'] for e in idx}
    for fn in os.listdir(G):
        if fn.endswith('.json') and fn not in ('index.json', 'games.json') and fn not in keep: os.remove(os.path.join(G, fn)); print('removed stale', fn)
    json.dump(idx, open(os.path.join(G, 'index.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(len(idx), 'layouts; page errors:', errs); b.close()
