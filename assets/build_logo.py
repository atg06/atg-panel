#!/usr/bin/env python3
"""Generates the ATG Panel logo set. Original artwork: letters are drawn as pen strokes
(centre-line Béziers + a pointed-pen width model) and exported as filled SVG paths."""
import math, os, subprocess, sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

OUT = os.path.dirname(os.path.abspath(__file__))
C1, C2, C3 = '#2fd3f5', '#8d63ff', '#ffa83a'   # cyan -> violet -> amber (one family)

# ---------- pen model ----------
def bez(p0, p1, p2, p3, t):
    u = 1 - t
    return (u**3*p0[0] + 3*u*u*t*p1[0] + 3*u*t*t*p2[0] + t**3*p3[0],
            u**3*p0[1] + 3*u*u*t*p1[1] + 3*u*t*t*p2[1] + t**3*p3[1])

def sample(segs, n=26):
    pts = []
    for si, s in enumerate(segs):
        for i in range(n + (1 if si == len(segs) - 1 else 0)):
            pts.append(bez(*s, i / n))
    return pts

def smooth_closed(pts):
    """Catmull-Rom -> cubic Béziers through all points (closed)."""
    n = len(pts); d = f'M{pts[0][0]:.1f},{pts[0][1]:.1f}'
    for i in range(n):
        p0, p1, p2, p3 = pts[(i-1) % n], pts[i], pts[(i+1) % n], pts[(i+2) % n]
        c1 = (p1[0] + (p2[0]-p0[0])/6, p1[1] + (p2[1]-p0[1])/6)
        c2 = (p2[0] - (p3[0]-p1[0])/6, p2[1] - (p3[1]-p1[1])/6)
        d += f'C{c1[0]:.1f},{c1[1]:.1f} {c2[0]:.1f},{c2[1]:.1f} {p2[0]:.1f},{p2[1]:.1f}'
    return d + 'Z'

def stroke(segs, tmin=3.0, tmax=17.0, power=1.3, taper_in=0.10, taper_out=0.14, mode='pen', n=26, thin_end=1.2, cap_in='point', cap_out='point'):
    pts = sample(segs, n)
    L = []; R = []
    N = len(pts)
    for i, p in enumerate(pts):
        a = pts[max(0, i-1)]; b = pts[min(N-1, i+1)]
        dx, dy = b[0]-a[0], b[1]-a[1]; m = math.hypot(dx, dy) or 1
        tx, ty = dx/m, dy/m
        if mode == 'pen':      # pointed pen: heavy on down-strokes, hairline on up/horizontal strokes
            s = max(0.0, ty) ** power
            w = tmin + (tmax - tmin) * s
        else:                  # constant
            w = tmin
        u = i / (N-1)
        ramp = 1.0
        rf = lambda x, c: math.sqrt(max(0.0, 1-(1-x)**2)) if c == 'round' else x ** 0.7
        if taper_in and cap_in != 'round' and u < taper_in: ramp = min(ramp, rf(u/taper_in, cap_in))
        if taper_out and u > 1-taper_out: ramp = min(ramp, rf((1-u)/taper_out, cap_out))
        w = max(thin_end, w * ramp) if ramp < 1 else w
        nx, ny = -ty, tx
        L.append((p[0] + nx*w/2, p[1] + ny*w/2)); R.append((p[0] - nx*w/2, p[1] - ny*w/2))
    # thin the outline a little for smaller files
    step = 2
    Ls = L[::step] + ([L[-1]] if (N-1) % step else []); Rs = R[::step] + ([R[-1]] if (N-1) % step else [])
    # duplicate the four corner points so the flat ends stay crisp under Catmull-Rom smoothing
    if cap_in == 'round' and mode == 'pen':      # start corners stay soft: they hide inside the round cap
        poly = Ls + [Ls[-1]] + [Rs[-1]]*2 + Rs[::-1][1:]
    else:
        poly = Ls[:1]*2 + Ls[1:] + [Ls[-1]] + [Rs[-1]]*2 + Rs[::-1][1:] + [Rs[0]]
    d = smooth_closed(poly)
    if cap_in == 'round' and mode == 'pen':
        a, b = pts[0], pts[min(N-1, 2)]
        dyy = b[1]-a[1]; mm = math.hypot(b[0]-a[0], dyy) or 1
        w0 = tmin + (tmax - tmin) * max(0.0, dyy/mm) ** power
        r = w0/2
        d += f'M{a[0]-r:.1f},{a[1]:.1f}a{r:.1f},{r:.1f} 0 1,0 {2*r:.1f},0a{r:.1f},{r:.1f} 0 1,0 {-2*r:.1f},0Z'
    return d

