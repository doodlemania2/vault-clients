#!/usr/bin/env python3
"""Generate every TDPVault brand asset from one set of geometry, and rasterise PNG/ICO.

Needs only python3 (stdlib) and Google Chrome (headless) for rasterising.
Run via scripts/tdp/render-icons.sh. Writes into the repo (paths relative to repo root).
"""
import os, struct, subprocess, sys, shutil, tempfile, html

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
CHROME = os.environ.get("CHROME", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")

# Palette (see brand/tdpvault/README.md)
INK = "#0F3D3E"       # Ink Teal
INK_DEEP = "#0A2829"  # backgrounds on dark
PAPER = "#F7F3EA"     # Paper
AMBER_D = "#F5B041"   # Lamp Amber on dark / on teal
AMBER_L = "#E58A1F"   # Lamp Amber on light
CORAL = "#E4572E"     # beta / notification marker
BLACK = "#0B1A1B"

HEX = "M32 4 55 17.5v29L32 60 9 46.5v-29Z"
KEY = "M28.1 32.8A7 7 0 1 1 35.9 32.8L37.5 46H26.5Z"

def mark_group(ring, lens, small=False):
    # Hexagon with a keyhole: `ring` colours the hexagon, `lens` the keyhole.
    return f'<path d="{HEX}" fill="{ring}"/><path d="{KEY}" fill="{lens}"/>'

def lock_badge(plate, glyph):
    return (f'<circle cx="49" cy="49" r="15" fill="{plate}"/>'
            f'<rect x="41" y="48" width="16" height="11" rx="2.5" fill="{glyph}"/>'
            f'<path d="M44.5 48.5v-3.5a4.5 4.5 0 0 1 9 0v3.5" fill="none" stroke="{glyph}" stroke-width="3"/>')

def berry_badge():
    return f'<circle cx="49" cy="49" r="14" fill="{CORAL}" stroke="{PAPER}" stroke-width="3"/>'

def beta_corner(color):
    return f'<path d="M34 0H64V30Z" fill="{color}" clip-path="url(#r)"/>'

def tile_svg(size=64, small=False, gray=False, locked=False, beta=False, berry=False, rx=14, fullbleed=False):
    bg, ring, lens = (INK, PAPER, AMBER_D)
    plate, glyph, bcol = (PAPER, INK, CORAL)
    if gray:
        bg, ring, lens, plate, glyph, bcol = "#7C8686", "#F0F0F0", "#CFCFCF", "#F0F0F0", "#4B5454", "#D6D6D6"
    r = 0 if fullbleed else rx
    parts = [f'<defs><clipPath id="r"><rect width="64" height="64" rx="{r}"/></clipPath></defs>',
             f'<rect width="64" height="64" rx="{r}" fill="{bg}"/>',
             '<g transform="translate(32 32) scale(.78) translate(-32 -32)">' + mark_group(ring, lens, small) + '</g>']
    if beta: parts.append(beta_corner(bcol))
    if locked: parts.append(lock_badge(plate, glyph))
    if berry: parts.append(berry_badge())
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="0 0 64 64">'
            + "".join(parts) + '</svg>')

def safari_svg(locked=False):
    # Template image: opaque shapes on transparent, system tints it.
    body = f'<path fill-rule="evenodd" d="{HEX} {KEY}" fill="#000"/>'
    if locked:
        body = (f'<defs><mask id="k"><rect width="64" height="64" fill="#fff"/><circle cx="49" cy="49" r="19" fill="#000"/></mask></defs>'
                f'<g mask="url(#k)">{body}</g>'
                '<rect x="41" y="48" width="16" height="11" rx="2.5" fill="#000"/>'
                '<path d="M44.5 48.5v-3.5a4.5 4.5 0 0 1 9 0v3.5" fill="none" stroke="#000" stroke-width="3"/>')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="2 2 60 60">{body}</svg>'

FONT = "Inter, 'Helvetica Neue', Helvetica, Arial, sans-serif"

def logo_svg(ring, lens, text, title="TDPVault"):
    # Canvas 250x45. Mark scaled to the 45px height.
    k = 45 / 64
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 45" role="img" aria-label="{title}">'
            f'<title>{title}</title>'
            f'<g transform="scale({k:.5f})">{mark_group(ring, lens)}</g>'
            f'<text x="56" y="35.5" font-family="{FONT}" font-size="42" fill="{text}">'
            f'<tspan font-weight="700">TDP</tspan><tspan font-weight="400">Vault</tspan></text></svg>')

