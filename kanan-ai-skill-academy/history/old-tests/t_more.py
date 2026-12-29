from common import *
with sync_playwright() as p:
    b,pg=open_page(p); pg.evaluate('setPlayerPaused(true);playCourse(5)'); pg.evaluate('for(let x=0;x<=player.length;x+=50)runPlayerSteps(x)'); pg.wait_for_timeout(900); pg.locator('.player').screenshot(path=S+'/x_canva.png')
    pg.locator('#courseSpotlight').screenshot(path=S+'/x_spot.png'); pg.click('.cat-btn >> nth=0'); pg.wait_for_timeout(900); pg.locator('#categoriesSection').screenshot(path=S+'/x_cat.png')
    pg.evaluate("location.hash='contact'"); pg.wait_for_timeout(1200); pg.screenshot(path=S+'/x_contact.png',full_page=True)
    c=b.new_context(viewport={'width':600,'height':200},device_scale_factor=3).new_page(); c.add_init_script("sessionStorage.setItem('kanan-loaded','1')"); c.goto(URL); c.set_viewport_size({'width':1280,'height':200}); c.wait_for_timeout(300); c.screenshot(path=S+'/x_l0.png',clip=dict(x=0,y=0,width=300,height=72)); c.hover('.logo'); c.wait_for_timeout(700); c.screenshot(path=S+'/x_l1.png',clip=dict(x=0,y=0,width=300,height=72)); c.mouse.move(900,180); c.wait_for_timeout(900); c.screenshot(path=S+'/x_l2.png',clip=dict(x=0,y=0,width=300,height=72))
    print('logo returns to rest exactly:',open(S+'/x_l0.png','rb').read()==open(S+'/x_l2.png','rb').read()); print(pg.errs); b.close()
