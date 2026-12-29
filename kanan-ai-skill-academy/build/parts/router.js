/* ===== TITLE HIGHLIGHTS ===== */
const TITLES = '.hero h1 .accent, .section-title, .about-hero h1, .cat-hero h1, .course-detail-info h1, .cd-section h2, .zigzag-content h3, .about-card h3, .approach-card h4, .contact-info-card h4, .cta-box h2, .cat-details-header h3, .spotlight-info h3, .catalogue-cat h2, .footer-contact h3';
function highlightTitles() {
  document.querySelectorAll(TITLES).forEach(el => {
    if (el.querySelector('.hl')) return;
    el.innerHTML = `<span class="hl">${el.innerHTML}</span>`;
  });
}

/* ===== ROUTING ===== */
let currentRoute = null;

function navigateTo(page, params = {}) {
  const route = page === 'category' ? `category/${params.cat}` : page === 'course-detail' ? `course/${params.course}` : page;
  if (location.hash.slice(1) !== route) { location.hash = route; return; }
  showRoute();
}

function showRoute() {
  const route = location.hash.slice(1) || 'home';
  closeMegaMenu();
  closeMobileMenu();
  if (route === currentRoute) return;
  currentRoute = route;

  const [name, slug] = route.split('/');
  let page = 'home';
  if (name === 'category' && getCategoryBySlug(slug)) { renderCategoryPage(slug); page = 'category'; }
  else if (name === 'course' && getCourseBySlug(slug)) { renderCourseDetail(slug); page = 'course-detail'; }
  else if (name === 'courses') { renderAllCoursesPage(); page = 'courses'; }
  else if (name === 'about' || name === 'contact') page = name;

  document.querySelectorAll('.page').forEach(p => p.classList.toggle('active', p.id === `page-${page}`));
  document.getElementById('footerContact').hidden = page !== 'home';
  document.querySelectorAll('.nav-link').forEach(l => l.classList.toggle('active', l.dataset.page === page));
  document.getElementById('exploreBtn').classList.toggle('active', ['courses', 'category', 'course-detail'].includes(page));
  highlightTitles();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

/* ===== MEGA MENU ===== */
function toggleMegaMenu() {
  const open = document.getElementById('megaMenu').classList.toggle('open');
  document.getElementById('exploreBtn').setAttribute('aria-expanded', open);
}
function closeMegaMenu() {
  document.getElementById('megaMenu').classList.remove('open');
  document.getElementById('exploreBtn').setAttribute('aria-expanded', 'false');
}

/* ===== MOBILE MENU ===== */
function setMobileMenu(open) {
  document.getElementById('navLinks').classList.toggle('open', open);
  document.getElementById('header').classList.toggle('menu-open', open);
  document.getElementById('mobileToggle').classList.toggle('open', open);
  document.getElementById('mobileToggle').setAttribute('aria-expanded', open);
  document.body.style.overflow = open ? 'hidden' : '';
}
const closeMobileMenu = () => setMobileMenu(false);

/* ===== SEARCH ===== */
const searchWords = query => query.toLowerCase().split(/\s+/).filter(Boolean);

// Best match level wins: start of a word in the title, category or status, then anywhere in the title, then the full text.
function searchCourses(query) {
  const words = searchWords(query);
  const label = c => `${c.title} ${getCategoryBySlug(c.category).name} ${STATUS_LABEL[c.status]}`.toLowerCase();
  const levels = [
    c => { const parts = label(c).split(/[^a-z0-9]+/); return words.every(w => w.split(/[^a-z0-9]+/).filter(Boolean).every(x => parts.some(p => p.startsWith(x)))); },
    c => words.every(w => c.title.toLowerCase().includes(w)),
    c => words.every(w => `${label(c)} ${COURSE_PROMOS[c.id][0]} ${c.description}`.toLowerCase().includes(w))
  ];
  if (words.length && !/[a-z0-9]/i.test(query)) return [];
  for (const match of levels) {
    const found = COURSES.filter(match);
    if (found.length) return found;
  }
  return [];
}

let searchIndex = -1;
const searchOptions = () => [...document.querySelectorAll('#searchResults [role="option"]')];

function renderSearch() {
  const query = document.getElementById('globalSearch').value;
  const words = searchWords(query).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const starts = new RegExp(`\\b(${words.join('|')})`, 'gi'), anywhere = new RegExp(words.join('|'), 'gi');
  const mark = title => words.length ? title.replace(title.search(starts) >= 0 ? starts : anywhere, m => `<mark>${m}</mark>`) : title;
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

/* ===== MODALS ===== */
let modalReturnFocus = null;
function openModal(id) {
  const overlay = document.getElementById(id);
  modalReturnFocus = document.activeElement;
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
  setTimeout(() => overlay.querySelector('input, select')?.focus(), 60);
}
function closeModal(id) {
  const overlay = document.getElementById(id);
  if (!overlay.classList.contains('open')) return;
  overlay.classList.remove('open');
  document.body.style.overflow = '';
  modalReturnFocus?.focus();
}
function openEnrollModal(courseName) {
  const live = COURSES.find(c => c.title === courseName).status === 'live';
  document.getElementById('enrollTitle').textContent = live ? 'Enroll Now' : 'Tell me when it opens';
  document.getElementById('enrollSubmit').textContent = live ? 'Confirm Enrollment' : 'Notify me';
  document.getElementById('enrollCourseName').textContent = courseName;
  openModal('enrollModal');
}
function handleSignIn(e) {
  e.preventDefault();
  closeModal('signinModal');
  showToast('Sign-in simulated. No account was opened.');
}
function handleEnroll(e) {
  e.preventDefault();
  closeModal('enrollModal');
  showToast('Simulated. Nothing was saved or sent.');
}
function handleContact(e) {
  e.preventDefault();
  showToast('Simulated. Your message was not sent.');
  e.target.reset();
}

/* ===== TALK TO EXPERT (stored by apps/backend/server.mjs) ===== */
const CALLBACK_URL = '/api/callback-requests';
const SERVICES = ['Not sure where to start', 'Academy courses', 'Study abroad', 'University and course selection', 'IELTS', 'PTE', 'TOEFL', 'Visas', 'Education loans', 'Careers', 'Classroom, corporate or institutional training'];
const localDate = d => new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

function setupTalkForm() {
  document.getElementById('tkService').innerHTML = SERVICES.map(s => `<option>${s}</option>`).join('');
  document.getElementById('tkCourse').innerHTML = '<option value="">No particular course</option>' + COURSES.map(c => `<option value="${c.id}">${c.title}</option>`).join('');
}
function openTalkModal(courseId) {
  closeMobileMenu();
  document.getElementById('talkFormView').hidden = false;
  document.getElementById('talkDoneView').hidden = true;
  document.getElementById('talkError').textContent = '';
  const now = new Date(), date = document.getElementById('tkDate');
  date.min = localDate(now);
  date.max = localDate(new Date(now.getTime() + 90 * 864e5));
  if (courseId) {
    document.getElementById('tkCourse').value = courseId;
    document.getElementById('tkService').value = 'Academy courses';
  }
  openModal('talkModal');
}
async function handleTalk(e) {
  e.preventDefault();
  const form = e.target, error = document.getElementById('talkError'), btn = document.getElementById('talkSubmit');
  error.textContent = '';
  if (location.protocol === 'file:') {
    error.textContent = 'This page was opened as a file, so it cannot reach the database. Run start-academy.cmd and open http://localhost:4321.';
    return;
  }
  const data = Object.fromEntries(new FormData(form));
  data.consent = form.consent.checked;
  data.timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  btn.disabled = true;
  btn.textContent = 'Sending…';
  try {
    const res = await fetch(CALLBACK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    const out = await res.json();
    if (!res.ok) throw new Error(out.error);
    document.getElementById('talkRef').textContent = out.reference;
    document.getElementById('talkDoneText').textContent = out.created
      ? 'We have saved your request. Keep this reference number for when we call.'
      : 'You already had an open request about this, so we updated it. The reference stays the same.';
    document.getElementById('talkFormView').hidden = true;
    document.getElementById('talkDoneView').hidden = false;
    document.getElementById('talkDoneTitle').focus();
    form.reset();
  } catch (err) {
    error.textContent = err instanceof TypeError || err instanceof SyntaxError
      ? 'We could not reach the booking service, so nothing was saved. Please try again.'
      : err.message;
  } finally {
    btn.disabled = false;
    btn.textContent = 'Request a call';
  }
}

/* ===== TOAST ===== */
let toastTimer;
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.style.opacity = '1';
  toast.style.transform = 'translateX(-50%) translateY(0)';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(-50%) translateY(80px)';
  }, 3500);
}

