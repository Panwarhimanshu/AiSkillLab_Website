import sys
from playwright.sync_api import sync_playwright
S=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(channel="chrome"); pg=b.new_page(viewport={'width':1000,'height':560}); pg.goto('file:///'+S+'/icons/prev.html'); pg.screenshot(path=S+'/icons.png'); b.close()
