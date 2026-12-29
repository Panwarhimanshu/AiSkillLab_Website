from common import *; from PIL import Image; import io
a=int(sys.argv[1]); ids=range(a,a+12)
with sync_playwright() as p:
    b,pg=open_page(p); pg.add_style_tag(content='*{transition:none!important}')
    pg.evaluate('setPlayerPaused(true)'); im=Image.new('RGB',(4*480,6*278),'white'); info=[]
    for n,i in enumerate(ids):
        pg.evaluate(f'playCourse({i})'); L=pg.evaluate('player.length'); info.append((pg.evaluate(f'COURSES[{i}].id'),round(L)))
        for k,f in enumerate((.55,1)):
            pg.evaluate(f'for(let x=0;x<=player.length*{f};x+=50)runPlayerSteps(x)'); pg.wait_for_timeout(60)
            s=Image.open(io.BytesIO(pg.locator('.player-stage').screenshot())); s=s.resize((476,274)); im.paste(s,((n%2)*960+k*480,(n//2)*278))
    im.save(S+f'/scenes_{a}.png'); print(info,pg.errs); b.close()
