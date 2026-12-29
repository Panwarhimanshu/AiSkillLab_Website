from common_live import *
from PIL import Image
import io

ok = lambda n, c, x='': print('PASS' if c else 'FAIL', n, x)


def frames(pg, sel, clip, times):
    """Freeze the flight at set moments so each frame is exact."""
    out = []
    pg.evaluate(f"(()=>{{const l=document.querySelector('{sel}');flyLogo(l);clearTimeout(l.flight.timer);l.flight.anims.forEach(a=>a.pause())}})()")
    for ms in times:
        pg.evaluate(f"document.querySelector('{sel}').flight.anims.forEach(a=>a.currentTime={ms})")
        out.append(Image.open(io.BytesIO(pg.screenshot(clip=clip))).convert('RGB'))
    pg.evaluate(f"stopFlight(document.querySelector('{sel}'))")
    return out


with sync_playwright() as p:
    times = (300, 650, 900, 1200, 1450, 1800, 2100, 2600)
    b, pg = open_page(p, 1440, 500, device_scale_factor=2)
    head = frames(pg, '.header-inner .klogo', dict(x=0, y=0, width=300, height=72), times)

    clip = dict(x=0, y=0, width=300, height=72)
    rest = pg.screenshot(clip=clip)
    L = "document.querySelector('.header-inner .klogo')"
    pg.hover('.header-inner .logo')
    pg.wait_for_timeout(600)
    ok('hover starts the flight', pg.evaluate(f"!!{L}.flight && document.querySelectorAll('.header-inner .kf .bird').length") == 17)
    pg.wait_for_timeout(2600)
    ok('ends by itself on the real logo', pg.evaluate(f"!{L}.flight && !document.querySelector('.kf') && getComputedStyle({L}.querySelector('img')).opacity==='1'"))
    pg.mouse.move(700, 400)
    pg.wait_for_timeout(500)
    ok('pixel-identical at rest', pg.screenshot(clip=clip) == rest)
    pg.hover('.header-inner .logo')
    pg.wait_for_timeout(400)
    pg.mouse.move(700, 400)
    pg.wait_for_timeout(100)
    ok('leaving early restores the logo', pg.evaluate(f"!{L}.flight && !document.querySelector('.kf') && getComputedStyle({L}.querySelector('img')).opacity==='1'"))

    # footer contact form
    ok('form in landing footer', pg.is_visible('#footerContact form'))
    pg.locator('#footerContact').scroll_into_view_if_needed()
    pg.wait_for_timeout(1200)
    pg.locator('#siteFooter').screenshot(path=S + '/f_foot.png')
    pg.fill('#footerContact input[type=text]', 'Test')
    pg.fill('#footerContact input[type=email]', 'test@example.com')
    pg.fill('#footerContact textarea', 'Hello')
    pg.click('#footerContact button[type=submit]')
    pg.wait_for_timeout(400)
    ok('send shows the notice and clears', 'Simulated' in pg.inner_text('#toast') and pg.input_value('#footerContact textarea') == '')
    for r in ('about', 'contact', 'courses', 'course/canva'):
        pg.evaluate(f"location.hash='{r}'")
        pg.wait_for_timeout(200)
        ok(f'footer form hidden on {r}', pg.is_hidden('#footerContact'))
    pg.evaluate("location.hash='home'")
    pg.wait_for_timeout(200)
    ok('back on the landing page', pg.is_visible('#footerContact'))
    for w in (320, 375, 768, 1280):
        pg.set_viewport_size({'width': w, 'height': 800})
        pg.wait_for_timeout(200)
        ok(f'width {w}', pg.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    print(pg.errs)
    b.close()

    # intro: real run, plus frames of the large logo
    b = p.chromium.launch(channel='chrome')
    pg = b.new_page(viewport={'width': 1200, 'height': 700})
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL)
    pg.wait_for_function("document.querySelector('#preStage .kf') !== null", timeout=8000)
    ok('intro plays the flight', True)
    ok('mascot gone before the birds', pg.evaluate("getComputedStyle(preMascot).opacity") == '0')
    pg.wait_for_function("getComputedStyle(preloader).display==='none'", timeout=8000)
    ok('intro finishes, total ms', True, round(pg.evaluate('performance.now()')))
    pg.evaluate("preloader.style.display='';preloader.classList.remove('hide');preStage.classList.add('pop','burst'); preMascot.style.visibility='hidden'; preStars.style.visibility='hidden'")
    intro = frames(pg, '#preStage .klogo', dict(x=300, y=230, width=600, height=240), times)
    ok('no errors', not errs, errs)
    b.close()

    b, m = open_page(p, 375, 700, reduced_motion='reduce')
    m.hover('.header-inner .logo')
    m.wait_for_timeout(200)
    ok('reduced motion: logo stays still', m.locator('.kf').count() == 0)
    b.close()

sheet = Image.new('RGB', (1200, 4 * 146 + 4 * 240), '#999')
for i, f in enumerate(head):
    sheet.paste(f, ((i % 2) * 600, (i // 2) * 146))
for i, f in enumerate(intro):
    sheet.paste(f, ((i % 2) * 600, 4 * 146 + (i // 2) * 240))
sheet.save(S + '/fly.png')