# ---------- the script "atg" (all coordinates hand-set) ----------
# canvas 1000 x 560, baseline y=330, x-height line y=215, ascender y=92, descender y~470
S = []
# a : bowl, stem, exit hairline
S.append(stroke([((236,219),(194,205),(124,232),(117,284)), ((117,284),(112,328),(158,349),(198,323)), ((198,323),(218,310),(235,264),(243,218))], tmin=5, tmax=25, power=1.15))
S.append(stroke([((243,218),(242,254),(237,302),(234,326)), ((234,326),(232,346),(270,346),(322,264))], tmin=5, tmax=27, taper_in=0.05, taper_out=0.24, cap_in='round'))
# t : tall stem, short exit flick
S.append(stroke([((356,90),(354,160),(346,262),(342,316)), ((342,316),(339,343),(370,354),(404,322)), ((404,322),(414,312),(424,300),(434,286))], tmin=5, tmax=28, taper_in=0.045, taper_out=0.2, cap_in='round'))
# t : long cross-bar swash, rises and curls up at the right end
S.append(stroke([((262,200),(330,186),(490,176),(650,184)), ((650,184),(722,188),(782,168),(812,126)), ((812,126),(826,104),(808,86),(792,96))], tmin=7.5, mode='const', taper_in=0.14, taper_out=0.2, thin_end=2.0))
# g : bowl
S.append(stroke([((520,214),(488,204),(448,236),(448,286)), ((448,286),(448,330),(494,350),(530,322)), ((530,322),(552,304),(562,262),(568,218))], tmin=5, tmax=25, power=1.15))
# g : stem + descender loop that turns into a long under-sweep
S.append(stroke([((568,218),(570,300),(566,372),(558,414)), ((558,414),(550,462),(498,488),(460,464)), ((460,464),(434,447),(442,418),(472,420))], tmin=5, tmax=27, taper_in=0.05, taper_out=0.0, cap_in='round'))
S.append(stroke([((472,420),(530,424),(570,500),(710,500)), ((710,500),(800,500),(880,486),(940,438))], tmin=5, tmax=13, power=0.8, taper_in=0.0, taper_out=0.34, thin_end=2.0))
WORD_BODY = ''.join(f'<path d="{d}"/>' for d in S)
WORD_BOX = (60, 56, 900, 470)   # x, y, w, h  (visible art bounds)

# ---------- text (outlined, so SVGs need no fonts) ----------
def text_path(font_path, text, size, tracking=0.0):
    f = TTFont(font_path); gs = f.getGlyphSet(); cmap = f.getBestCmap(); upm = f['head'].unitsPerEm
    sc = size / upm; x = 0.0; d = ''
    for ch in text:
        g = cmap.get(ord(ch))
        if not g: x += size*0.3; continue
        pen = SVGPathPen(gs); tp = TransformPen(pen, (sc, 0, 0, -sc, x, 0)); gs[g].draw(tp); d += pen.getCommands()
        x += gs[g].width * sc + tracking
    return d, x - tracking
INTER = '/usr/share/fonts/opentype/inter/Inter-Bold.otf'
INTER_M = '/usr/share/fonts/opentype/inter/Inter-SemiBold.otf'

GRAD = lambda i, x1=0, x2=1000: f'<linearGradient id="{i}" gradientUnits="userSpaceOnUse" x1="{x1}" y1="0" x2="{x2}" y2="0"><stop offset="0" stop-color="{C1}"/><stop offset=".52" stop-color="{C2}"/><stop offset="1" stop-color="{C3}"/></linearGradient>'

