S = 'C:/Users/Admin/AppData/Local/Temp/claude/s/384913279687/scratchpad'
post = r'''# ---- course cards in the reference layout, and three of them in the Course Library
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
'''
open(S + '/patch.py', 'a', encoding='utf-8').write(post)
