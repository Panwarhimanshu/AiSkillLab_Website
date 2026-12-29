S='C:/Users/Admin/AppData/Local/Temp/claude/s/384913279687/scratchpad'
p=S+'/parts/cards.css'; t=open(p,encoding='utf-8').read(); i=t.index('/* Course Library:')
open(p,'w',encoding='utf-8',newline='\n').write(t[:i]+'''/* Course Library: one wide card, only for the icon you click */
.spotlight-one:empty{display:none}
.spotlight-one .course-card{flex-direction:row;max-width:960px;margin:0 auto;border-color:var(--c);box-shadow:var(--shadow-l);animation:cardIn .4s var(--ease)}
.spotlight-one .course-card:hover{transform:none}
.spotlight-one .cc-art{width:46%;height:auto;min-height:370px}
.spotlight-one .cc-scene{transform:scale(1.5);transform-origin:50% 100%}
.spotlight-one .cc-body{min-width:0;padding:28px 32px}
.spotlight-one .cc-actions .btn{flex:0 1 170px}
@keyframes cardIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
@media(max-width:1000px){
  .spotlight-one .cc-scene{transform:scale(1.15)}
}
@media(max-width:760px){
  .spotlight-one .course-card{flex-direction:column;max-width:420px}
  .spotlight-one .cc-art{width:auto;height:222px;min-height:0}
  .spotlight-one .cc-scene{transform:none}
  .spotlight-one .cc-body{padding:20px 22px 22px}
  .spotlight-one .cc-actions .btn{flex:1 1 124px}
}

''')
post = r'''# ---- Course Library: nothing until an icon is clicked, then only that course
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
'''
open(S+'/patch.py','a',encoding='utf-8').write(post)
