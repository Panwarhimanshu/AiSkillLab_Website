import re
S='C:/Users/Admin/AppData/Local/Temp/claude/s/384913279687/scratchpad'
def ed(n,*prs):
    p=S+'/'+n; t=open(p,encoding='utf-8').read()
    for a,b in prs: assert t.count(a)==1,(n,t.count(a),a[:70]); t=t.replace(a,b)
    open(p,'w',encoding='utf-8',newline='\n').write(t)
def cut(n,a,b,new):
    p=S+'/'+n; t=open(p,encoding='utf-8').read(); i=t.index(a); j=t.index(b,i); open(p,'w',encoding='utf-8',newline='\n').write(t[:i]+new+t[j:])
# markup
cut('parts/header.html','      <div class="nav-search"','      <button class="btn-talk"','')
ed('parts/header.html',('    <nav class="nav-links"','''    <div class="nav-search" id="navSearch" role="search">
      <input type="search" class="search-input" id="globalSearch" role="combobox" aria-expanded="false" aria-controls="searchResults" aria-autocomplete="list" aria-label="Search courses" placeholder="Search courses, tools or skills" autocomplete="off">
      <button type="button" class="search-toggle" id="searchToggle" tabindex="-1" aria-label="Show all courses"><svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.500 3.500L5 7l3.500-3.500"/></svg></button>
      <div class="search-panel" id="searchPanel" hidden>
        <p class="search-count" id="searchCount" aria-live="polite"></p>
        <div id="searchResults" role="listbox" aria-label="Courses"></div>
      </div>
    </div>
    <nav class="nav-links"'''))
# css
ed('parts/header.css',
 ('.header-inner{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:16px;height:72px}','.header-inner{display:grid;grid-template-columns:1fr minmax(0,620px) 1fr;grid-template-areas:"logo search actions" "nav nav nav";grid-template-rows:72px 44px;align-items:center;column-gap:24px}'),
 ('.head-right{justify-content:flex-end}','.head-left{grid-area:logo}\n.head-right{grid-area:actions;justify-content:flex-end}'),
 ('.nav-links{display:flex;','.nav-links{grid-area:nav;align-self:start;display:flex;'),
 ('calc(100vh - 72px)','calc(100vh - 116px)'))
