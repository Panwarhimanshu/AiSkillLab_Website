from common_live import *
from PIL import Image

J = """(()=>{const r=e=>e.getBoundingClientRect(), vis=e=>e.checkVisibility({visibilityProperty:true,opacityProperty:true})&&r(e).width>0;
const s=r(globalSearch), W=document.documentElement.clientWidth;
const els=['.head-left .logo','#navSearch','#navLinks','.head-right','#mobileToggle'].map(q=>document.querySelector(q)).filter(vis);
const over=[];els.forEach((a,i)=>els.slice(i+1).forEach(b=>{const x=r(a),y=r(b);if(x.left<y.right-1&&y.left<x.right-1&&x.top<y.bottom-1&&y.top<x.bottom-1)over.push((a.id||a.className)+'/'+(b.id||b.className))}));
const c=document.createElement('canvas').getContext('2d'), st=getComputedStyle(globalSearch); c.font=st.fontSize+' '+st.fontFamily;
const tabs=vis(navLinks);
return {off:Math.round((s.left+s.right)/2-W/2), search:Math.round(s.width), tabs, tabsRight:!tabs||r(navLinks).left>=s.right, ph:c.measureText('Search courses').width<=globalSearch.clientWidth+1, overlap:over, scroll:document.documentElement.scrollWidth-innerWidth, header:Math.round(r(header).height)}})()"""

with sync_playwright() as p:
    b, pg = open_page(p, 1920, 900)
    for w in (1920, 1720, 1719, 1536, 1440, 1366, 1360, 1359, 1280, 1024, 900, 899, 761, 760, 375, 320):
        pg.set_viewport_size({'width': w, 'height': 800})
        pg.wait_for_timeout(200)
        d = pg.evaluate(J)
        bad = not (abs(d['off']) <= 1 or w <= 760) or d['overlap'] or d['scroll'] > 0 or not d['tabsRight'] or not d['ph']
        print('FAIL' if bad else 'PASS', w, d)
        if w in (1920, 1366, 1280, 375):
            pg.screenshot(path=S + f'/z{w}.png', clip=dict(x=0, y=0, width=w, height=d['header']))
        if w < 1360:
            pg.click('#mobileToggle')
            pg.wait_for_timeout(250)
            print('   menu', pg.locator('#navLinks .nav-link:visible').count(), 'links; buttons', pg.is_visible('.btn-talk') and pg.is_visible('#signinBtn'))
            if w == 761:
                pg.screenshot(path=S + '/z761m.png')
            pg.click('#mobileToggle')

    # titles: nothing at rest, line on hover, gone again afterwards
    pg.set_viewport_size({'width': 1920, 'height': 900})
    colour = "e=>getComputedStyle(e).textDecorationColor"
    titles = pg.locator('#page-home .hl:visible')
    hidden = pg.evaluate("[...document.querySelectorAll('.hl')].every(e=>getComputedStyle(e).textDecorationColor==='rgba(0, 0, 0, 0)' && getComputedStyle(e).backgroundImage==='none')")
    print('PASS' if hidden else 'FAIL', 'no lines at rest,', titles.count(), 'titles on the home page')
    t = pg.locator('.spotlight-head .hl')
    t.scroll_into_view_if_needed()
    t.hover()
    pg.wait_for_timeout(400)
    on = t.evaluate(colour)
    print('PASS' if on != 'rgba(0, 0, 0, 0)' else 'FAIL', 'line on hover', on, t.evaluate("e=>getComputedStyle(e).textUnderlineOffset"))
    pg.locator('#courseSpotlight').screenshot(path=S + '/z_hover.png')
    pg.mouse.move(5, 500)
    pg.wait_for_timeout(400)
    print('PASS' if t.evaluate(colour) == 'rgba(0, 0, 0, 0)' else 'FAIL', 'line gone after hover')
    pg.set_viewport_size({'width': 1920, 'height': 900})
    pg.evaluate('window.scrollTo(0,0)')
    pg.click('#exploreBtn')
    pg.wait_for_timeout(400)
    pg.screenshot(path=S + '/z_mega.png')
    print(pg.errs)
    b.close()

im = Image.new('RGB', (1500, 640), '#999')
for n, y in (('z1920', 0), ('z1366', 80), ('z1280', 170)):
    a = Image.open(S + f'/{n}.png').convert('RGB')
    a.thumbnail((1500, 80))
    im.paste(a, (0, y))
h = Image.open(S + '/z_hover.png').convert('RGB').crop((300, 0, 1500, 260))
h.thumbnail((900, 200))
im.paste(h, (0, 260))
m = Image.open(S + '/z_mega.png').convert('RGB')
m.thumbnail((580, 280))
im.paste(m, (920, 260))
a = Image.open(S + '/z375.png').convert('RGB')
im.paste(a, (0, 500))
im.save(S + '/centre.png')
