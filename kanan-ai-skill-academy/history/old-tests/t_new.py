from common_live import *
from PIL import Image
with sync_playwright() as p:
    b,pg=open_page(p); pg.wait_for_timeout(1200); pg.screenshot(path=S+'/v_top.png')
    pg.set_viewport_size({'width':1280,'height':800}); pg.wait_for_timeout(300); pg.screenshot(path=S+'/v_1280.png',clip=dict(x=0,y=0,width=1280,height=72)); print('nav offset from centre @1280:',pg.evaluate("(()=>{const r=navLinks.getBoundingClientRect();return Math.round((r.left+r.right)/2-document.documentElement.clientWidth/2)})()"))
    pg.evaluate("location.hash='course/canva'"); pg.wait_for_timeout(1300); pg.screenshot(path=S+'/v_course.png')
    pg.click('#signinBtn'); pg.wait_for_timeout(200); print('sign in opens:',pg.is_visible('#signinEmail')); print(pg.errs); b.close()
    b,c=open_page(p,1300,200,device_scale_factor=3); clip=dict(x=0,y=0,width=290,height=72); c.screenshot(path=S+'/v_l0.png',clip=clip); c.hover('.logo'); c.wait_for_timeout(750); c.screenshot(path=S+'/v_l1.png',clip=clip); c.mouse.move(900,190); c.wait_for_timeout(900); c.screenshot(path=S+'/v_l2.png',clip=clip); print('logo returns to rest:',open(S+'/v_l0.png','rb').read()==open(S+'/v_l2.png','rb').read()); b.close()
    b,m=open_page(p,375,812,is_mobile=True,has_touch=True); m.screenshot(path=S+'/v_m0.png'); m.click('#mobileToggle'); m.wait_for_timeout(300); m.screenshot(path=S+'/v_m1.png'); b.close()
    im=Image.new('RGB',(1640,1460),'#999'); im.paste(Image.open(S+'/v_l0.png').convert('RGB'),(0,0)); im.paste(Image.open(S+'/v_l1.png').convert('RGB'),(0,220)); im.paste(Image.open(S+'/v_m0.png').convert('RGB').resize((338,732)),(900,0)); im.paste(Image.open(S+'/v_m1.png').convert('RGB').resize((338,732)),(1260,0)); im.paste(Image.open(S+'/v_1280.png').convert('RGB').resize((880,50)),(0,450)); im.paste(Image.open(S+'/v_course.png').convert('RGB').resize((1140,712)),(0,745)); im.save(S+'/v.png')
