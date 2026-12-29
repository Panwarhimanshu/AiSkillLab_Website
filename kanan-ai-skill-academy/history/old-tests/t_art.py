from common_live import *; from PIL import Image; import io
with sync_playwright() as p:
    b,pg=open_page(p); pg.evaluate("location.hash='courses'"); pg.wait_for_timeout(1200); pg.add_style_tag(content='.cc-scene *{animation:none!important}')
    ids=['ai-visual-generation','ai-assisted-coding','ai-job-search','erp-fundamentals']; im=Image.new('RGB',(1600,230),'white')
    for i,c in enumerate(ids):
        s=Image.open(io.BytesIO(pg.locator(f'#allCoursesContainer [data-id="{c}"] .cc-art').screenshot())).convert('RGB'); s.thumbnail((392,222)); im.paste(s,(i*400,0))
    im.save(S+'/c_art2.png'); print(pg.errs); b.close()