def adaptive_mark():
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-labelledby="t">'
            '<title id="t">TDPVault mark: a hexagon with a keyhole</title>'
            f'<style>.h{{fill:{INK}}}.k{{fill:{AMBER_L}}}'
            f'@media (prefers-color-scheme:dark){{.h{{fill:{PAPER}}}.k{{fill:{AMBER_D}}}}}</style>'
            f'<path class="h" d="{HEX}"/><path class="k" d="{KEY}"/></svg>')

def mono_mark(color=BLACK):
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-labelledby="t">'
            '<title id="t">TDPVault mark, single colour</title>'
            f'<path fill-rule="evenodd" d="{HEX} {KEY}" fill="{color}"/></svg>')

# ---------- rasteriser ----------
_tmp = tempfile.mkdtemp(prefix="tdp-render-")
def render_png(svg, w, h, out):
    svg_path = os.path.join(_tmp, "in.svg"); html_path = os.path.join(_tmp, "in.html")
    open(svg_path, "w").write(svg)
    open(html_path, "w").write(f'<html><body style="margin:0;background:transparent"><img src="in.svg" width="{w}" height="{h}" style="position:absolute;left:{(1000-w)//2}px;top:{(800-h)//2}px"></body></html>')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", f"--user-data-dir={_tmp}/profile",
                    "--default-background-color=00000000", "--virtual-time-budget=1500", "--force-device-scale-factor=1", "--window-size=1000,800", f"--screenshot={out}",
                    "file://" + html_path], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    # Chrome clamps tiny windows and repaints oddly, so shoot big with the image centred, then centre-crop.
    subprocess.run(["sips", "--cropToHeightWidth", str(h), str(w), out], check=True, stdout=subprocess.DEVNULL)
    return out

def write(rel, text):
    p = os.path.join(ROOT, rel); os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, "w").write(text); print("wrote", rel)

def png(rel, svg, w, h):
    render_png(svg, w, h, os.path.join(ROOT, rel)); print("png", rel, f"{w}x{h}")

def build_ico(rel, sizes):
    imgs = []
    for s in sizes:
        out = os.path.join(_tmp, f"ico{s}.png")
        render_png(tile_svg(s, small=s <= 32), s, s, out)
        imgs.append((s, open(out, "rb").read()))
    hdr = struct.pack("<HHH", 0, 1, len(imgs)); ents = b""; data = b""; off = 6 + 16 * len(imgs)
    for s, d in imgs:
        ents += struct.pack("<BBBBHHII", s % 256, s % 256, 0, 0, 1, 32, len(d), off + len(data)); data += d
    p = os.path.join(ROOT, rel); open(p, "wb").write(hdr + ents + data); print("ico", rel, sizes)

