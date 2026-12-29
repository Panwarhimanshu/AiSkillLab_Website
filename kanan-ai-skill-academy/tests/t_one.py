from common_live import *
ok=lambda n,c,x='': print('PASS' if c else 'FAIL',n,x)
with sync_playwright() as p:
    for w,h in ((1440,900),(900,800),(375,812)):
        b,pg=open_page(p,w,h); cards=lambda: pg.locator('#spotlightCard .course-card').count(); title=lambda: pg.inner_text('#spotlightCard h4')
        ok(f'{w}: no card before a click',cards()==0 and pg.locator('#toolBar .active').count()==0)
        pg.locator('#toolBar').scroll_into_view_if_needed()
        if w==1440: pg.wait_for_timeout(900); pg.locator('#courseSpotlight').screenshot(path=S+'/o0.png')
        pg.click('#toolBar [data-id="gmail"]'); pg.wait_for_timeout(300); ok('only Gmail',cards()==1 and title()=='Gmail')
        pg.click('#toolBar [data-id="ai-assisted-coding"]'); pg.wait_for_timeout(1600); ok('only the new pick',cards()==1 and title()=='AI-Assisted Coding' and pg.locator('#toolBar .active').count()==1)
        r=pg.evaluate("(()=>{const e=document.querySelector('#toolBar .active').getBoundingClientRect();return e.left>=0&&e.right<=innerWidth})()"); ok('picked icon scrolled into view',r)
        pg.click('#toolBar [data-id="canva"]'); pg.wait_for_timeout(1500); pg.locator('#spotlightCard').screenshot(path=S+f'/o{w}.png')
        ok('no overflow, buttons fit',pg.evaluate("document.documentElement.scrollWidth<=innerWidth && [...document.querySelectorAll('#spotlightCard button')].every(b=>b.scrollWidth<=b.clientWidth+1)"))
        pg.click('#spotlightCard .btn-outline'); pg.wait_for_timeout(250); ok('ask the expert',pg.input_value('#tkCourse')=='canva'); pg.keyboard.press('Escape')
        pg.click('#toolBar [data-id="canva"]'); pg.wait_for_timeout(300); ok('second click closes it',cards()==0 and pg.locator('#toolBar .active').count()==0)
        print(pg.errs); b.close()
