from common import *
with sync_playwright() as p:
    b,pg=open_page(p,375,812,has_touch=True,is_mobile=True)
    for i,s in enumerate(('#courseSpotlight','#categoriesSection','#courseDeck')): pg.locator(s).scroll_into_view_if_needed(); pg.wait_for_timeout(900); pg.locator(s).screenshot(path=S+f'/n{i}.png')
    b.close()
