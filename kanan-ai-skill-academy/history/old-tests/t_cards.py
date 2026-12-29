from common_live import *; from PIL import Image
ok=lambda n,c,x='': print('PASS' if c else 'FAIL',n,x)
with sync_playwright() as p:
    b,pg=open_page(p)
    ok('24 drawings build',pg.evaluate("COURSES.every(c=>VIGNETTES[c.id]().length>100)"))
    trio=lambda: pg.locator('#spotlightCard .course-card h4').all_inner_texts()
    ok('three cards, Gmail picked',trio()==['Gmail','Google Workspace','Google Forms'] and pg.inner_text('#spotlightCard .picked h4')=='Gmail',trio())
    pg.locator('#courseSpotlight').scroll_into_view_if_needed(); pg.wait_for_timeout(1500); pg.locator('#courseSpotlight').screenshot(path=S+'/c_lib.png')
    pg.click('#toolBar [data-id="canva"]'); pg.wait_for_timeout(300); ok('tool click moves to its set',trio()==['Google Sheets','Zoom & Google Meet','Canva'] and pg.inner_text('#spotlightCard .picked h4')=='Canva',trio())
    pg.click('#spotlightCard .picked .btn-outline'); pg.wait_for_timeout(300); ok('ask the expert opens form for that course',pg.is_visible('#talkForm') and pg.input_value('#tkCourse')=='canva' and pg.input_value('#tkService')=='Academy courses'); pg.keyboard.press('Escape')
    pg.click('#spotlightCard .picked .btn-primary'); pg.wait_for_timeout(300); ok('view course',pg.url.endswith('course/canva'))
    pg.evaluate("location.hash='courses'"); pg.wait_for_timeout(1200)
    n=pg.evaluate("(()=>{const a=[...document.querySelectorAll('#allCoursesContainer .course-card')];return [a.length,a.filter(c=>c.querySelectorAll('.cc-actions button').length===2).length]})()"); ok('all 24 cards have both buttons',n==[24,24],n)
    bad=pg.evaluate("[...document.querySelectorAll('#allCoursesContainer .course-card')].filter(c=>{const a=c.querySelector('.cc-art').getBoundingClientRect();return [...c.querySelectorAll('.cc-scene .vt')].some(t=>{const r=t.getBoundingClientRect();return r.width&&(r.right>a.right||r.left<a.left||r.bottom>a.bottom)})}).map(c=>c.dataset.id)")
    ok('labels inside their drawing',not bad,bad)
    arts=pg.locator('#allCoursesContainer .cc-art'); im=Image.new('RGB',(1600,6*232),'white')
    import io
    for i in range(24):
        s=Image.open(io.BytesIO(arts.nth(i).screenshot())).convert('RGB'); s.thumbnail((392,222)); im.paste(s,((i%4)*400,(i//4)*232))
    im.save(S+'/c_art.png')
    pg.evaluate("location.hash='home'"); pg.wait_for_timeout(400); pg.locator('#courseDeck').scroll_into_view_if_needed(); pg.click('#homeDeck [data-deck-next]'); pg.wait_for_timeout(1300); pg.locator('#courseDeck').screenshot(path=S+'/c_deck.png')
    ok('deck moves',pg.inner_text('#homeDeck .deck-progress')=='2 of 24 courses')
    for w in (320,375,768,901,1280):
        pg.set_viewport_size({'width':w,'height':800}); pg.wait_for_timeout(250); o=pg.evaluate('document.documentElement.scrollWidth-innerWidth')
        cut=pg.evaluate("[...document.querySelectorAll('#spotlightCard .cc-actions button')].filter(b=>b.scrollWidth>b.clientWidth+1).length")
        ok(f'width {w}',o<=0 and cut==0,(o,cut))
    print(pg.errs); b.close()
    b,m=open_page(p,375,812,is_mobile=True,has_touch=True); m.click('#toolBar [data-id="google-forms"]',force=True) if False else None
    m.locator('#spotlightCard').scroll_into_view_if_needed(); m.wait_for_timeout(1500); m.screenshot(path=S+'/c_m.png'); print(m.errs); b.close()
