from common_live import *; from PIL import Image
ok=lambda n,c,x='': print('PASS' if c else 'FAIL',n,x)
T="[...document.querySelectorAll('#searchResults [role=option] span')].map(e=>e.textContent)"
with sync_playwright() as p:
    b,pg=open_page(p); f=lambda q:(pg.fill('#globalSearch',q),pg.evaluate(T))[1]; closed=lambda: pg.is_hidden('#searchPanel')
    r=pg.evaluate("(()=>{const r=globalSearch.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height),Math.round((r.left+r.right)/2-document.documentElement.clientWidth/2)]})()"); ok('search on the menu row',pg.evaluate("Math.abs(globalSearch.getBoundingClientRect().top+22-(exploreBtn.getBoundingClientRect().top+exploreBtn.offsetHeight/2))<3"),r)
    pg.click('#globalSearch'); a=pg.evaluate(T); ok('opens with all 24, live first',len(a)==24 and set(a[:6])=={'Gmail','Google Forms','Google Sheets','Canva','LinkedIn','ChatGPT Fundamentals'}); pg.wait_for_timeout(200); pg.screenshot(path=S+'/s1.png')
    ok('google',all('Google' in x for x in f('google')),f('google')); pg.wait_for_timeout(100); pg.screenshot(path=S+'/s2.png')
    ok('two words any order',f('sheets google')==['Google Sheets']); ok('capitals + spaces',f('  CANVA ')==['Canva']); ok('by category',len(f('creative'))==6,f('creative')); ok('ai has no Gmail','Gmail' not in f('ai') and 'Claude Fundamentals' in f('ai') and len(f('ai'))==9,f('ai')); ok('gpt/mail',f('gpt')==['ChatGPT Fundamentals'] and f('mail')==['Gmail']); ok('by status',len(f('upcoming'))==18); ok('by skill',len(f('spreadsheet'))>0,f('spreadsheet'))
    ok('every title finds itself',pg.evaluate("COURSES.every(c=>searchCourses(c.title)[0].id===c.id||searchCourses(c.title).some(x=>x.id===c.id))"))
    ok('odd characters safe',f('(.*[<img src=x onerror=alert(1)>')==[] and 'No course matches' in pg.inner_text('#searchCount')); ok('clearing restores all',len(f(''))==24)
    f('google'); pg.keyboard.press('ArrowDown'); pg.keyboard.press('ArrowDown'); s=pg.evaluate("document.querySelector('[role=option][aria-selected=true] span').textContent"); ok('active option announced',pg.evaluate("document.getElementById(globalSearch.getAttribute('aria-activedescendant')).textContent.includes('"+s+"')"))
    pg.keyboard.press('Enter'); pg.wait_for_timeout(250); ok('arrows + enter opens '+s,pg.inner_text('.course-detail-info h1')==s and closed() and pg.input_value('#globalSearch')=='')
    pg.click('#globalSearch'); pg.keyboard.press('Escape'); ok('escape closes',closed()); pg.click('#searchToggle'); ok('arrow button opens',not closed()); pg.click('#searchToggle'); ok('arrow button closes',closed())
    pg.click('#globalSearch'); pg.mouse.click(40,700); ok('click outside closes',closed()); pg.click('#globalSearch'); pg.click('.search-result-item >> nth=3'); pg.wait_for_timeout(200); ok('mouse pick',pg.url.endswith('course/canva') and closed())
    pg.click('#exploreBtn'); pg.wait_for_timeout(300); pg.screenshot(path=S+'/s3.png'); pg.click('#globalSearch'); ok('only one menu open',not pg.evaluate("megaMenu.classList.contains('open')"))
    for w in ():
        pg.set_viewport_size({'width':w,'height':700}); pg.wait_for_timeout(80); print(w,pg.evaluate("(()=>{const r=globalSearch.getBoundingClientRect();return ['width',Math.round(r.width),'off-centre',Math.round((r.left+r.right)/2-document.documentElement.clientWidth/2),'gaps',Math.round(r.left-document.querySelector('.head-left .klogo').getBoundingClientRect().right),Math.round(document.querySelector('.btn-talk').getBoundingClientRect().left-r.right)]})()"))
    print(pg.errs); b.close()
    b,m=open_page(p,375,740,is_mobile=True,has_touch=True); m.tap('#globalSearch'); m.fill('#globalSearch','ai'); m.wait_for_timeout(200); m.screenshot(path=S+'/s4.png'); m.tap('.search-result-item >> nth=1'); m.wait_for_timeout(300); ok('phone tap pick','#course/' in m.url and m.is_hidden('#searchPanel')); m.tap('#mobileToggle'); m.wait_for_timeout(300); m.screenshot(path=S+'/s5.png'); print(m.errs); b.close()
im=Image.new('RGB',(1500,1500),'#999')
for i,(n,x,y,w,h) in enumerate((('s1',0,0,740,463),('s2',760,0,740,463),('s3',0,480,740,463),('s4',760,480,375,740),('s5',1125,480,375,740))): im.paste(Image.open(S+f'/{n}.png').convert('RGB').resize((w,h)),(x,y))
im.save(S+'/search.png')