def main():
    # --- brand sources ---
    B = "brand/tdpvault/"
    write(B + "mark.svg", adaptive_mark())
    write(B + "mark-mono.svg", mono_mark())
    write(B + "mark-tile.svg", tile_svg())
    write(B + "logo-horizontal.svg", logo_svg(INK, AMBER_L, INK))
    write(B + "logo-horizontal-dark.svg", logo_svg(PAPER, AMBER_D, PAPER))

    # --- web ---
    W = "apps/web/src/images/"
    write(W + "logo.svg", logo_svg(INK, AMBER_L, INK))
    write(W + "logo-white.svg", logo_svg(PAPER, AMBER_D, "#FFFFFF"))
    png(W + "logo-primary@2x.png", logo_svg(INK, AMBER_L, INK), 580, 90)
    png(W + "logo-dark@2x.png", logo_svg(BLACK, BLACK, BLACK), 568, 86)
    png(W + "logo-white@2x.png", logo_svg("#FFFFFF", "#FFFFFF", "#FFFFFF"), 568, 86)
    I = W + "icons/"
    png(I + "favicon-16x16.png", tile_svg(small=True, rx=12), 16, 16)
    png(I + "favicon-32x32.png", tile_svg(small=True), 32, 32)
    png(I + "apple-touch-icon.png", tile_svg(fullbleed=True), 180, 180)
    png(I + "android-chrome-192x192.png", tile_svg(), 192, 192)
    png(I + "android-chrome-512x512.png", tile_svg(), 512, 512)
    ms = ('<svg xmlns="http://www.w3.org/2000/svg" width="270" height="270" viewBox="0 0 270 270"><g transform="translate(77 54) scale(1.8125)">'
          + tile_svg().replace('<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">', '').replace('</svg>', '') + '</g></svg>')
    png(I + "mstile-150x150.png", ms, 270, 270)
    pin = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path fill-rule="evenodd" d="' + HEX + ' ' + KEY + '" fill="#000"/></svg>')
    pin = pin.replace('viewBox="0 0 512 512"', 'viewBox="0 0 64 64"')
    write(I + "safari-pinned-tab.svg", pin)
    build_ico("apps/web/src/favicon.ico", [16, 24, 32, 48, 64])

    # --- browser extension ---
    X = "apps/browser/src/images/"
    for n in (16, 19, 32, 38, 48, 96, 128):
        small = n <= 32
        for gray in (False, True):
            for beta in (False, True):
                name = f"icon{n}" + ("_gray" if gray else "") + ("_beta" if beta else "") + ".png"
                if not os.path.exists(os.path.join(ROOT, X + name)): continue
                png(X + name, tile_svg(small=small, gray=gray, beta=beta), n, n)
    for n in (19, 38):
        for beta in (False, True):
            png(X + f"icon{n}_locked" + ("_beta" if beta else "") + ".png", tile_svg(small=True, locked=True, beta=beta), n, n)
        png(X + f"berry{n}.png", tile_svg(small=True, berry=True), n, n)
    png(X + "icon18_safari.png", safari_svg(), 18, 18)
    png(X + "icon18_safari@2x.png", safari_svg(), 36, 36)
    png(X + "icon18_safari_locked.png", safari_svg(True), 18, 18)
    png(X + "icon18_safari_locked@2x.png", safari_svg(True), 36, 36)

    # --- contact sheet ---
    def cell(bg, label, size_list, svg_name):
        imgs = "".join(f'<div><img src="{svg_name}" width="{s}" height="{s}"><span>{s}px</span></div>' for s in size_list)
        return f'<section style="background:{bg[0]};color:{bg[1]}"><h4>{label}</h4><div class="row">{imgs}</div></section>'
    for n, v in (("tile.svg", tile_svg()), ("markl.svg", f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">{mark_group(INK, AMBER_L)}</svg>'),
                 ("markd.svg", f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">{mark_group(PAPER, AMBER_D)}</svg>'),
                 ("logol.svg", logo_svg(INK, AMBER_L, INK)), ("logod.svg", logo_svg(PAPER, AMBER_D, PAPER))):
        open(os.path.join(_tmp, n), "w").write(v)
    sizes = [16, 32, 128]
    page = ('<html><body style="margin:0;font:12px Helvetica,Arial,sans-serif"><style>.g{display:grid;grid-template-columns:1fr 1fr}'
            'section{padding:18px 24px}h4{margin:0 0 12px;font-weight:600}.row{display:flex;align-items:flex-end;gap:28px}'
            '.row div{display:flex;flex-direction:column;align-items:center;gap:6px}</style><div class="g">'
            + cell((PAPER, INK), "Mark on light", sizes, "markl.svg") + cell((INK_DEEP, PAPER), "Mark on dark", sizes, "markd.svg")
            + cell(("#FFFFFF", INK), "App tile on light", sizes, "tile.svg") + cell(("#1B2224", PAPER), "App tile on dark", sizes, "tile.svg")
            + '<section style="background:#FFF"><img src="logol.svg" width="250"></section>'
            + '<section style="background:#0A2829"><img src="logod.svg" width="250"></section></div></body></html>')
    open(os.path.join(_tmp, "sheet.html"), "w").write(page)
    out = os.path.join(ROOT, B + "preview.png")
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", f"--user-data-dir={_tmp}/profile",
                    "--window-size=900,486", f"--screenshot={out}", "file://" + os.path.join(_tmp, "sheet.html")],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print("wrote", B + "preview.png")
    shutil.rmtree(_tmp, ignore_errors=True)

if __name__ == "__main__":
    if not os.path.exists(CHROME): sys.exit("Google Chrome not found; set CHROME=/path/to/chrome")
    main()
