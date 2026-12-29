/* ===== COURSE DROPDOWN: live now | upcoming ===== */
function renderMegaMenu() {
  const live = COURSES.filter(c => c.status === 'live'), soon = COURSES.filter(c => c.status === 'upcoming');
  const row = (c, note) => `<a href="#course/${c.slug}" class="mega-course">${markImg(c.id)}<span>${c.title}${note ? `<small>${COURSE_PROMOS[c.id][0]}</small>` : ''}</span></a>`;
  document.getElementById('megaGrid').innerHTML = `
    <section class="mega-sec mega-live">
      <header><h3><span class="hl on">Live</span></h3><p>${live.length} courses to start now</p></header>
      ${live.map(c => row(c, true)).join('')}
    </section>
    <section class="mega-sec">
      <header><h3><span class="hl on">Upcoming</span></h3><p>${soon.length} courses in preparation</p></header>
      <div class="mega-cols">${CATEGORIES.map(cat => `<div>
        <a href="#category/${cat.slug}" class="mega-cat-title">${cat.name}</a>
        ${soon.filter(c => c.category === cat.slug).map(c => row(c)).join('')}
      </div>`).join('')}</div>
    </section>`;
}

/* ===== CATEGORY BUTTONS ===== */
function renderCategoryGrid() {
  document.getElementById('catGrid').innerHTML = CATEGORIES.map(cat => {
    const list = getCoursesForCategory(cat.slug), live = list.filter(c => c.status === 'live').length;
    return `<button class="cat-btn" id="catBtn-${cat.slug}" aria-expanded="false" aria-controls="catDetailsPanel" onclick="toggleCategoryDetails('${cat.slug}')">
      ${getCategoryIcon(cat.slug, 36)}
      <span>${cat.name}<small>${list.length} courses${live ? `, ${live} live` : ''}</small></span>
      <svg class="chev" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.500 3.500L5 7l3.500-3.500"/></svg>
    </button>`;
  }).join('');
}

/* ===== CATEGORY DETAILS PANEL (inline, on homepage) ===== */
let openCategorySlug = null;

function toggleCategoryDetails(slug) {
  const panel = document.getElementById('catDetailsPanel');
  openCategorySlug = openCategorySlug === slug ? null : slug;
  document.querySelectorAll('.cat-btn').forEach(b => b.setAttribute('aria-expanded', b.id === `catBtn-${openCategorySlug}`));
  panel.classList.toggle('open', !!openCategorySlug);
  if (!openCategorySlug) { panel.innerHTML = ''; return; }

  const cat = getCategoryBySlug(slug);
  panel.innerHTML = `
    <div class="cat-details-header">
      <div class="cat-details-icon">${getCategoryIcon(slug, 40)}</div>
      <div>
        <h3>${cat.name}</h3>
        <p>${cat.description}</p>
      </div>
      <button class="cat-details-close" aria-label="Close ${cat.name}" onclick="toggleCategoryDetails('${slug}')">×</button>
    </div>
    <div class="grid-view active">${getCoursesForCategory(slug).map(renderCourseCard).join('')}</div>
    <div style="text-align:center;margin:24px 0 8px"><a href="#category/${slug}" class="btn btn-primary">Open the category page</a></div>`;
  highlightTitles();
  panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

