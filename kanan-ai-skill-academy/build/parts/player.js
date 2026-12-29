/* ===== HERO COURSE PLAYER: plays each tool's scene, types its promo line, then moves to the next course ===== */
const MAX_SCENE_MS = 40000;
const player = { i: 0, clock: 0, last: 0, steps: [], length: 0, paused: false, onScreen: false, started: false, timer: 0, pct: -1 };
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// Writing unchanged text still costs a layout, so skip it.
const setText = (el, txt) => { if (el.textContent !== txt) el.textContent = txt; };

function buildSceneSteps(stage, courseId) {
  const steps = [];
  let end = 0;
  const cursor = stage.querySelector('.stage-cursor');
  const find = sel => [...stage.querySelectorAll(sel)];
  const add = (at, dur, run) => { steps.push({ at, dur, run, done: false }); end = Math.max(end, at + dur); };
  const t = {
    on: (sel, at, gap = 0, cls = 'in') => find(sel).forEach((el, n) => add(at + n * gap, 0, () => el.classList.add(cls))),
    off: (sel, at, cls = 'in') => find(sel).forEach(el => add(at, 0, () => el.classList.remove(cls))),
    set: (sel, prop, val, at) => find(sel).forEach(el => add(at, 0, () => el.style.setProperty(prop, val))),
    text: (sel, txt, at) => add(at, 0, () => { find(sel)[0].textContent = txt; }),
    type: (sel, txt, at, cps = 28) => {
      const el = find(sel)[0];
      add(at, txt.length / cps * 1000, p => { setText(el, txt.slice(0, Math.round(p * txt.length))); el.classList.toggle('typing', p < 1); });
    },
    count: (sel, a, b, at, dur, suffix = '', prefix = '') => {
      const el = find(sel)[0];
      add(at, dur, p => setText(el, prefix + Math.round(a + (b - a) * p).toLocaleString('en-IN') + suffix));
    },
    click: (sel, at) => {
      const el = find(sel)[0];
      add(Math.max(0, at - 650), 0, () => {
        const s = stage.getBoundingClientRect(), r = el.getBoundingClientRect(), k = s.width / 520;
        cursor.style.left = ((r.left - s.left + Math.min(r.width * .6, 150)) / k) + 'px';
        cursor.style.top = ((r.top - s.top + r.height * .6) / k) + 'px';
        cursor.classList.add('in');
      });
      add(at, 0, () => { cursor.classList.remove('tap'); void cursor.offsetWidth; cursor.classList.add('tap'); el.classList.add('hit'); });
      add(at + 180, 0, () => el.classList.remove('hit'));
      add(at + 550, 0, () => cursor.classList.remove('in'));
    }
  };
  SCENES[courseId].t(t);
  return { steps, length: Math.min(end + 2200, MAX_SCENE_MS) };
}

function runPlayerSteps(now) {
  for (const s of player.steps) {
    if (s.done || now < s.at) continue;
    const p = s.dur ? Math.min(1, (now - s.at) / s.dur) : 1;
    s.run(p);
    s.done = p === 1;
  }
}

function playCourse(i) {
  const c = COURSES[i], promo = COURSE_PROMOS[c.id];
  const typed = document.getElementById('heroTyped');
  const stage = document.getElementById('playerStage');
  player.i = i; player.clock = 0;

  document.getElementById('playerLogo').src = TOOL_ICONS[c.id];
  document.getElementById('playerTitle').innerHTML = `${c.title}<small>${promo[0]}</small>`;
  const tag = document.getElementById('playerTag');
  tag.className = `tag ${c.status}`; tag.textContent = STATUS_LABEL[c.status];
  document.getElementById('playerLink').href = `#course/${c.slug}`;

  stage.style.setProperty('--c', c.brandColor);
  stage.innerHTML = SCENES[c.id].h + '<div class="stage-cursor"><svg viewBox="0 0 18 18" width="18" height="18"><path d="M2 1l13 8-6 1.300L6 16z" fill="#142D50" stroke="#fff" stroke-width="1.300" stroke-linejoin="round"/></svg></div>';
  const scene = buildSceneSteps(stage, c.id);

  const old = typed.textContent;
  const erase = old ? 350 : 0;
  scene.steps.push(
    { at: 0, dur: erase, done: false, run: p => setText(typed, old.slice(0, Math.round(old.length * (1 - p)))) },
    { at: erase + 1, dur: promo[1].length * 26, done: false, run: p => setText(typed, promo[1].slice(0, Math.round(p * promo[1].length))) }
  );
  player.steps = scene.steps; player.length = scene.length;

  const rail = document.getElementById('playerRail');
  rail.querySelectorAll('button').forEach((b, n) => { b.setAttribute('aria-pressed', n === i); b.style.setProperty('--p', 0); });
  const b = rail.children[i];
  rail.scrollTo({ left: b.offsetLeft - (rail.clientWidth - b.offsetWidth) / 2, behavior: reduceMotion.matches ? 'auto' : 'smooth' });

  if (reduceMotion.matches) { runPlayerSteps(MAX_SCENE_MS); player.clock = player.length; }
}

function playerTick() {
  const now = performance.now(), dt = Math.min(250, now - player.last);
  player.last = now;
  player.clock += dt;
  runPlayerSteps(player.clock);
  document.getElementById('heroCaret').classList.toggle('off', player.clock % 1000 > 500);
  const pct = Math.min(100, Math.floor(player.clock / player.length * 25) * 4);
  if (pct !== player.pct) {
    player.pct = pct;
    document.getElementById('playerRail').children[player.i].style.setProperty('--p', pct);
  }
  if (player.clock >= player.length) playCourse((player.i + 1) % COURSES.length);
}

// The timer exists only while the player is visible and playing.
function syncPlayer() {
  const run = player.started && !player.paused && player.onScreen && !document.hidden;
  if (run === !!player.timer) return;
  if (run) { player.last = performance.now(); player.timer = setInterval(playerTick, 40); }
  else { clearInterval(player.timer); player.timer = 0; }
}

function setPlayerPaused(paused) {
  player.paused = paused;
  syncPlayer();
  const btn = document.getElementById('playerToggle');
  btn.setAttribute('aria-label', paused ? 'Play course animations' : 'Pause course animations');
  btn.innerHTML = paused
    ? '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 2l10 6-10 6z"/></svg>'
    : '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M3 2h3.500v12H3zM9.500 2H13v12H9.500z"/></svg>';
}

function setupPlayer() {
  const box = document.getElementById('coursePlayer'), view = box.querySelector('.player-stage'), stage = document.getElementById('playerStage');
  document.getElementById('playerRail').innerHTML = COURSES.map((c, i) => `
    <button type="button" aria-pressed="false" aria-label="Play the ${c.title} animation" title="${c.title}" data-i="${i}">
      <span class="ring">${markImg(c.id)}</span>${COURSE_PROMOS[c.id][0]}
    </button>`).join('');
  document.getElementById('playerRail').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) { playCourse(+b.dataset.i); if (!reduceMotion.matches) setPlayerPaused(false); }
  });
  document.getElementById('playerToggle').addEventListener('click', () => setPlayerPaused(!player.paused));
  new ResizeObserver(() => { stage.style.transform = `scale(${view.clientWidth / 520})`; }).observe(view);
  new IntersectionObserver(es => { player.onScreen = es[es.length - 1].isIntersecting; syncPlayer(); }, { threshold: .2 }).observe(box);
  document.addEventListener('visibilitychange', syncPlayer);
  setPlayerPaused(reduceMotion.matches);
}

function startPlayer() {
  if (player.started) return;
  player.started = true;
  playCourse(0);
  syncPlayer();
}

