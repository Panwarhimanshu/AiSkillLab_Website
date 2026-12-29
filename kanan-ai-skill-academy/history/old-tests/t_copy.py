from playwright.sync_api import sync_playwright

PAGES = ['home', 'courses', 'about', 'contact', 'course/canva', 'category/digital-productivity']


def shots(p, port, w):
    b = p.chromium.launch(channel='chrome')
    # reduced motion freezes every animation, so the two sites can be compared pixel for pixel
    c = b.new_context(viewport={'width': w, 'height': 900}, reduced_motion='reduce')
    pg = c.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.add_init_script("sessionStorage.setItem('kanan-loaded','1')")
    pg.goto(f'http://localhost:{port}/')
    pg.wait_for_load_state('networkidle')
    out = {}
    for r in PAGES:
        pg.evaluate(f"location.hash='{r}'")
        pg.wait_for_timeout(500)
        out[r] = pg.screenshot(full_page=True, animations='disabled')
    b.close()
    return out, errs


import sys, io
sys.path.insert(0, 'C:/Users/Admin/AppData/Local/Temp/claude/s/384913279687/scratchpad/pylib')
from PIL import Image, ImageChops
def where(x, y):
    a, b = Image.open(io.BytesIO(x)).convert('RGB'), Image.open(io.BytesIO(y)).convert('RGB')
    if a.size != b.size: return f'size {a.size} vs {b.size}'
    d = ImageChops.difference(a, b)
    return f'box {d.getbbox()} max {max(e[1] for e in d.getextrema())}' if d.getbbox() else 'same'
with sync_playwright() as p:
    for w in (1920, 375):
        a, _ = shots(p, 4321, w)
        a2, _ = shots(p, 4321, w)
        c, _ = shots(p, 4322, w)
        for r in PAGES:
            print(w, r, '| original vs itself:', where(a[r], a2[r]), '| original vs copy:', where(a[r], c[r]))
