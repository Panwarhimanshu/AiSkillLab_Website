import sys,base64,re
from playwright.sync_api import sync_playwright
S=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome")
    pg=b.new_page(viewport={'width':1440,'height':900})
    errs=[]; pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None); pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///C:/Users/Admin/Desktop/AiSkillLab_Website/index.html'); pg.wait_for_timeout(3500)
    pg.screenshot(path=S+'/cur_full.png',full_page=True)
    pg.screenshot(path=S+'/cur_top.png')
    print(errs, pg.evaluate('[document.documentElement.scrollWidth,innerWidth]'))
    b.close()