/* ===== PRELOADER: mascot spreads its wings, sparkles burst, logo pops ===== */
function runPreloader(done) {
  const pre = document.getElementById('preloader'), stage = document.getElementById('preStage');
  const timers = [];
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    timers.forEach(clearTimeout);
    sessionStorage.setItem('kanan-loaded', '1');
    pre.classList.add('hide');
    setTimeout(() => { pre.style.display = 'none'; }, 450);
    done();
  };
  if (sessionStorage.getItem('kanan-loaded')) { finished = true; pre.style.display = 'none'; done(); return; }

  document.getElementById('preStars').innerHTML = Array.from({ length: 22 }, (_, i) => {
    const a = i / 22 * Math.PI * 2 + (i % 3) * .2, r = 105 + (i * 53) % 105, color = ['#E5B23C', '#2F6BD0', '#fff'][i % 3];
    return `<svg viewBox="0 0 20 20" style="--x:${Math.round(Math.cos(a) * r)}px;--y:${Math.round(Math.sin(a) * r * .72)}px;--s:${14 + (i * 7) % 20}px;--d:${(i * 37) % 260}ms"><path d="M10 0c.8 6 4 9.200 10 10-6 .8-9.200 4-10 10-.8-6-4-9.200-10-10C6 9.200 9.200 6 10 0z" fill="${color}"${color === '#fff' ? ' stroke="#C9D6E6" stroke-width="1"' : ''}/></svg>`;
  }).join('');
  document.getElementById('skip-preloader').onclick = finish;
  const at = (ms, fn) => timers.push(setTimeout(fn, ms));
  if (reduceMotion.matches) {
    document.getElementById('preMascot').style.display = 'none';
    stage.classList.add('pop');
    at(900, finish);
    return;
  }
  at(1500, () => stage.classList.add('burst'));
  at(2300, () => { stage.classList.add('pop'); flyLogo(stage.querySelector('.klogo')); });
  at(2300 + FLIGHT_MS + 250, finish);
}

