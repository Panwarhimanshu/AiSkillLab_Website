from common_live import *; from PIL import Image
with sync_playwright() as p:
    b,pg=open_page(p,1440,300,device_scale_factor=2); r=pg.evaluate("(()=>{const c=document.createElement('canvas').getContext('2d');const s=getComputedStyle(globalSearch);c.font=s.font;return [c.measureText('Search courses').width, globalSearch.clientWidth-38]})()"); print('placeholder/needs vs room',r)
    pg.screenshot(path=S+'/w0.png',clip=dict(x=90,y=0,width=1260,height=72)); pg.hover('.logo'); pg.wait_for_timeout(750); pg.screenshot(path=S+'/w1.png',clip=dict(x=90,y=0,width=260,height=72))
    im=Image.new('RGB',(1260,470),'white'); im.paste(Image.open(S+'/w0.png').convert('RGB').resize((1260,72)),(0,0)); im.paste(Image.open(S+'/w0.png').convert('RGB').crop((0,0,520,144)).resize((620,172)),(0,90)); im.paste(Image.open(S+'/w1.png').convert('RGB').resize((620,172)),(630,90))
    o=Image.open('C:/Users/Admin/Desktop/AiSkillLab_Website/assets/brand/kanan-logo.png').convert('RGB'); im.paste(o.resize((620,136),Image.BICUBIC),(0,300)); im.save(S+'/w.png'); print(pg.errs); b.close()
