import sys,re,json,base64,shutil,os
S,P=sys.argv[1:3]; f=P+'/index.html'; base=S+'/index.base.html'
if not os.path.exists(base): shutil.copy(f,base)
t=open(base,encoding='utf-8',newline='').read(); print('CRLF' if '\r\n' in t else 'LF'); t=t.replace('\r\n','\n')
part=lambda n:open(S+'/parts/'+n,encoding='utf-8').read()
b64=lambda p,m:'data:'+m+';base64,'+base64.b64encode(open(P+p,'rb').read()).decode()
MASCOT=b64('/assets/mascot/kanan-falcon.webp','image/webp'); L=json.load(open(S+'/logo_layers.json')); LOGO=L['full']
g=lambda side:''.join(f'<i class="k-{side} k-ghost" style="--n:{n}"></i>' for n in(3,2,1))
KL=f'<span class="klogo"><img src="{LOGO}" width="184" height="27" alt="Kanan.co, Let\'s Grow Globally"></span>'
def sub(a,b,new,inc=False):
  global t
  i=t.index(a); assert t.count(a)==1,a
  j=t.index(b,i+len(a)); t=t[:i]+new+t[j:]
def rep(a,b,n=1):
  global t
  assert t.count(a)==n,(t.count(a),a[:90]); t=t.replace(a,b)
