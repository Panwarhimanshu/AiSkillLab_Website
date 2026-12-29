from common import *
with sync_playwright() as p:
    b,pg=open_page(p); pg.wait_for_timeout(4200); pg.screenshot(path=S+'/d_top.png')
    pg.hover('.logo'); pg.wait_for_timeout(700); pg.screenshot(path=S+'/d_logo.png',clip=dict(x=60,y=0,width=420,height=72)); pg.mouse.move(700,700)
    pg.click('#exploreBtn'); pg.wait_for_timeout(500); pg.screenshot(path=S+'/d_mega.png'); pg.keyboard.press('Escape')
    pg.fill('#globalSearch','can'); pg.wait_for_timeout(200); pg.screenshot(path=S+'/d_search.png',clip=dict(x=700,y=0,width=740,height=420)); pg.keyboard.press('Escape')
    pg.locator('#categoriesSection').scroll_into_view_if_needed(); pg.click('.cat-btn >> nth=1'); pg.wait_for_timeout(1500); pg.screenshot(path=S+'/d_cat.png')
    pg.click('.cat-btn >> nth=1'); pg.locator('#courseDeck').scroll_into_view_if_needed(); pg.click('#homeDeck [data-deck-next]'); pg.click('#homeDeck [data-deck-next]'); pg.wait_for_timeout(1200)
    pg.locator('#courseDeck').screenshot(path=S+'/d_deck.png')
    pg.locator('.zigzag').screenshot(path=S+'/d_zig.png')
    print(pg.errs,pg.evaluate('document.documentElement.scrollWidth')); b.close()