/* ===== SCROLL EFFECTS ===== */
function handleScroll() {
  document.getElementById('header').classList.toggle('scrolled', window.scrollY > 10);
  document.getElementById('back-top').classList.toggle('show', window.scrollY > 400);
}

/* ===== INITIALIZE ===== */
function init() {
  const live = LIVE_COURSES.length;
  document.getElementById('heroBadge').innerHTML = `<span class="tag live">${live} courses live</span><span class="tag">${COURSES.length - live} upcoming</span>`;
  renderMegaMenu();
  renderToolBar();
  renderCategoryGrid();
  renderZigzag();
  renderDeck(COURSES);
  setupTalkForm();
  setupPlayer();
  setupLogoFlight();
  showRoute();
  runPreloader(startPlayer);

  const $ = id => document.getElementById(id);
  $('exploreBtn').addEventListener('click', toggleMegaMenu);
  $('mobileToggle').addEventListener('click', () => setMobileMenu(!$('navLinks').classList.contains('open')));
  $('signinBtn').addEventListener('click', () => openModal('signinModal'));
  $('back-top').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  setupSearch();

  document.addEventListener('click', e => {
    if (!e.target.closest('#megaMenu, #exploreBtn')) closeMegaMenu();
    if (e.target.classList.contains('modal-overlay')) closeModal(e.target.id);
    if (e.target.closest('#megaMenu a')) { closeMegaMenu(); closeMobileMenu(); }
  });
  document.addEventListener('keydown', e => {
    const modal = document.querySelector('.modal-overlay.open');
    if (e.key === 'Escape') {
      if (modal) closeModal(modal.id);
      else if ($('megaMenu').classList.contains('open')) { closeMegaMenu(); $('exploreBtn').focus(); }
      else closeMobileMenu();
    }
    if (e.key === 'Tab' && modal) {
      const f = [...modal.querySelectorAll('button, input, select, textarea, a[href]')].filter(el => el.tabIndex >= 0 && !el.disabled && el.offsetParent);
      const edge = e.shiftKey ? f[0] : f[f.length - 1];
      if (document.activeElement === edge) { e.preventDefault(); (e.shiftKey ? f[f.length - 1] : f[0]).focus(); }
    }
  });
  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('hashchange', showRoute);
}

document.addEventListener('DOMContentLoaded', init);
