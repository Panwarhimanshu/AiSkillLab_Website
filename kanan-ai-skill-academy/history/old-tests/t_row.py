from common_live import *; from PIL import Image
J="""(()=>{const q=s=>document.querySelector(s), vis=e=>e&&e.checkVisibility({visibilityProperty:true,opacityProperty:true})&&e.getBoundingClientRect().width>0;
const els=[['logo','.head-left .logo'],['nav','#navLinks'],['search','#navSearch'],['actions','.head-right'],['toggle','#mobileToggle']].map(([n,s])=>[n,q(s)]).filter(([n,e])=>vis(e)).map(([n,e])=>[n,e.getBoundingClientRect()]);
const over=[];els.forEach(([n,a],i)=>els.slice(i+1).forEach(([m,b])=>{if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)over.push(n+'/'+m)}));
const i=q('#globalSearch'),c=document.createElement('canvas').getContext('2d');c.font=getComputedStyle(i).font;const s=getComputedStyle(i);
return {header:Math.round(header.getBoundingClientRect().height),items:els.map(x=>x[0]).join(' '),rows:new Set(els.map(([n,r])=>Math.round((r.top+r.bottom)/20))).size,search:Math.round(i.getBoundingClientRect().width),fits:c.measureText(i.placeholder).width<=i.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight),overlap:over,scroll:document.documentElement.scrollWidth-innerWidth}})()"""
with sync_playwright() as p:
    b,pg=open_page(p)
    for w in (1920,1440,1280,1180,1179,1024,900,761,760,375,320):
        pg.set_viewport_size({'width':w,'height':760}); pg.wait_for_timeout(250); r=pg.evaluate(J); pg.click('#globalSearch'); pg.wait_for_timeout(150)
        box=pg.locator('#searchPanel').bounding_box(); r['panel_ok']=box['x']>=0 and box['x']+box['width']<=w; r['panel']=round(box['width']); print(w,r)
        if w in (1440,1180,1024,375): pg.screenshot(path=S+f'/r{w}.png')
        pg.keyboard.press('Escape'); pg.evaluate('document.activeElement.blur()')
        if w<1180:
            pg.click('#mobileToggle'); pg.click('#exploreBtn'); pg.wait_for_timeout(300); print('   menu: links',pg.locator('#navLinks .nav-link:visible').count(),'courses',pg.locator('.mega-course:visible').count(),'talk/sign-in visible',pg.is_visible('.btn-talk') and pg.is_visible('#signinBtn'))
            if w in (1024,375): pg.screenshot(path=S+f'/r{w}m.png')
            pg.click('#mobileToggle')
    pg.set_viewport_size({'width':1440,'height':760}); pg.click('#exploreBtn'); pg.wait_for_timeout(400); pg.screenshot(path=S+'/r1440m.png'); print(pg.errs); b.close()
im=Image.new('RGB',(1500,1330),'#999')
for n,x,y,w,h in (('r1440',0,0,740,390),('r1440m',760,0,740,390),('r1180',0,410,740,476),('r1024',760,410,540,400),('r1024m',0,900,540,400),('r375',560,900,210,425),('r375m',790,900,210,425)):
    a=Image.open(S+f'/{n}.png').convert('RGB'); a.thumbnail((w,h)); im.paste(a,(x,y))
im.save(S+'/row.png')
