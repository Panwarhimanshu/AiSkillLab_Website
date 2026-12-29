from common_live import *
ok=lambda n,c: print('PASS' if c else 'FAIL',n)
with sync_playwright() as p:
    b,pg=open_page(p); st=lambda: pg.evaluate("[player.i,Math.round(player.clock),heroTyped.textContent.length]")
    pg.click('#playerRail button >> nth=16'); pg.wait_for_timeout(4200); a=st(); ok('click logo selects and types',a[0]==16 and a[2]>40); r=pg.evaluate("(()=>{const r=playerRail,b=r.children[16];return Math.abs(b.offsetLeft+41-r.scrollLeft-r.clientWidth/2)})()"); ok('rail centres active logo',r<60)
    pg.click('#playerToggle'); a=st(); pg.wait_for_timeout(400); ok('pause',st()==a); pg.click('#playerToggle')
    pg.evaluate('player.clock=player.length-300'); pg.wait_for_timeout(900); ok('auto-advances',st()[0]==17)
    pg.evaluate('playCourse(23);player.clock=player.length-200'); pg.wait_for_timeout(700); ok('wraps to first',st()[0]==0)
    pg.evaluate("window.scrollTo(0,3000)"); pg.wait_for_timeout(900); a=st(); pg.wait_for_timeout(400); ok('stops off screen',st()==a)
    ok('all scenes <= 40s',pg.evaluate("COURSES.every((c,i)=>{playCourse(i);return player.length<=40000})")); print(pg.errs); b.close()
    b,pg=open_page(p,reduced_motion='reduce'); pg.wait_for_timeout(300); ok('reduced motion: still, full text',pg.evaluate("player.paused && heroTyped.textContent===COURSE_PROMOS.gmail[1]")); print(pg.errs); b.close()