def svg(w, h, body, defs='', vb=None, bg=None):
    vb = vb or f'0 0 {w} {h}'
    r = f'<rect width="100%" height="100%" fill="{bg}"/>' if bg else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="{vb}"><defs>{defs}</defs>{r}{body}</svg>'

def write(name, s):
    open(os.path.join(OUT, name), 'w').write(s)

# ---------- 1. wordmark (+ PANEL) ----------
pd, pw = text_path(INTER, 'PANEL', 46, tracking=30)
panel_x = 500 - pw/2 + 20
def wordmark(fill, defs, panel_fill, glow=True):
    gl = '<filter id="gl" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="9"/></filter>' if glow else ''
    g = f'<g fill="{fill}" filter="url(#gl)" opacity=".28">{WORD_BODY}</g>' if glow else ''
    body = f'{g}<g fill="{fill}">{WORD_BODY}</g><g transform="translate({panel_x:.1f},548)" fill="{panel_fill}" opacity=".92"><path d="{pd}"/></g>'
    return svg(1000, 580, body, defs + gl, vb='0 40 1000 540')
write('atg-wordmark.svg', wordmark('url(#g)', GRAD('g'), 'url(#g)'))
write('atg-wordmark-white.svg', wordmark('#ffffff', '', '#ffffff', glow=False))
write('atg-wordmark-black.svg', wordmark('#0b0d12', '', '#0b0d12', glow=False))

# ---------- 2. mark: calligraphic capital A in a squircle ----------
M = []
M.append(stroke([((140,414),(184,318),(234,200),(268,108))], tmin=12, tmax=12, mode='const', taper_in=0.0, taper_out=0.06, thin_end=5, cap_out='round'))      # left hair-stroke
M.append(stroke([((268,108),(284,216),(312,330),(352,414))], tmin=18, tmax=58, power=1.0, taper_in=0.0, taper_out=0.10, cap_in='round'))     # heavy right down-stroke
M.append(stroke([((170,322),(240,306),(330,308),(404,284)), ((404,284),(428,276),(438,256),(424,248))], tmin=11, mode='const', taper_in=0.12, taper_out=0.22, thin_end=3))  # cross-bar swash
MARK_BODY = ''.join(f'<path d="{d}"/>' for d in M)
def mark_inner(p, bg=True):
    sq = (f'<rect x="14" y="14" width="484" height="484" rx="118" fill="#0c0f16"/>'
          f'<rect x="14" y="14" width="484" height="484" rx="118" fill="url(#{p}r)"/>'
          f'<rect x="14" y="14" width="484" height="484" rx="118" fill="none" stroke="url(#{p}g)" stroke-width="12"/>') if bg else ''
    defs = (GRAD(p+'g', 120, 440) +
            f'<radialGradient id="{p}r" cx=".3" cy=".18" r=".9"><stop offset="0" stop-color="{C2}" stop-opacity=".24"/><stop offset="1" stop-color="{C2}" stop-opacity="0"/></radialGradient>'
            f'<filter id="{p}f" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="10"/></filter>')
    body = (f'{sq}<g transform="translate(-14,0)"><g fill="url(#{p}g)" filter="url(#{p}f)" opacity=".45">{MARK_BODY}</g><g fill="url(#{p}g)">{MARK_BODY}</g></g>')
    return defs, body
md, mb = mark_inner('m')
write('atg-mark.svg', svg(512, 512, mb, md, vb='0 0 512 512'))

# ---------- 3. badge: [mark] atg  PANEL ----------
bd, bw = text_path(INTER, 'PANEL', 40, tracking=18)
ad, aw = text_path(INTER_M, 'GAME HUD  ·  SENSORS', 13, tracking=4.5)
bmd, bmb = mark_inner('q')
sc_w = 0.46
badge_defs = (GRAD('bg2', 30, 970) + bmd +
    f'<linearGradient id="bg3" gradientUnits="userSpaceOnUse" x1="280" y1="0" x2="670" y2="0"><stop offset="0" stop-color="{C1}"/><stop offset=".55" stop-color="{C2}"/><stop offset="1" stop-color="{C3}"/></linearGradient>')