# ---- CSS
rep("  --ease:cubic-bezier(.22,.8,.22,1);\n}","  --ease:cubic-bezier(.22,.8,.22,1);\n  --hl:#7DD8B2;\n  --k-body:url("+L['body']+");\n  --k-left:url("+L['left']+");\n  --k-right:url("+L['right']+");\n}\n.page{display:none}\n.page.active{display:block}\n[hidden]{display:none!important}")
sub('/* ===== PRELOADER ===== */\n#pre','/* ===== HEADER ===== */',part('preloader.css'))
sub('/* ===== HEADER ===== */\n#header','/* ===== HERO ===== */',part('logo.css')+part('header.css'))
sub('/* ===== HERO ===== */','/* ===== COURSE SPOTLIGHT (icon',part('hero.css')+part('scenes.css'))
sub('/* ===== CATEGORIES GRID ===== */','/* Inline category details panel */',part('cats.css'))
rep('.cat-details-panel.open{max-height:4000px','.cat-details-panel.open{max-height:6000px')
sub('/* Deck View */','/* Grid View */',part('deck.css'))
rep('.deck-viewport.hidden{display:none}\n','')
rep('/* ===== BACK TO TOP ===== */\n#back',part('hl.css')+'/* ===== BACK TO TOP ===== */\n#back')
rep('/* ===== RESPONSIVE ===== */\n','/* ===== RESPONSIVE ===== */\n'+part('resp.css'))
rep('  .mega-grid{grid-template-columns:repeat(2,1fr)}\n','')
rep('  .hero-actions{justify-content:center}\n  .hero-visual{order:-1}\n  .hero-illustration{max-width:400px;margin:0 auto}\n','  .hero-actions{justify-content:center}\n  .hero-grid{gap:40px}\n  .player{width:100%;max-width:640px;margin:0 auto;text-align:left}\n')
sub('  .nav-links{position:fixed;top:72px;left:0;right:0;bottom:0;background:var(--white);flex-direction:column;padding:24px','  .cat-grid{grid-template-columns:1fr}','')
rep('  .cat-grid{grid-template-columns:1fr}\n','  .cat-grid{grid-template-columns:1fr}\n  .mega-cols{grid-template-columns:1fr 1fr}\n')
rep('  .deck-viewport{min-height:400px}\n  .course-card{max-width:340px}\n','')
sub('  .hero-cards{flex-direction:column','  .cta-box{padding:calc(var(--sp)*5)}','  .form-grid{grid-template-columns:1fr}\n  .zigzag-visual{aspect-ratio:auto}\n  .zigzag-visual-inner{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;padding:16px}\n  .modal-wide{padding:24px 20px}\n  .player-head .tag{display:none}\n  .klogo{--kh:27px}\n  .footer-brand .klogo{--kh:27px}\n  .mega-cols{grid-template-columns:1fr}\n  .mega-cat-title{min-height:0}\n')
rep('.course-media .media-placeholder svg{width:48px;height:48px;opacity:.3}\n','.course-media .mark{width:var(--m);height:var(--m)}\n')
rep('Programs Available','Programs')
rep('.tool-bar{display:flex;','.tool-bar{display:flex;align-items:flex-start;')
rep('  width:46px;height:46px;border-radius:13px;overflow:hidden;\n','  width:46px;height:46px;border-radius:24%;overflow:hidden;\n')
rep('.tool-icon svg{display:block;width:100%;height:100%}','.tool-icon img,.spotlight-logo img{display:block;width:100%;height:100%}')
rep('.spotlight-logo svg{display:block;width:100%;height:100%}\n','')
rep('border-radius:50px;white-space:nowrap}\n.spotlight-meta','border-radius:16px}\n.spotlight-meta')
rep('.spotlight-card{grid-template-columns:1fr;grid-template-areas:"logo" "info" "action";text-align:left}','.spotlight-card{grid-template-columns:minmax(0,1fr);grid-template-areas:"logo" "info" "action";padding:24px}\n  .spotlight-action{flex-direction:column}')
rep('.course-meta span{display:flex;align-items:center;gap:4px}','.course-meta .tag{font-size:.813rem}')
# ---- markup
sub('<!-- ===== PRELOADER ===== -->','<!-- ===== HEADER ===== -->',part('preloader.html').replace('@@MASCOT@@',MASCOT).replace('@@KLOGO@@',KL))
sub('<!-- ===== HEADER ===== -->','<!-- ===== PAGES CONTAINER ===== -->',part('header.html').replace('@@KLOGO@@',KL))
sub('      <div class="hero-content">','  <!-- Course Spotlight',part('hero.html'))
rep("Tap any tool to preview its course — the same logo, outcomes and course length you'll see once you're enrolled.","Choose any tool to see its outcomes, level and format.")
rep('24<span class="stat-accent">+</span>','24')
rep('Four carefully curated categories spanning digital productivity, professional skills, AI tools, and creative applications.','Choose a category to see its six courses.')
sub('      <div class="deck-controls">\n        <div class="deck-view-toggle" role="tablist">\n          <button class="view-btn active" data-view="deck"','    </div>\n  </section>\n\n  <!-- Approach -->','      <div id="homeDeck" data-deck></div>\n')
rep('<section class="about-page active">','<section class="about-page">'); rep('<section class="contact-page active">','<section class="contact-page">')
rep('.about-page,.contact-page{padding:calc(var(--sp)*10) 0;display:none}\n.about-page.active,.contact-page.active{display:block}','.about-page,.contact-page{padding:calc(var(--sp)*10) 0}')
rep("<p>Kanan's AI Skill Academy<br>Contact us through the form for location details.</p>","<p>Kanan House, 2nd Floor, Trident Complex,<br>Opp. Adani Gas Station, Vadodara 390007</p>")
rep('<h4>Operating Hours</h4>\n            <p>Monday – Saturday<br>9:00 AM – 6:00 PM</p>','<h4>Talk to Expert</h4>\n            <p>Call <a href="tel:+919687355566">+91 96873 55566</a> or ask us to call you.</p>\n            <button class="btn btn-primary" style="margin-top:12px" onclick="openTalkModal()">Request a call</button>')
sub('        <div class="logo" style="pointer-events:none">','        <p>Practical digital skills','        '+KL+'\n')
rep('<!-- ===== TOAST ===== -->',part('talk.html')+'<!-- ===== TOAST ===== -->')
rep('<button type="submit" class="btn btn-green">Confirm Enrollment</button>','<button type="submit" class="btn btn-green" id="enrollSubmit">Confirm Enrollment</button>')
t=re.sub(r'(<a href="#[a-z]+[^"]*"[^>]*?) onclick="navigateTo\([^"]*\)"',r'\1',t)
# ---- JS
sub('/* ===== COURSE LOGO PLACEHOLDER ===== */','function hexToRgba(',"/* ===== TOOL LOGOS =====\n   Branded marks: Iconify \"logos\" and Simple Icons (both CC0). Topic icons follow the Academy brochure. */\n"+open(S+'/icons.js',encoding='utf-8').read()+"const markImg = (id, size) => `<img class=\"mark\"${size ? ` style=\"--m:${size}px\"` : ''} src=\"${TOOL_ICONS[id]}\" alt=\"\">`;\nconst statusTag = c => `<span class=\"tag ${c.status}\">${STATUS_LABEL[c.status]}</span>`;\n")
rep("${getToolIcon(c.id, 'bar')}",'<img src="${TOOL_ICONS[c.id]}" alt="">'); rep("${getToolIcon(c.id, 'spot')}",'<img src="${TOOL_ICONS[c.id]}" alt="">')
rep("  if (el) el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });","  const wrap = el.closest('.tool-bar-wrap');\n  wrap.scrollTo({ left: el.offsetLeft - (wrap.clientWidth - el.offsetWidth) / 2, behavior: 'smooth' });")
rep('<div class="spotlight-eyebrow" style="color:${c.brandColor}">','<div class="spotlight-eyebrow">'); rep(';color:${c.brandColor}">${o}</span>','">${o}</span>')
rep('        <span>${c.accessType} access</span>\n','        ${statusTag(c)}\n')
rep("""onclick="openEnrollModal('${c.title}')">Enroll</button>\n    </div>\n  `;""","""onclick="openEnrollModal('${c.title}')">${c.status === 'live' ? 'Enroll' : 'Notify me'}</button>\n    </div>\n  `;\n  highlightTitles();""")
sub('/* ===== RENDER MEGA MENU ===== */','/* ===== RENDER ZIGZAG ===== */',part('mega.js'))
rep('<div class="zz-mini-icon" style="background:${c.accentColor};color:${c.brandColor}">${c.title.charAt(0)}</div>\n            <div class="zz-mini-label">${c.title.length > 12 ? c.title.substring(0,11)+\'…\' : c.title}</div>','${markImg(c.id, 40)}\n            <div class="zz-mini-label">${c.title}</div>')
rep('.zz-mini{','.zz-mini .mark{margin:0 auto 10px}\n.zz-mini{')
rep('padding:22px 14px;text-align:center','padding:16px 8px;text-align:center')
rep('.zz-mini-label{font-size:.75rem;','.zz-mini-label{line-height:1.3;font-size:.75rem;')
sub('/* ===== COURSE CARD COMPONENT ===== */','/* ===== CATEGORY PAGE ===== */\nfunction',part('card.js')+part('deck.js'))
sub('      <div class="deck-controls">\n        <div class="deck-view-toggle" role="tablist">\n          <button class="view-btn" data-view="deck"','      <div style="text-align:center;margin-top:40px">',"      <div id=\"catDeck\" data-deck>\n        ${deckControls('grid')}\n        <div class=\"grid-view active\" id=\"catGridView\">${courses.map(renderCourseCard).join('')}</div>\n      </div>\n")
rep("""← All Categories</a>\n      </div>\n    </div>\n  </section>`;\n}""","""← All Categories</a>\n      </div>\n    </div>\n  </section>`;\n  createDeck(document.getElementById('catDeck'), courses);\n}""")
rep("  const gridView = document.getElementById('catGridView');\n","  const gridView = document.getElementById('catGridView');\n  setDeckView(document.getElementById('catDeck'), 'grid');\n")
sub('function switchCatView(','/* ===== ALL COURSES PAGE ===== */','')
t=t.replace("renderCourseCard(c, {grid: true})","renderCourseCard(c)")
# all-courses page: only the results re-render, so typing keeps focus
sub('      <div id="allCoursesContainer">','  </section>`;\n}\n\nfunction filterAll','      <div id="allCoursesContainer"></div>\n    </div>\n')
rep("  </section>`;\n}\n\nfunction filterAll","  </section>`;\n  filterAllCourses('');\n}\n\nfunction filterAll")
sub('  if (!query) {\n    renderAllCoursesPage();',"  container.innerHTML = filtered.length","""  if (!query) {
    container.innerHTML = CATEGORIES.map(cat => `
      <div class="catalogue-cat" style="margin-bottom:48px">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:24px">
          ${getCategoryIcon(cat.slug, 40)}
          <div>
            <h2 style="font-size:1.375rem;color:var(--navy)">${cat.name}</h2>
            <a href="#category/${cat.slug}" style="font-size:.875rem;color:var(--blue)">View category</a>
          </div>
        </div>
        <div class="grid-view active">${getCoursesForCategory(cat.slug).map(c => renderCourseCard(c)).join('')}</div>
      </div>`).join('');
    highlightTitles();
    return;
  }
  const filtered = searchCourses(query);
""")
rep('.course-detail{padding:calc(var(--sp)*6) 0;display:none}\n.course-detail.active{display:block}','.course-detail{padding:calc(var(--sp)*6) 0}')
rep('.cat-page{padding:calc(var(--sp)*10) 0;display:none}\n.cat-page.active{display:block}','.cat-page{padding:calc(var(--sp)*10) 0}')
rep("""<div class="cd-cat" style="${getCategoryBadgeStyle(course.category).replace('background','_bg').replace('color','color')}">""",'<div class="cd-cat">')
rep('<div class="cd-meta-item"><strong>Access:</strong> ${course.accessType}</div>','<div class="cd-meta-item">${statusTag(course)}</div>')
sub('            <p>Ready to build your ${course.title} skills?</p>','          </div>',"""            <p>${course.status === 'live' ? `Ready to build your ${course.title} skills?` : `${course.title} is in preparation. We can tell you when it opens.`}</p>
            <button class="btn btn-green" onclick="openEnrollModal('${course.title}')">${course.status === 'live' ? 'Enroll Now' : 'Notify me'}</button>
            <button class="btn btn-outline" onclick="openTalkModal('${course.id}')">Talk to Expert</button>
            <p class="cd-sim-label">Enrollment is simulated in this prototype.</p>
""")
sub('            ${getCourseLogo(course)}\n            <div style="margin-top:16px','          </div>\n        </div>\n      </div>\n\n      <div class="cd-section">','            <div style="display:flex;justify-content:center">${markImg(course.id, 112)}</div>\n')
rep("  window.scrollTo({top: 0, behavior: 'smooth'});\n}\n\n/* ===== ROUTING","}\n\n/* ===== ROUTING")
sub('/* ===== ROUTING ===== */','</script>\n</body>',part('promos.js')+part('scenes.js')+part('player.js')+part('router.js'))
assert 'getToolIcon' not in t and 'getCourseLogo' not in t
open(f,'w',encoding='utf-8',newline='\n').write(t); print(len(t)); js=t[t.rindex('<script>')+8:t.rindex('</script>')]; open(S+'/check.js','w',encoding='utf-8').write(js)
# ---- tab icon
t=open(f,encoding='utf-8').read(); t,n=re.subn(r'<link rel="icon"[^>]*>',lambda m:open(S+'/fav_links.html').read(),t); assert n==1; open(f,'w',encoding='utf-8',newline='\n').write(t)
# ---- course cards in the reference layout, and three of them in the Course Library
t=open(f,encoding='utf-8').read()
def between(a,b,new):
  global t
  i=t.index(a); j=t.index(b,i); t=t[:i]+new+t[j:]
