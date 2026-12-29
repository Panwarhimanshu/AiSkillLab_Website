import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)).replace(os.sep, '/')
S = HERE + '/output'
SITE = HERE + '/../website'
os.makedirs(S, exist_ok=True)
from playwright.sync_api import sync_playwright
URL='http://localhost:4398/'
def open_page(p,w=1440,h=900,skip=True,**k):
    b=p.chromium.launch(channel='chrome'); c=b.new_context(viewport={'width':w,'height':h},**k); pg=c.new_page(); pg.errs=[]
    pg.on('console',lambda m: pg.errs.append(m.text) if m.type=='error' else None); pg.on('pageerror',lambda e: pg.errs.append('PAGEERR '+str(e)))
    if skip: pg.add_init_script("sessionStorage.setItem('kanan-loaded','1')")
    pg.goto(URL); pg.wait_for_timeout(600); return b,pg