badge_body = (
    '<rect x="6" y="6" width="988" height="288" rx="30" fill="#0c0f16"/>'
    '<path d="M6,60 V36 a30,30 0 0 1 30,-30 H64 M936,6 H964 a30,30 0 0 1 30,30 V60 M994,240 V264 a30,30 0 0 1 -30,30 H936 M64,294 H36 a30,30 0 0 1 -30,-30 V240" fill="none" stroke="url(#bg2)" stroke-width="5" stroke-linecap="round"/>'
    '<rect x="22" y="22" width="956" height="256" rx="20" fill="none" stroke="url(#bg2)" stroke-opacity=".28" stroke-width="1.5"/>'
    f'<g transform="translate(46,50) scale(.388)">{bmb}</g>'
    f'<g transform="translate({276-100*sc_w:.1f},{30-56*sc_w:.1f}) scale({sc_w})" fill="url(#bg3)">{WORD_BODY}</g>'
    f'<g transform="translate(706,148)" fill="url(#bg2)"><path d="{bd}"/></g>'
    f'<g transform="translate(708,190)" fill="#aeb6cf" opacity=".85"><path d="{ad}"/></g>')
write('atg-badge.svg', svg(1000, 300, badge_body, badge_defs))

# ---------- 4. social preview ----------
td, tw = text_path(INTER_M, "Design your PC's sensor screen & game HUD", 38, tracking=1.5)
soc_defs = (GRAD('sg', 180, 820) +
    '<radialGradient id="sa" cx=".5" cy=".45" r=".75"><stop offset="0" stop-color="#1b1640"/><stop offset=".6" stop-color="#0d1020"/><stop offset="1" stop-color="#07080d"/></radialGradient>'
    f'<radialGradient id="sb" cx=".12" cy=".1" r=".6"><stop offset="0" stop-color="{C1}" stop-opacity=".22"/><stop offset="1" stop-color="{C1}" stop-opacity="0"/></radialGradient>'
    f'<radialGradient id="sc" cx=".92" cy=".95" r=".6"><stop offset="0" stop-color="{C3}" stop-opacity=".20"/><stop offset="1" stop-color="{C3}" stop-opacity="0"/></radialGradient>'
    '<pattern id="gr" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#ffffff" stroke-opacity=".035"/></pattern>'
    '<filter id="sgl" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="14"/></filter>')
sc = 0.74
soc_body = ('<rect width="1280" height="640" fill="url(#sa)"/><rect width="1280" height="640" fill="url(#sb)"/><rect width="1280" height="640" fill="url(#sc)"/><rect width="1280" height="640" fill="url(#gr)"/>'
    f'<g transform="translate({640-500*sc:.1f},{82-40*sc:.1f}) scale({sc})"><g fill="url(#g1)" filter="url(#sgl)" opacity=".5">{WORD_BODY}</g><g fill="url(#g1)">{WORD_BODY}</g>'
    f'<g transform="translate({panel_x:.1f},548)" fill="url(#g1)" opacity=".92"><path d="{pd}"/></g></g>'
    f'<g transform="translate({640-tw/2:.1f},576)" fill="#cfd6ea" opacity=".9"><path d="{td}"/></g>')
soc_defs += GRAD('g1', 0, 1000)
write('social-preview.svg', svg(1280, 640, soc_body, soc_defs))

# ---------- PNG / ICO ----------
def png(src, dst, w, h=None):
    h = h or w
    subprocess.run(['rsvg-convert', '-w', str(w), '-h', str(h), os.path.join(OUT, src), '-o', os.path.join(OUT, dst)], check=True)
png('atg-wordmark.svg', 'atg-wordmark.png', 1024, round(1024*540/1000))
for s in (512, 256, 64, 32, 16):
    png('atg-mark.svg', f'atg-mark-{s}.png', s)
png('atg-badge.svg', 'atg-badge.png', 1000, 300)
png('social-preview.svg', 'social-preview.png', 1280, 640)
subprocess.run(['convert', os.path.join(OUT, 'atg-mark-16.png'), os.path.join(OUT, 'atg-mark-32.png'), os.path.join(OUT, 'atg-mark-64.png'), os.path.join(OUT, 'favicon.ico')], check=True)
print('ok')
