from common_live import *
with sync_playwright() as p:
    b,pg=open_page(p)
    for w in (1440,1180,761):
        pg.set_viewport_size({'width':w,'height':760}); pg.wait_for_timeout(250)
        print(w,pg.evaluate("(()=>{const i=globalSearch,s=getComputedStyle(i),c=document.createElement('canvas').getContext('2d');c.font=`${s.fontSize} ${s.fontFamily}`;return {rect:Math.round(i.getBoundingClientRect().width),off:i.offsetWidth,border:s.borderLeftWidth,wrap:navSearch.offsetWidth,nav:navLinks.offsetWidth,logo:document.querySelector('.head-left').offsetWidth,act:document.querySelector('.head-right').offsetWidth,ph:i.placeholder,font:s.font,text:Math.round(c.measureText(i.placeholder).width),client:i.clientWidth,pl:s.paddingLeft,pr:s.paddingRight}})()"))
    b.close()
