from common_live import *
with sync_playwright() as p:
    b,pg=open_page(p); a=pg.evaluate('[player.i,player.clock]'); pg.wait_for_timeout(1500); c=pg.evaluate('[player.i,player.clock,heroTyped.textContent.length]')
    print('animations running:',c[1]>a[1] or c[0]!=a[0],'| typing:',c[2]>0)
    pg.click('#exploreBtn'); print('dropdown live/upcoming:',pg.locator('.mega-live .mega-course').count(),pg.locator('.mega-cols .mega-course').count()); pg.keyboard.press('Escape')
    pg.fill('#globalSearch','canva'); print('search:',pg.locator('.search-result-item').first.inner_text().split('\n')[0]); pg.keyboard.press('Escape')
    pg.click('.btn-talk'); pg.wait_for_timeout(200); print('talk form opens:',pg.is_visible('#talkForm')); print('errors:',pg.errs); b.close()
