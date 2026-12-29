/* ===== COURSE DECK (cards are built once, then moved, so page turns animate) ===== */
function createDeck(root, courses) {
  const viewport = root.querySelector('.deck-viewport'), dots = root.querySelector('.deck-pagination'), progress = root.querySelector('.deck-progress');
  const prev = root.querySelector('[data-deck-prev]'), next = root.querySelector('[data-deck-next]');
  let index = 0, touchX = 0;
  viewport.innerHTML = courses.map((c, i) => `<div class="deck-card-wrapper" data-i="${i}">${renderCourseCard(c)}</div>`).join('');
  dots.innerHTML = courses.map((c, i) => `<button class="deck-dot" aria-label="Show ${c.title}" data-i="${i}"></button>`).join('');
  const cards = [...viewport.children];
  const go = i => {
    index = Math.max(0, Math.min(i, courses.length - 1));
    cards.forEach((el, n) => {
      const d = n - index, a = Math.min(Math.abs(d), 3), s = Math.sign(d);
      el.style.transform = `translateX(${s * [0, 82, 150, 190][a]}%) scale(${[1, .86, .76, .7][a]}) rotateY(${-s * [0, 24, 32, 34][a]}deg)`;
      el.style.opacity = [1, .6, .28, 0][a];
      el.style.visibility = a === 3 ? 'hidden' : 'visible';
      el.style.zIndex = 4 - a;
      el.classList.toggle('active', !d);
      el.firstElementChild.inert = !!d;
    });
    [...dots.children].forEach((el, n) => el.classList.toggle('active', n === index));
    progress.textContent = `${index + 1} of ${courses.length} courses`;
    prev.disabled = !index;
    next.disabled = index === courses.length - 1;
  };
  prev.onclick = () => go(index - 1);
  next.onclick = () => go(index + 1);
  dots.onclick = e => { if (e.target.dataset.i) go(+e.target.dataset.i); };
  viewport.onclick = e => { const w = e.target.closest('.deck-card-wrapper'); if (w && +w.dataset.i !== index) go(+w.dataset.i); };
  root.onkeydown = e => {
    if (e.target.matches('input, select, textarea')) return;
    if (e.key === 'ArrowLeft') go(index - 1);
    if (e.key === 'ArrowRight') go(index + 1);
  };
  viewport.addEventListener('touchstart', e => { touchX = e.changedTouches[0].clientX; }, { passive: true });
  viewport.addEventListener('touchend', e => {
    const d = touchX - e.changedTouches[0].clientX;
    if (Math.abs(d) > 50) go(index + Math.sign(d));
  }, { passive: true });
  go(0);
}
function setDeckView(root, view) {
  root.querySelectorAll('.view-btn').forEach(b => { const on = b.dataset.view === view; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); });
  root.querySelector('.grid-view').classList.toggle('active', view === 'grid');
  root.querySelector('.deck-stage').hidden = view === 'grid';
  root.querySelector('.deck-nav-btns').hidden = view === 'grid';
}
const deckControls = view => `<div class="deck-controls">
    <div class="deck-view-toggle" role="group" aria-label="Course view">
      ${['deck', 'grid'].map(v => `<button class="view-btn${v === view ? ' active' : ''}" data-view="${v}" aria-pressed="${v === view}" onclick="setDeckView(this.closest('[data-deck]'), '${v}')">${v === 'deck' ? 'Deck' : 'Grid'} View</button>`).join('')}
    </div>
    <div class="deck-nav-btns"${view === 'grid' ? ' hidden' : ''}>
      <button class="deck-nav-btn" data-deck-prev aria-label="Previous course">←</button>
      <button class="deck-nav-btn" data-deck-next aria-label="Next course">→</button>
    </div>
  </div>
  <div class="deck-stage"${view === 'grid' ? ' hidden' : ''}><div class="deck-viewport"></div><div class="deck-pagination"></div><div class="deck-progress"></div></div>`;
function renderDeck(courses) {
  const root = document.getElementById('homeDeck');
  root.innerHTML = deckControls('deck') + `<div class="grid-view">${courses.map(renderCourseCard).join('')}</div>`;
  createDeck(root, courses);
}

