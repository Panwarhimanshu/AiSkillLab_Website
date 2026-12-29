from common_live import *
with sync_playwright() as p:
    b,pg=open_page(p,375,812,device_scale_factor=2,has_touch=True,is_mobile=True); pg.wait_for_timeout(2500); pg.screenshot(path=S+'/m_top.png')
    pg.click('#mobileToggle'); pg.wait_for_timeout(300); pg.click('#exploreBtn'); pg.wait_for_timeout(300); pg.screenshot(path=S+'/m_menu.png')
    pg.fill('#globalSearch','goo'); pg.wait_for_timeout(200); pg.screenshot(path=S+'/m_search.png'); pg.click('.search-result-item >> nth=0'); pg.wait_for_timeout(400); print(pg.url, pg.evaluate("document.body.style.overflow+'|'+scrollY"))
    pg.screenshot(path=S+'/m_course.png'); pg.evaluate("openTalkModal()"); pg.wait_for_timeout(500); pg.screenshot(path=S+'/m_talk.png'); pg.keyboard.press('Escape')
    for r in ('home','courses','category/creative-applied-skills','course/canva','about','contact'):
        for w in (320,375,768,1024,1161,1280):
            pg.set_viewport_size({'width':w,'height':800}); pg.evaluate(f"location.hash='{r}'"); pg.wait_for_timeout(120); sw=pg.evaluate('document.documentElement.scrollWidth')
            over=pg.evaluate("""()=>{const o=[];document.querySelectorAll('header *, .page.active *, footer *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&r.right>innerWidth+1&&!e.closest('.rail,.tool-bar-wrap,.deck-section,.deck-stage,.stage-inner,.search-results,.nav-links,.k-fx,.mega-menu'))o.push(e.className||e.tagName)});return o.slice(0,4)}""")
            if sw>w or over: print('OVERFLOW',r,w,sw,over)
    print(pg.errs); b.close()
