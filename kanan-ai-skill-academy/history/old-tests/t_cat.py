from common_live import *
with sync_playwright() as p:
    b,pg=open_page(p); pg.evaluate("location.hash='courses'"); pg.wait_for_timeout(300); pg.type('#allCoursesSearch','claude'); print('catalogue page search:',pg.locator('#allCoursesContainer .course-card h4').all_inner_texts()); pg.fill('#allCoursesSearch',''); print('cleared:',pg.locator('#allCoursesContainer .course-card').count(),pg.errs); b.close()