between('/* ===== COURSE CARD ===== */','/* ===== APPROACH ===== */',part('cards.css'))
between('.spotlight-card{\n  border-radius','/* ===== STATS ===== */','')
rep('class="spotlight-card" id="spotlightCard"','class="spotlight-trio" id="spotlightCard"')
between('function renderSpotlight(courseId) {','/* ===== HELPER FUNCTIONS ===== */',"""function renderSpotlight(courseId) {
  const c = COURSES.find(x => x.id === courseId), row = document.getElementById('spotlightCard');
  if (!c || !row) return;
  const list = getCoursesForCategory(c.category), at = list.indexOf(c);
  const trio = list.slice(at - at % 3, at - at % 3 + 3), key = trio.map(x => x.id).join();
  if (row.dataset.trio !== key) {
    row.dataset.trio = key;
    row.innerHTML = trio.map(renderCourseCard).join('');
    row.querySelectorAll('.hl').forEach(el => el.classList.add('on'));
  }
  row.querySelectorAll('.course-card').forEach(el => el.classList.toggle('picked', el.dataset.id === c.id));
  const picked = row.querySelector('.picked');
  if (row.scrollWidth > row.clientWidth) row.scrollTo({ left: picked.offsetLeft - row.offsetLeft - (row.clientWidth - picked.offsetWidth) / 2, behavior: 'smooth' });
}

""")
open(f,'w',encoding='utf-8',newline='\n').write(t)
js=t[t.rindex('<script>')+8:t.rindex('</script>')]; open(S+'/check.js','w',encoding='utf-8').write(js)
# ---- Course Library: nothing until an icon is clicked, then only that course
t=open(f,encoding='utf-8').read()
rep('class="spotlight-trio" id="spotlightCard"','class="spotlight-one" id="spotlightCard"')
rep('role="tablist" aria-label="Choose a course to preview"','role="group" aria-label="Choose a course to preview"')
between('function renderToolBar() {','/* ===== HELPER FUNCTIONS ===== */',"""function renderToolBar() {
  const bar = document.getElementById('toolBar');
  if (!bar) return;
  bar.innerHTML = COURSES.map(c => `
    <button class="tool-item" style="--brand:${c.brandColor}" data-id="${c.id}" aria-pressed="false" aria-controls="spotlightCard" onclick="selectSpotlightTool('${c.id}')">
      <span class="tool-icon"><img src="${TOOL_ICONS[c.id]}" alt=""></span>
      <span class="tool-label">${c.title}</span>
    </button>
  `).join('');
}
function selectSpotlightTool(id) {
  spotlightActiveId = spotlightActiveId === id ? null : id;   // a second click closes the card
  document.querySelectorAll('#toolBar .tool-item').forEach(btn => {
    const on = btn.dataset.id === spotlightActiveId;
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-pressed', on);
  });
  renderSpotlight(spotlightActiveId);
  if (!spotlightActiveId) return;
  const el = document.querySelector(`#toolBar .tool-item[data-id="${id}"]`), wrap = el.closest('.tool-bar-wrap');
  wrap.scrollTo({ left: el.offsetLeft - (wrap.clientWidth - el.offsetWidth) / 2, behavior: 'smooth' });
  document.getElementById('spotlightCard').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
function renderSpotlight(courseId) {
  const c = COURSES.find(x => x.id === courseId), row = document.getElementById('spotlightCard');
  row.innerHTML = c ? renderCourseCard(c) : '';
  if (!c) return;
  row.querySelector('.course-card').classList.add('picked');
  row.querySelector('.hl').classList.add('on');
}

""")
open(f,'w',encoding='utf-8',newline='\n').write(t)
js=t[t.rindex('<script>')+8:t.rindex('</script>')]; open(S+'/check.js','w',encoding='utf-8').write(js)
# ---- contact form in the landing page footer
t=open(f,encoding='utf-8').read()
FORM = """<div class="footer-contact" id="footerContact">
      <div>
        <h3>Contact Us</h3>
        <p>Have questions about our programs? Send us a message.</p>
        <p>Kanan House, 2nd Floor, Trident Complex,<br>Opp. Adani Gas Station, Vadodara 390007</p>
        <p><a href="tel:+919687355566">+91 96873 55566</a></p>
      </div>
      <form onsubmit="handleContact(event)">
        <div class="fc-row">
          <label>Full Name<input type="text" autocomplete="name" required></label>
          <label>Email Address<input type="email" autocomplete="email" required></label>
        </div>
        <label>Subject<select><option>General Inquiry</option><option>Course Information</option><option>Technical Support</option><option>Partnership</option></select></label>
        <label>Message<textarea rows="4" required></textarea></label>
        <div class="fc-send"><button type="submit" class="btn btn-green">Send Message</button><small>This is a simulation. No data is transmitted.</small></div>
      </form>
    </div>
    """
