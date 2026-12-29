from common_live import *
with sync_playwright() as p:
    b,pg=open_page(p); print(pg.evaluate("""async()=>Promise.all([...document.querySelectorAll('link[rel=icon]')].map(l=>new Promise(r=>{const i=new Image;i.onload=()=>r(l.sizes.value+' loads '+i.naturalWidth);i.onerror=()=>r('BROKEN');i.src=l.href})))"""), pg.title(), pg.errs); b.close()