cut('parts/header.css','/* Search */','/* Status tag */','''/* Search: large, centred, with a filterable course dropdown */
.search-input{width:100%;padding:12px 16px 12px 40px;border:1.5px solid #e2e8f0;border-radius:8px;font-size:.875rem;transition:border-color .2s;background:var(--ice) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24'%3E%3Cpath d='M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z' stroke='%23566578' stroke-width='2' fill='none' stroke-linecap='round'/%3E%3C/svg%3E") 12px center/16px no-repeat}
.search-input:focus{border-color:var(--blue);outline:none;background-color:var(--white)}
.nav-search{grid-area:search;position:relative}
.nav-search .search-input{height:48px;padding:0 48px 0 48px;border-color:#cfdaea;border-radius:12px;font-size:1rem;background-position:16px center;background-size:20px}
.nav-search .search-input:focus{border-color:var(--blue);box-shadow:0 0 0 3px rgba(35,75,133,.14)}
.search-toggle{position:absolute;right:4px;top:4px;width:40px;height:40px;display:grid;place-items:center;border-radius:9px;color:var(--text-s)}
.search-toggle:hover{background:#e3ebf5}
.search-toggle svg{width:13px;height:13px;transition:transform .25s}
.nav-search.open .search-toggle svg{transform:rotate(180deg)}
.search-panel{position:absolute;top:calc(100% + 8px);left:0;right:0;max-height:min(480px,calc(100dvh - 150px));overflow-y:auto;padding:8px;background:var(--white);border:1px solid #dfe8f2;border-radius:14px;box-shadow:0 18px 44px rgba(20,45,80,.16);z-index:1001}
.search-count{padding:8px 10px 4px;font-size:.813rem;color:var(--text-s)}
.search-group{padding-bottom:6px}
.search-group h3{padding:10px 10px 6px;font-size:.875rem;color:var(--navy)}
.search-result-item{display:flex;align-items:center;gap:12px;padding:8px 10px;border-radius:9px;font-size:.938rem;font-weight:500;color:var(--text)}
.search-result-item span{flex:1;min-width:0}
.search-result-item small{font-size:.813rem;font-weight:400;color:var(--text-s);text-align:right}
.search-result-item mark{color:inherit;font-weight:700;background:linear-gradient(var(--hl),var(--hl)) 0 100%/100% 3px no-repeat}
.search-result-item:hover,.search-result-item[aria-selected="true"]{background:var(--ice)}
.search-result-item[aria-selected="true"]{box-shadow:inset 0 0 0 1.5px var(--blue)}

''')
ed('parts/hl.css',('/* ===== TITLE','html{scroll-padding-top:128px}\n\n/* ===== TITLE'))
cut('parts/resp.css','@media','  .mega-menu{position:static','''@media(max-width:900px){
  .header-inner{grid-template-columns:1fr auto;grid-template-areas:"logo toggle" "search search";grid-template-rows:60px 60px;column-gap:12px}
  .mobile-toggle{display:flex;grid-area:toggle}
  .nav-search{align-self:start}
  .nav-search .search-input{padding-left:44px;background-position:14px center}
  .search-result-item small{display:none}
  .nav-links{position:fixed;top:120px;left:0;right:0;bottom:0;background:var(--white);flex-direction:column;justify-content:flex-start;align-items:stretch;padding:76px 24px 32px;visibility:hidden;opacity:0;transition:opacity .2s ease,visibility .2s;z-index:998;overflow-y:auto}
  .nav-links.open{visibility:visible;opacity:1}
  .nav-link{padding:14px 12px;font-size:1rem;width:100%}
  .head-right{display:none}
  .menu-open .head-right{display:flex;position:fixed;top:120px;left:0;right:0;padding:8px 24px 16px;background:var(--white);z-index:999}
  .menu-open .btn-talk,.menu-open .btn-signin{flex:1;min-height:44px}
''')
# js
cut('parts/router.js','function searchCourses(query) {','/* ===== MODALS ===== */','''const searchWords = query => query.toLowerCase().split(/\\s+/).filter(Boolean);

// Title matches win. Category, promo and description text are used only when no title matches.
function searchCourses(query) {
  const words = searchWords(query);
  const has = text => words.every(w => text.toLowerCase().includes(w));
  const byTitle = COURSES.filter(c => has(c.title));
  return byTitle.length ? byTitle
    : COURSES.filter(c => has(`${c.title} ${getCategoryBySlug(c.category).name} ${STATUS_LABEL[c.status]} ${COURSE_PROMOS[c.id][0]} ${c.description}`));
}

let searchIndex = -1;
const searchOptions = () => [...document.querySelectorAll('#searchResults [role="option"]')];

function renderSearch() {
  const query = document.getElementById('globalSearch').value;
  const words = searchWords(query).map(w => w.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&'));
  const mark = title => words.length ? title.replace(new RegExp(words.join('|'), 'gi'), m => `<mark>${m}</mark>`) : title;
  const found = searchCourses(query);
  document.getElementById('searchCount').textContent = !found.length ? `No course matches “${query.trim()}”. Try a tool name, such as Canva.`
    : words.length ? `${found.length} of ${COURSES.length} courses match “${query.trim()}”` : `All ${COURSES.length} courses`;
  document.getElementById('searchResults').innerHTML = ['live', 'upcoming'].map(status => {
    const list = found.filter(c => c.status === status);
    return list.length ? `<div class="search-group" role="group" aria-labelledby="sg-${status}">
      <h3 id="sg-${status}">${STATUS_LABEL[status]} (${list.length})</h3>
      ${list.map(c => `<a class="search-result-item" id="so-${c.id}" role="option" aria-selected="false" tabindex="-1" href="#course/${c.slug}">${markImg(c.id, 32)}<span>${mark(c.title)}</span><small>${getCategoryBySlug(c.category).name}</small></a>`).join('')}
    </div>` : '';
  }).join('');
  setSearchIndex(-1);
}
function setSearchIndex(i) {
  const input = document.getElementById('globalSearch'), options = searchOptions();
  searchIndex = options.length ? Math.max(-1, Math.min(i, options.length - 1)) : -1;
  options.forEach((o, n) => o.setAttribute('aria-selected', n === searchIndex));
  if (searchIndex < 0) { input.removeAttribute('aria-activedescendant'); return; }
  input.setAttribute('aria-activedescendant', options[searchIndex].id);
  options[searchIndex].scrollIntoView({ block: 'nearest' });
}
function setSearchOpen(open) {
  if (open) { closeMegaMenu(); closeMobileMenu(); renderSearch(); }
  document.getElementById('searchPanel').hidden = !open;
  document.getElementById('navSearch').classList.toggle('open', open);
  document.getElementById('globalSearch').setAttribute('aria-expanded', open);
  document.getElementById('searchToggle').setAttribute('aria-label', open ? 'Hide courses' : 'Show all courses');
  if (open) document.getElementById('searchPanel').scrollTop = 0;
}
function setupSearch() {
  const box = document.getElementById('navSearch'), input = document.getElementById('globalSearch'), panel = document.getElementById('searchPanel');
  input.addEventListener('focus', () => { if (panel.hidden) setSearchOpen(true); });
  input.addEventListener('click', () => { if (panel.hidden) setSearchOpen(true); });
  input.addEventListener('input', () => setSearchOpen(true));
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (panel.hidden) setSearchOpen(true);
      setSearchIndex(searchIndex + (e.key === 'ArrowDown' ? 1 : -1));
    } else if (e.key === 'Enter' && !panel.hidden && (searchIndex >= 0 || input.value.trim())) {
      e.preventDefault();
      searchOptions()[Math.max(0, searchIndex)]?.click();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      if (panel.hidden) input.value = ''; else setSearchOpen(false);
    }
  });
  document.getElementById('searchToggle').addEventListener('mousedown', e => {
    e.preventDefault();
    const open = panel.hidden;
    input.focus();
    setSearchOpen(open);
  });
  panel.addEventListener('mousedown', e => e.preventDefault());
  panel.addEventListener('click', e => {
    if (!e.target.closest('a')) return;
    input.value = '';
    setSearchOpen(false);
    input.blur();
  });
  box.addEventListener('focusout', e => { if (!box.contains(e.relatedTarget)) setSearchOpen(false); });
}

''')
ed('parts/router.js',
 ("  $('globalSearch').addEventListener('input', e => { closeMegaMenu(); handleSearch(e.target.value); });\n  $('globalSearch').addEventListener('keydown', e => {\n    if (e.key === 'Enter') $('searchResults').querySelector('a')?.click();\n  });\n  $('searchResults').addEventListener('click', e => { if (e.target.closest('a')) { clearSearch(); closeMobileMenu(); } });\n","  setupSearch();\n"),
 ("    if (!e.target.closest('#navSearch')) $('searchResults').innerHTML = '';\n",""),
 ("else { clearSearch(); closeMobileMenu(); }","else closeMobileMenu();"))
