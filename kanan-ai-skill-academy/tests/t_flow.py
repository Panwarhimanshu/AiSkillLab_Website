from common import *
import datetime
ok=lambda n,c: print('PASS' if c else 'FAIL',n)
with sync_playwright() as p:
    b,pg=open_page(p); vis=lambda: pg.evaluate("[...document.querySelectorAll('.page')].filter(p=>p.offsetHeight).map(p=>p.id).join()")
    for sel,exp in (('.nav-link[data-page=about]','page-about'),('.nav-link[data-page=contact]','page-contact'),('.logo','page-home')):
        pg.click(sel); pg.wait_for_timeout(150); ok('route '+exp,vis()==exp)
    n=0
    for c in pg.evaluate('COURSES.map(c=>c.slug)'):
        pg.evaluate(f"location.hash='course/{c}'"); pg.wait_for_timeout(25); n+=vis()=='page-course-detail' and pg.inner_text('.course-detail-info h1')==pg.evaluate(f"getCourseBySlug('{c}').title")
    ok('24 course pages',n==24)
    pg.go_back(); pg.wait_for_timeout(150); ok('browser back',vis()=='page-course-detail')
    pg.evaluate("location.hash='category/digital-productivity'"); pg.wait_for_timeout(200); pg.click('#catDeck .view-btn[data-view=deck]'); pg.wait_for_timeout(100); ok('category deck has cards',pg.locator('#catDeck .deck-card-wrapper').count()==6 and pg.locator('#catDeck .deck-viewport').bounding_box()['height']>400)
    pg.click('#catDeck [data-deck-next]'); ok('deck next',pg.inner_text('#catDeck .deck-progress')=='2 of 6 courses')
    pg.fill('#catSearchInput','canva'); ok('category filter',pg.locator('#catGridView .course-card').count()==1)
    pg.evaluate("location.hash='courses'"); pg.wait_for_timeout(200); pg.type('#allCoursesSearch','claude'); ok('catalogue filter keeps focus',pg.evaluate("document.activeElement.id")=='allCoursesSearch' and pg.locator('#allCoursesContainer .course-card h4').first.inner_text()=='Claude Fundamentals')
    pg.click('#exploreBtn'); ok('dropdown 6 live 18 upcoming',pg.locator('.mega-live .mega-course').count()==6 and pg.locator('.mega-cols .mega-course').count()==18); pg.keyboard.press('Escape'); ok('escape closes dropdown',not pg.evaluate("megaMenu.classList.contains('open')"))
    pg.fill('#globalSearch','whats'); pg.keyboard.press('Enter'); pg.wait_for_timeout(200); ok('search enter',pg.url.endswith('course/whatsapp-business')); ok('upcoming CTA',pg.inner_text('.cd-enroll-box .btn-green')=='Notify me')
    # talk to expert
    pg.click('.btn-talk'); pg.wait_for_timeout(200); ok('focus in modal',pg.evaluate("document.activeElement.id")=='tkName')
    pg.fill('#tkName','Test Learner'); pg.fill('#tkMobile','98765 43210'); pg.fill('#tkEmail','test@example.com'); pg.fill('#tkCity','Vadodara'); pg.select_option('#tkService','IELTS'); pg.fill('#tkDate',(datetime.date.today()+datetime.timedelta(3)).isoformat() if False else pg.evaluate("localDate(new Date(Date.now()+3*864e5))"))
    pg.screenshot(path=S+'/d_talk.png'); pg.click('#talkSubmit'); pg.wait_for_timeout(200); ok('no consent, not sent',pg.is_hidden('#talkDoneView'))
    pg.check('[name=consent]'); pg.click('#talkSubmit'); pg.wait_for_selector('#talkDoneView:not([hidden])'); r1=pg.inner_text('#talkRef'); ok('reference '+r1,r1.startswith('KA-')); pg.screenshot(path=S+'/d_talk_done.png')
    pg.keyboard.press('Escape'); ok('focus returns',pg.evaluate("document.activeElement.className")=='btn-talk')
    f=dict(fullName='Test Learner',mobile='+919876543210',email='TEST@example.com',city='Surat',service='IELTS',preferredDate=pg.evaluate("localDate(new Date(Date.now()+5*864e5))"),preferredSlot='evening',consent=True)
    post=lambda d,**h: pg.request.post(URL+'api/callback-requests',data=d,headers=h) if h else pg.request.post(URL+'api/callback-requests',data=d)
    r=post(f); ok('repeat keeps reference',r.status==200 and r.json()['reference']==r1)
    ok('second topic new ref',post({**f,'service':'Visas'}).json()['reference']!=r1)
    ok('server needs consent',post({**f,'consent':False}).status==400); ok('bad mobile',post({**f,'mobile':'123'}).status==400); ok('honeypot',post({**f,'website':'x'}).status==400); ok('non-JSON refused',post('a=1',**{'content-type':'text/plain'}).status==400)
    ok('repo files not served',pg.request.get(URL+'apps/backend/data/academy.db').status==404 and pg.request.get(URL+'..%2f.git/config').status==404)
    ok('rate limit',[post({**f,'mobile':'1'}).status for _ in range(8)][-1]==429)
    pg.goto('file:///' + SITE + '/index.html'); pg.wait_for_timeout(400); pg.click('.btn-talk'); pg.wait_for_timeout(100); pg.evaluate("document.getElementById('talkForm').noValidate=true"); pg.click('#talkSubmit'); ok('file mode explains',"start-academy.cmd" in pg.inner_text('#talkError'))
    print([e for e in pg.errs if '400' not in e and '429' not in e and '404' not in e]); b.close()