assert t.count('<div class="footer-grid">')==1
t=t.replace('<div class="footer-grid">', FORM+'<div class="footer-grid">')
CSS = """/* Contact form at the top of the landing page footer */
.footer-contact{display:grid;grid-template-columns:1fr 1.5fr;gap:48px;padding-bottom:48px;margin-bottom:48px;border-bottom:1px solid rgba(255,255,255,.12)}
.footer-contact h3{font-size:clamp(1.5rem,2.5vw,2rem);color:var(--white);margin-bottom:12px}
.footer-contact p{font-size:.938rem;line-height:1.7;margin-bottom:14px;max-width:340px}
.footer .footer-contact p a{display:inline;font-size:.938rem;font-weight:600;color:var(--white)}
.footer-contact label{display:block;font-size:.813rem;font-weight:600;color:var(--white);margin-bottom:14px}
.footer-contact input,.footer-contact select,.footer-contact textarea{display:block;width:100%;margin-top:6px;padding:11px 14px;border:1.5px solid transparent;border-radius:8px;background:var(--white);color:var(--text);font-size:.875rem;font-weight:400}
.footer-contact input,.footer-contact select{height:44px}
.footer-contact textarea{resize:vertical;min-height:96px}
.footer-contact :focus-visible{outline:3px solid #7DD8B2;outline-offset:1px}
.fc-row{display:grid;grid-template-columns:1fr 1fr;gap:0 14px}
.fc-send{display:flex;align-items:center;flex-wrap:wrap;gap:14px}
.fc-send small{font-size:.75rem;font-style:italic}
@media(max-width:900px){.footer-contact{grid-template-columns:1fr;gap:20px}}
@media(max-width:560px){.fc-row{grid-template-columns:1fr}}

"""
assert t.count('/* ===== BACK TO TOP ===== */\n#back')==1
t=t.replace('/* ===== BACK TO TOP ===== */\n#back', CSS+'/* ===== BACK TO TOP ===== */\n#back')
assert t.count('/* ===== HERO COURSE PLAYER')==1
t=t.replace('/* ===== HERO COURSE PLAYER', part('flight.js')+'/* ===== HERO COURSE PLAYER')
open(f,'w',encoding='utf-8',newline='\n').write(t)
js=t[t.rindex('<script>')+8:t.rindex('</script>')]; open(S+'/check.js','w',encoding='utf-8').write(js)
