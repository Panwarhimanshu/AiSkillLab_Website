from common_live import *; from PIL import Image; import io,time
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome'); pg=b.new_page(viewport={'width':1200,'height':700}); pg.goto(URL,wait_until='commit'); im=Image.new('RGB',(1500,900)); T=[]
    for n in range(9):
        s=Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=80))); T.append(round(pg.evaluate('performance.now()'))); im.paste(s.resize((500,292)),((n%3)*500,(n//3)*300)); pg.wait_for_timeout(330)
    im.save(S+'/intro.png'); pg.reload(); pg.wait_for_timeout(300); print(T,'repeat visit hidden:',pg.evaluate('getComputedStyle(preloader).display')); b.close()
