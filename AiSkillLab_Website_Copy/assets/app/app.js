/* ===================================================================
   THE FALCON: questions, level paths, lessons and learner profiles.
   Uses COURSES, CATEGORIES, TOOL_ICONS, COURSE_PROMOS and the router from index.html, and LESSONS from lessons.js.
   Routes: #start  #start/<course>  #start/again  #learn/<course>  #lesson/<course>/<level>  #join  #login  #profile
   =================================================================== */
const Academy = (() => {
const FREE = 5, ALL = 10;                     // levels open to everyone, levels in total
const KEY = 'kanan-learner';
const ROUTES = ['start', 'learn', 'lesson', 'join', 'login', 'profile'];
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const shuffle = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const oneOf = list => list[Math.floor(Math.random() * list.length)];
const course = id => COURSES.find(c => c.id === id);
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const go = hash => { location.hash = hash; };
const swap = hash => location.replace('#' + hash);

/* ===== WHAT WE REMEMBER ===== */
const EMPTY = { answers: {}, met: [], done: {}, days: {}, xp: 0, token: null, who: null };
let me = { ...EMPTY };
try { me = { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY)) }; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch {} paintAccount(); };
const doneIn = id => me.done[id] || [];
const nextLevel = id => { for (let n = 1; n <= ALL; n++) if (!doneIn(id).includes(n)) return n; return ALL + 1; };
const isOpen = (id, n) => doneIn(id).includes(n) || (n <= nextLevel(id) && (n <= FREE || !!me.token));
const day = back => localDate(new Date(Date.now() - back * 864e5));
function streak() {
  let n = 0, back = me.days[day(0)] ? 0 : 1;
  while (me.days[day(back)]) { n++; back++; }
  return n;
}
const dailyGoal = () => parseInt(me.answers.daily, 10) || 1;
const levelsToday = () => (me.today && me.today.day === day(0)) ? me.today.n : 0;

const PRACTICE = [
  ['Mixed practice: first steps', 'Questions from levels 1 and 2, shuffled.'],
  ['Mixed practice: building up', 'Questions from levels 2 and 3, shuffled.'],
  ['Mixed practice: getting confident', 'Questions from levels 3 and 4, shuffled.'],
  ['Mixed practice: almost there', 'Questions from levels 4 and 5, shuffled.'],
  ['Final challenge', 'Ten questions from the whole starter path.']
];
const levelInfo = (c, n) => n <= FREE ? { title: c.curriculum[n - 1].title, desc: c.curriculum[n - 1].desc } : { title: PRACTICE[n - 6][0], desc: PRACTICE[n - 6][1] };

/* ===== THE FALCON: eight poses from closed wings (0) to a full cheer (7) ===== */
const MOVES = {
  hello: [2, 3, 4, 5, 6, 7, 6, 7, 6, 7, 5, 4, 3, 2, 1, 0],
  cheer: [3, 5, 7, 6, 7, 6, 7, 6, 7, 7, 5, 4, 2, 1, 0],
  proud: [2, 4, 6, 7],
  nod: [1, 2, 2, 1, 0],
  shrug: [1, 2, 2, 2, 2, 2, 2, 2, 2, 1, 0]
};
const bird = (h, cls = '') => `<div class="bird ${cls}" style="--h:${h}px" aria-hidden="true"><i></i></div>`;
function act(el, move) {
  if (!el) return;
  clearInterval(el.timer);
  const i = $('i', el), pose = n => { i.style.backgroundPositionY = `${n / 7 * 100}%`; };
  el.classList.remove('is-cheer', 'is-shrug', 'is-nod');
  if (calm()) { pose(move === 'cheer' || move === 'proud' ? 7 : 0); return; }
  void el.offsetWidth;
  el.classList.add(`is-${move === 'proud' || move === 'hello' ? 'cheer' : move}`);
  const steps = MOVES[move];
  let n = 0;
  pose(steps[0]);
  el.timer = setInterval(() => { if (++n >= steps.length || !el.isConnected) { clearInterval(el.timer); return; } pose(steps[n]); }, 85);
}

const EAR = '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8v4h3l4 3.500v-11L6 8zM13.500 7.500a3.500 3.500 0 010 5M15.800 5a7 7 0 010 10"/></svg>';
const bubble = (cls = '') => `<div class="say ${cls}"><p class="sr-only" aria-live="polite"></p><p class="say-text" aria-hidden="true"></p>${'speechSynthesis' in window ? `<button type="button" class="say-ear" aria-label="Hear the falcon say this">${EAR}</button>` : ''}</div>`;
// The whole line is laid out from the start and only becomes visible bit by bit, so nothing jumps.
function say(el, text, birdEl, move) {
  if (!el) return;
  clearInterval(el.timer);
  el.line = text;
  $('.sr-only', el).textContent = text;
  const out = $('.say-text', el);
  if (birdEl && move) act(birdEl, move);
  if (calm()) { out.textContent = text; return; }
  out.innerHTML = '<span></span><span class="later"></span>';
  const [now, later] = out.children;
  let n = 0;
  later.textContent = text;
  el.timer = setInterval(() => {
    n = Math.min(text.length, n + 2);
    now.textContent = text.slice(0, n);
    later.textContent = text.slice(n);
    if (n === text.length || !el.isConnected) clearInterval(el.timer);
  }, 28);
}
function hear(text) {
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text), voices = speechSynthesis.getVoices();
  u.voice = voices.find(v => v.lang === 'en-IN') || voices.find(v => v.lang === 'en-GB') || null;
  u.lang = u.voice ? u.voice.lang : 'en-IN';
  u.pitch = 1.25;
  speechSynthesis.speak(u);
}
document.addEventListener('click', e => {
  const ear = e.target.closest('.say-ear');
  if (ear) { e.preventDefault(); hear(ear.closest('.say').line || ''); }
});

/* ===== PAGE SHELL ===== */
const CROSS = '<svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16"/></svg>';
const BACK = '<svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.500 4L6.500 10l6 6"/></svg>';
const TICK = '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.500l5 5L19.500 7"/></svg>';
const LOCK = '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M7 10V8a5 5 0 0110 0v2h1a1.500 1.500 0 011.500 1.500v7A1.500 1.500 0 0118 20H6a1.500 1.500 0 01-1.500-1.500v-7A1.500 1.500 0 016 10zm2.500 0h5V8a2.500 2.500 0 00-5 0z"/></svg>';
const page = () => document.getElementById('page-app');
const logo = (id, size) => `<img class="mark" style="--m:${size}px" src="${TOOL_ICONS[id]}" alt="">`;
let keys = null;                              // keyboard handler of the screen that is open

function flow({ pct, left, body, foot, cls = '' }) {
  page().innerHTML = `<div class="flow ${cls}">
    <header class="flow-top">${left}<div class="flow-bar" role="progressbar" aria-label="Progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct)}"><i style="width:${pct}%"></i></div></header>
    <div class="flow-body">${body}</div>
    <footer class="flow-foot"><div class="flow-foot-in">${foot}</div></footer>
  </div>`;
}
const setBar = pct => { const b = $('.flow-bar'); b.setAttribute('aria-valuenow', Math.round(pct)); b.firstElementChild.style.width = pct + '%'; };

/* ===== THE QUESTIONS WE ASK FIRST =====
   Each option: [stored value, text, the falcon's reply, course logos shown beside it] */
const QUESTIONS = {
  goal: { say: 'Hi! I am the Kanan falcon, and I will be learning with you. First things first: what brings you here?', options: [
    ['studies', 'Do better in my studies', 'Lovely. Let us make your notes work as hard as you do.', ['notebooklm', 'chatgpt-fundamentals', 'google-workspace']],
    ['job', 'Find a job or an internship', 'I like that. We will help people see what you can really do.', ['linkedin', 'ai-job-search', 'gmail']],
    ['work', 'Get quicker at work', 'Yes! You deserve to go home on time.', ['google-sheets', 'workflow-automation', 'gmail']],
    ['business', 'Grow my business', 'Wonderful. Let us bring customers to your door, and back again.', ['whatsapp-business', 'google-business-profile', 'crm-fundamentals']],
    ['create', 'Make things people notice', 'A creative one! We are going to have fun.', ['canva', 'ai-visual-generation', 'presentation-making']],
    ['curious', 'I am simply curious about AI', 'Curiosity is the best reason there is. Come on in.', ['claude-fundamentals', 'google-gemini', 'prompt-engineering']]
  ] },
  role: { say: 'And what does a normal day look like for you?', options: [
    ['student', 'I study', 'Then I will keep the levels short enough to fit between classes.', ['google-workspace', 'notebooklm', 'presentation-making']],
    ['professional', 'I go to work', 'Busy days, I know. A few good minutes are enough.', ['google-sheets', 'gmail', 'zoom-google-meet']],
    ['owner', 'I run my own business', 'So you do ten jobs at once. Let us take one off your hands.', ['whatsapp-business', 'canva', 'google-business-profile']],
    ['teacher', 'I teach or train people', 'Thank you for doing that. I have some favourites for you.', ['google-forms', 'lms-fundamentals', 'zoom-google-meet']],
    ['between', 'I am between things right now', 'That can be a good time to learn something. I am with you.', ['linkedin', 'ai-job-search', 'no-code-productivity']]
  ] },
  area: { say: 'What would you enjoy getting better at? Pick as many as you like.' },
  course: {},
  ask: {},
  daily: { say: 'Small steps win. How many levels a day feels right?', options: [
    ['1', '1 level a day', 'Gentle and steady. In five days you will have finished all your free levels.'],
    ['2', '2 levels a day', 'A nice rhythm. Three days and the free levels are yours.'],
    ['3', '3 levels a day', 'You mean it! Two days and you are through the free levels.'],
    ['5', '5 levels a day', 'All in one go? I will warm up my wings.']
  ] },
  moment: { say: 'Last one. When do you usually have a quiet moment? If you ever ask us for a call, I will suggest that time.', options: [
    ['morning', 'In the morning', 'Before the world gets loud. Good choice.'],
    ['afternoon', 'In the afternoon', 'Perfect with a cup of chai.'],
    ['evening', 'In the evening', 'A calm way to end the day.'],
    ['varies', 'It changes', 'No problem. I am here whenever you are.']
  ] },
  plan: {}
};
const AREA_REPLIES = {
  'digital-productivity': 'Everyday tools, done well. You will feel this one straight away.',
  'professional-workplace-skills': 'The skills people hire for. Good thinking.',
  'ai-academic-productivity': 'AI as your study partner. I love this one.',
  'creative-applied-skills': 'Making things! My feathers are tingling.'
};
let quiz = null;

function suggested(a) {
  const pick = (key, value) => QUESTIONS[key].options.find(o => o[0] === value)?.[3] || [];
  const score = c => (a.area || []).includes(c.category) * 3 + pick('goal', a.goal).includes(c.id) * 4 + pick('role', a.role).includes(c.id) * 2 + (c.status === 'live') * .5;
  return [...COURSES].sort((x, y) => score(y) - score(x)).slice(0, 4).map(c => c.id);
}

function openStart(slug) {
  const known = !!me.answers.goal && slug !== 'again', c = course(slug);
  if (known && !c) { swap('learn'); return; }
  quiz = { a: known ? { ...me.answers } : {}, steps: known ? ['ask'] : Object.keys(QUESTIONS), i: 0, preset: c?.id };
  if (c) quiz.a.course = c.id;
  drawQuestion();
}

function drawQuestion() {
  const key = quiz.steps[quiz.i], a = quiz.a, c = course(a.course);
  let text = QUESTIONS[key].say, body = '', move = 'nod', label = 'Continue', ready = false;
  const rows = (options, chosen) => `<div class="choices" role="group" aria-label="Answers">${options.map(([v, t, , logos], n) => `
    <button type="button" class="choice" data-v="${v}" aria-pressed="${v === chosen}"><kbd>${n + 1}</kbd><span>${t}</span>${logos ? `<span class="choice-logos">${logos.map(id => logo(id, 30)).join('')}</span>` : ''}</button>`).join('')}</div>`;

  if (key === 'area') {
    body = `<div class="choices choices-2" role="group" aria-label="Answers">${CATEGORIES.map((cat, n) => `
      <button type="button" class="choice choice-tall" data-v="${cat.id}" aria-pressed="${(a.area || []).includes(cat.id)}"><kbd>${n + 1}</kbd><span>${cat.name}</span>
      <span class="choice-logos">${getCoursesForCategory(cat.id).map(x => logo(x.id, 30)).join('')}</span></button>`).join('')}</div>`;
    ready = !!a.area?.length;
  } else if (key === 'course') {
    const best = suggested(a), first = c && !best.includes(c.id) ? [c.id, ...best.slice(0, 3)] : best;
    const tile = id => `<button type="button" class="tile" data-v="${id}" aria-pressed="${id === a.course}" style="--c:${course(id).brandColor}">${logo(id, 64)}<b>${course(id).title}</b><small>${COURSE_PROMOS[id][0]}</small></button>`;
    text = c ? `You picked ${c.title}. Shall we start there, or does another logo call you?` : 'I had a look around and picked four for you. Tap any logo and I will tell you about it.';
    body = `<h2 class="tiles-h">Picked for you</h2><div class="tiles" role="group" aria-label="Picked for you">${first.map(tile).join('')}</div>
      <h2 class="tiles-h">All the others</h2><div class="tiles" role="group" aria-label="All the others">${COURSES.filter(x => !first.includes(x.id)).map(x => tile(x.id)).join('')}</div>`;
    ready = !!c;
  } else if (key === 'ask') {
    text = LESSONS[c.id].ask[0];
    body = `<div class="about-course">${logo(c.id, 44)}<b>${c.title}</b></div>` + rows(LESSONS[c.id].ask[1].map(([t]) => [esc(t), t]), a.start && esc(a.start));
  } else if (key === 'plan') {
    move = 'cheer';
    label = 'Start level 1';
    ready = true;
    text = `Here is our plan. We start with ${c.title}, ${a.daily === '1' ? 'one level' : a.daily + ' levels'} a day. The first five are free, and you do not need an account for them.`;
    body = `<div class="plan" style="--c:${c.brandColor}"><div class="plan-head">${logo(c.id, 56)}<div><b>${c.title}</b><small>Your first five levels</small></div></div>
      <ol>${c.curriculum.map(x => `<li><b>${x.title}</b><span>${x.desc}</span></li>`).join('')}</ol></div>`;
  } else {
    body = rows(QUESTIONS[key].options, a[key]);
    ready = !!a[key];
    if (key === 'goal') move = 'hello';
  }
  if (key === 'ask') ready = LESSONS[c.id].ask[1].some(([t]) => t === a.start);

  flow({
    pct: (quiz.i + 1) / (quiz.steps.length + 1) * 100, cls: key === 'course' ? 'flow-wide' : '',
    left: quiz.i ? `<button type="button" class="flow-x" data-back aria-label="Previous question">${BACK}</button>` : `<a class="flow-x" href="#${me.answers.goal ? 'learn' : 'home'}" aria-label="Leave">${CROSS}</a>`,
    body: `<div class="talker">${bird(150)}${bubble()}</div>${body}`,
    foot: `<span></span><button type="button" class="btn btn-go" data-next ${ready ? '' : 'disabled'}>${label}</button>`
  });
  window.scrollTo(0, 0);
  const birdEl = $('.talker .bird'), box = $('.talker .say'), next = $('[data-next]');
  say(box, text, birdEl, move);

  const choose = btn => {
    const v = btn.dataset.v;
    if (key === 'area') {
      const on = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', on);
      a.area = $$('.choice[aria-pressed="true"]').map(x => x.dataset.v);
      if (on) say(box, a.area.length === 4 ? 'Everything? I admire that. Let us start somewhere good.' : AREA_REPLIES[v], birdEl, a.area.length === 4 ? 'cheer' : 'nod');
      next.disabled = !a.area.length;
      return;
    }
    $$('.choice, .tile').forEach(x => x.setAttribute('aria-pressed', x === btn));
    if (key === 'course') { if (a.course !== v) delete a.start; a.course = v; say(box, LESSONS[v].hi, birdEl, 'hello'); }
    else if (key === 'ask') { const row = LESSONS[c.id].ask[1].find(([t]) => esc(t) === v || t === v); a.start = row[0]; say(box, row[1], birdEl, 'nod'); }
    else { a[key] = v; say(box, QUESTIONS[key].options.find(x => x[0] === v)[2], birdEl, key === 'goal' ? 'cheer' : 'nod'); }
    next.disabled = false;
  };
  $('.flow-body').onclick = e => { const btn = e.target.closest('.choice, .tile'); if (btn) choose(btn); };
  $('[data-back]')?.addEventListener('click', () => { quiz.i--; drawQuestion(); });
  next.onclick = () => {
    if (quiz.i < quiz.steps.length - 1) { quiz.i++; drawQuestion(); return; }
    me.answers = { ...me.answers, ...a };
    if (!me.met.includes(c.id)) me.met.push(c.id);
    save();
    sync();
    if (key === 'plan') go(`lesson/${c.id}/${Math.min(nextLevel(c.id), FREE)}`); else swap(`learn/${c.id}`);
  };
  keys = e => {
    const n = +e.key, list = $$('.choice');
    if (n && list[n - 1]) choose(list[n - 1]);
    else if (e.key === 'Enter' && !next.disabled && !e.target.closest('button, a')) next.click();
  };
}

/* ===== THE PATH ===== */
const ICONS = {
  learn: '<path d="M4 11l8-7 8 7v8.500H4z"/>', courses: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
  profile: '<path d="M12 11.500a4 4 0 100-8 4 4 0 000 8zM4.500 20.500c0-4 3.300-6.500 7.500-6.500s7.500 2.500 7.500 6.500"/>', talk: '<path d="M4 5h16v11h-8l-4 4v-4H4z"/>', site: '<path d="M14 5h5v5M19 5l-8 8M17 14v5H5V7h5"/>'
};
const icon = name => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${ICONS[name]}</svg>`;
const sidebar = on => `<nav class="side" aria-label="Academy">
  <a href="#home" class="side-logo" aria-label="Kanan AI Skill Academy, home"><img src="${$('#header .klogo img').src}" width="184" height="27" alt=""></a>
  ${[['learn', 'Learn', '#learn'], ['courses', 'All courses', '#courses'], ['profile', me.who ? 'My profile' : 'Profile', '#profile']].map(([id, t, href]) => `<a href="${href}"${id === on ? ' aria-current="page"' : ''}>${icon(id)}<span>${t}</span></a>`).join('')}
  <button type="button" onclick="openTalkModal()">${icon('talk')}<span>Talk to Expert</span></button>
  <a href="#home">${icon('site')}<span>Website</span></a>
</nav>`;

function openLearn(slug) {
  if (!me.answers.goal) { swap(course(slug) ? `start/${slug}` : 'start'); return; }
  const c = course(slug) || course(me.answers.course) || COURSES[0];
  if (!me.met.includes(c.id) && !doneIn(c.id).length) { swap(`start/${c.id}`); return; }
  if (!slug) { swap(`learn/${c.id}`); return; }
  if (me.answers.course !== c.id) { me.answers.course = c.id; save(); }

  const L = LESSONS[c.id], next = nextLevel(c.id), n = doneIn(c.id).length, today = levelsToday(), goal = dailyGoal(), run = streak();
  const others = [...COURSES].sort((x, y) => (doneIn(y.id).length > 0 || me.met.includes(y.id)) - (doneIn(x.id).length > 0 || me.met.includes(x.id)));
  const node = i => {
    const info = levelInfo(c, i), done = doneIn(c.id).includes(i), open = isOpen(c.id, i), now = i === next && open;
    const state = done ? 'done' : now ? 'now' : 'locked';
    const words = done ? 'finished' : now ? 'ready to play' : 'locked';
    return `<li class="step" style="--x:${[0, -52, -78, -52, 0, 0, 52, 78, 52, 0][i - 1]}px">
      <button type="button" class="node node-${state}" data-n="${i}" aria-expanded="false" aria-label="Level ${i}, ${esc(info.title)}, ${words}">
        ${now ? `<em>${n ? 'Next' : 'Start'}</em>` : ''}${done ? TICK : now ? logo(c.id, 44) : LOCK}</button>
      <div class="pop pop-${state}" hidden><b>${info.title}</b><p>${info.desc}</p>${open
        ? `<a class="btn btn-white" href="#lesson/${c.id}/${i}">${done ? 'Play again' : `Start level ${i}`}</a>`
        : i > FREE && !me.token ? '<a class="btn btn-go" href="#join">Create a free profile</a>' : '<p class="pop-note">Finish the level before this one first.</p>'}</div>
    </li>`;
  };

  page().innerHTML = `<div class="app" style="--c:${c.brandColor}">
    ${sidebar('learn')}
    <section class="path">
      <header class="unit"><div>${logo(c.id, 60)}</div><div><h1>${c.title}</h1><p>${n >= FREE ? `${n} of ${ALL} levels finished` : `${n} of ${FREE} free levels finished`}</p></div><a href="#course/${c.slug}" class="btn btn-white">Course details</a></header>
      <div class="path-bird"><button type="button" class="bird-tap" aria-label="Ask the falcon for another thought">${bird(150)}</button>${bubble('say-up')}</div>
      <ol class="steps">${[1, 2, 3, 4, 5].map(node).join('')}</ol>
      ${me.token ? '<h2 class="path-h">Mixed practice</h2>' : `<div class="gate"><b>${n >= FREE ? 'Five down. Shall we keep your place?' : 'Five more levels are waiting'}</b>
        <p>Create a free profile to open five practice levels here, and to keep your progress on any device.</p><a href="#join" class="btn btn-go">Create a free profile</a></div>`}
      <ol class="steps" start="6">${[6, 7, 8, 9, 10].map(node).join('')}</ol>
    </section>
    <aside class="rail-r">
      <div class="counts"><span title="Days in a row"><b>${run}</b> ${run === 1 ? 'day' : 'days'} in a row</span><span title="Points"><b>${me.xp}</b> points</span></div>
      <div class="box"><h2>Today</h2><div class="meter"><i style="width:${Math.min(100, today / goal * 100)}%"></i></div>
        <p>${today >= goal ? 'You reached your goal. Well done, truly.' : `${today} of ${goal} ${goal === 1 ? 'level' : 'levels'}. You can do this.`}</p></div>
      <div class="box"><h2>Switch course</h2><p>Every course has five free levels.</p><div class="logos">${others.map(x => `<a href="#learn/${x.id}" title="${x.title}" aria-label="${x.title}, ${doneIn(x.id).length} levels finished"${x.id === c.id ? ' aria-current="page"' : ''}>${logo(x.id, 44)}${doneIn(x.id).length ? `<i>${doneIn(x.id).length}</i>` : ''}</a>`).join('')}</div></div>
      ${me.token ? '' : `<div class="box"><h2>Keep your progress</h2><p>Right now it lives only on this device.</p><a href="#join" class="btn btn-go">Create a free profile</a><a href="#login" class="btn btn-white">I have a profile</a></div>`}
    </aside>
  </div>`;

  const info = next <= ALL ? levelInfo(c, next) : null;
  const lines = [
    next === 1 ? L.hi : next > ALL ? `You finished everything in ${c.title}. I am so proud. Shall we try another logo?` : next === FREE + 1 && !me.token ? L.win : `Welcome back! Next up: ${info.title}.`,
    COURSE_PROMOS[c.id][1],
    ...L.levels.slice(0, Math.max(1, Math.min(FREE, n))).map(l => l[0])
  ];
  let at = 0;
  const b = $('.path-bird .bird'), box = $('.path-bird .say');
  say(box, lines[0], b, 'hello');
  $('.bird-tap').onclick = () => { at = (at + 1) % lines.length; say(box, lines[at], b, oneOf(['nod', 'cheer'])); };
  $('.path').addEventListener('click', e => {
    const btn = e.target.closest('.node');
    if (!btn && e.target.closest('.pop')) return;
    $$('.node').forEach(x => {
      const open = x === btn && x.getAttribute('aria-expanded') !== 'true';
      x.setAttribute('aria-expanded', open);
      x.nextElementSibling.hidden = !open;
    });
    btn?.nextElementSibling.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' });
  });
  keys = null;
}

/* ===== A LEVEL ===== */
const PROMPTS = { pick: 'Choose the best answer', fill: 'Fill the gap', build: 'Tap the tiles to build it', order: 'Put the steps in order', match: 'Tap the pairs that belong together' };
const PRAISE = ['Exactly!', 'That is it!', 'Lovely.', 'You have got it.', 'Well thought out.', 'Yes!'];
const COMFORT = ['Not quite, and that is fine.', 'Close. Here is the idea.', 'A good try. Look at this.', 'That one is tricky.'];
let run = null;

function openLesson(slug, level) {
  const c = course(slug), n = +level;
  if (!c || !(n >= 1 && n <= ALL)) { swap('learn'); return; }
  if (!me.answers.goal) { swap(`start/${slug}`); return; }
  if (!isOpen(c.id, n)) { swap(n > FREE && !me.token && nextLevel(c.id) > FREE ? 'join' : `learn/${c.id}`); return; }
  const levels = LESSONS[c.id].levels;
  let list;
  if (n <= FREE) list = [{ type: 'teach', text: levels[n - 1][0] }, ...levels[n - 1].slice(1)];
  else if (n < ALL) list = shuffle([...levels[n - 6].slice(1), ...levels[n - 5].slice(1)]);
  else list = shuffle(levels.flatMap(l => l.slice(1))).slice(0, 10);
  run = { c, n, list: [...list], total: list.length, i: 0, right: 0, missed: 0 };
  drawTask();
}

function drawTask() {
  const { c, n } = run, t = run.list[run.i];
  let body, answer = null, ready = () => answer !== null, test, solution = '';

  if (t.type === 'teach') {
    body = `<div class="teach">${bird(260)}<div>${bubble('say-big')}<div class="about-course">${logo(c.id, 40)}<span><b>${levelInfo(c, n).title}</b><small>${c.title}, level ${n}</small></span></div></div></div>`;
  } else {
    let inner = '';
    if (t.type === 'pick' || t.type === 'fill') {
      if (t.type === 'fill') inner = `<p class="gap">${esc(t.ask).replace('___', '<span class="gap-slot">&nbsp;</span>')}</p>`;
      inner += `<div class="choices" role="group" aria-label="Answers">${shuffle(t.options).map((x, i) => `<button type="button" class="choice" data-v="${esc(x)}" aria-pressed="false"><kbd>${i + 1}</kbd><span>${esc(x)}</span></button>`).join('')}</div>`;
      test = () => answer === t.options[0];
      solution = t.options[0];
    } else if (t.type === 'match') {
      const col = (list, side) => `<div>${shuffle(list).map(x => `<button type="button" class="choice" data-side="${side}" data-v="${esc(x)}" aria-pressed="false"><span>${esc(x)}</span></button>`).join('')}</div>`;
      inner = `<div class="pairs">${col(t.pairs.map(p => p[0]), 0)}${col([...new Set(t.pairs.map(p => p[1]))], 1)}</div>`;
    } else {
      const tiles = shuffle([...t.answer, ...t.extra]);
      inner = `<div class="tray tray-${t.type}" aria-label="Your answer" role="group"></div><div class="bank bank-${t.type}" role="group" aria-label="Tiles">${tiles.map((x, i) => `<span class="spot"><button type="button" class="chip" data-i="${i}">${esc(x)}</button></span>`).join('')}</div>`;
      test = () => answer.join(' ') === t.answer.join(' ');
      solution = t.answer.join(t.type === 'order' ? ' → ' : ' ');
    }
    body = `<p class="task-h">${PROMPTS[t.type]}</p><div class="talker">${bird(130)}${bubble()}</div>${inner}`;
  }
  flow({
    pct: run.right / run.total * 100,
    left: `<button type="button" class="flow-x" data-quit aria-label="Leave this level">${CROSS}</button>`,
    body, foot: `<div class="verdict" role="status"></div><button type="button" class="btn btn-go" data-next ${t.type === 'teach' ? '' : 'disabled'}>${t.type === 'teach' ? 'Got it' : 'Check'}</button>`
  });
  window.scrollTo(0, 0);
  const next = $('[data-next]'), birdEl = $('.flow .bird'), box = $('.flow .say'), foot = $('.flow-foot'), root = $('.flow-body');
  say(box, t.type === 'teach' ? t.text : t.type === 'fill' ? 'Which words are missing here?' : t.ask, birdEl, t.type === 'teach' ? 'hello' : 'nod');
  $('[data-quit]').onclick = () => run.i ? askToLeave() : go(`learn/${c.id}`);

  let settled = t.type === 'teach';
  const settle = ok => {
    settled = true;
    if (ok) run.right++; else { run.missed++; run.list.push(t); }
    foot.classList.add(ok ? 'good' : 'bad');
    const why = t.why || 'You matched every pair.';
    $('.verdict').innerHTML = `<b>${ok ? oneOf(PRAISE) : oneOf(COMFORT)}</b>${ok ? '' : `<span class="solution">${esc(solution)}</span>`}<span>${esc(why)}</span>`;
    act(birdEl, ok ? 'cheer' : 'shrug');
    $$('.choice, .chip', root).forEach(x => { x.disabled = true; });
    if (t.type === 'pick' || t.type === 'fill') $$('.choice', root).forEach(x => { if (x.dataset.v === t.options[0]) x.classList.add('is-right'); else if (x.dataset.v === answer) x.classList.add('is-wrong'); });
    setBar(run.right / run.total * 100);
    next.textContent = 'Continue';
    next.disabled = false;
    next.focus({ preventScroll: true });
  };
  next.onclick = () => {
    if (!settled) { settle(test()); return; }
    if (t.type === 'teach') run.right++;
    if (++run.i < run.list.length) drawTask(); else finishLevel();
  };

  if (t.type === 'match') {
    let held = null, left = t.pairs.length;
    root.onclick = e => {
      const btn = e.target.closest('.choice');
      if (!btn || btn.disabled || btn === held) return;
      if (!held || held.dataset.side === btn.dataset.side) { held?.setAttribute('aria-pressed', false); held = btn; btn.setAttribute('aria-pressed', true); return; }
      const [l, r] = btn.dataset.side === '0' ? [btn, held] : [held, btn], pair = [l, r];
      held.setAttribute('aria-pressed', false);
      held = null;
      if (t.pairs.some(p => p[0] === l.dataset.v && p[1] === r.dataset.v)) {
        const again = t.pairs.filter(p => p[1] === r.dataset.v && p[0] !== l.dataset.v && !$$('.choice.is-right', root).some(x => x.dataset.v === p[0])).length;
        l.classList.add('is-right'); l.disabled = true;
        if (!again) { r.classList.add('is-right'); r.disabled = true; }
        if (!--left) settle(true);
      } else {
        run.missed++;
        act(birdEl, 'shrug');
        pair.forEach(x => { x.classList.remove('is-wrong'); void x.offsetWidth; x.classList.add('is-wrong'); setTimeout(() => x.classList.remove('is-wrong'), 600); });
      }
    };
  } else if (t.type === 'build' || t.type === 'order') {
    const tray = $('.tray', root), spots = $$('.spot', root);
    answer = [];
    ready = () => t.type === 'order' ? answer.length === t.answer.length : answer.length > 0;
    root.onclick = e => {
      const chip = e.target.closest('.chip');
      if (!chip || chip.disabled) return;
      if (chip.parentElement === tray) spots[chip.dataset.i].append(chip);
      else { const s = chip.parentElement; s.style.minWidth = `${chip.offsetWidth}px`; s.style.minHeight = `${chip.offsetHeight}px`; tray.append(chip); }
      answer = $$('.chip', tray).map(x => x.textContent);
      next.disabled = !ready();
      chip.focus({ preventScroll: true });
    };
  } else if (t.type !== 'teach') {
    root.onclick = e => {
      const btn = e.target.closest('.choice');
      if (!btn || btn.disabled) return;
      answer = btn.dataset.v;
      $$('.choice', root).forEach(x => x.setAttribute('aria-pressed', x === btn));
      if (t.type === 'fill') { const s = $('.gap-slot', root); s.textContent = answer; s.classList.add('full'); }
      next.disabled = false;
    };
  }
  keys = e => {
    if ($('dialog[open]')) return;
    const list = $$('.choices .choice', root);
    if (+e.key && list[e.key - 1]) list[e.key - 1].click();
    else if (e.key === 'Enter' && !next.disabled && !e.target.closest('button, a')) next.click();
  };
}

function askToLeave() {
  const d = document.createElement('dialog');
  d.className = 'ask';
  d.innerHTML = `<div class="ask-bird">${bird(130)}</div><h2>Leaving so soon?</h2><p>This level starts from the beginning next time. You are already ${Math.round(run.right / run.total * 100)}% through.</p>
    <button type="button" class="btn btn-go" autofocus>Keep going</button><button type="button" class="btn btn-white">Leave</button>`;
  page().append(d);
  const [stay, leave] = $$('.btn', d);
  stay.onclick = () => d.close();
  leave.onclick = () => { d.close(); go(`learn/${run.c.id}`); };
  d.onclose = () => d.remove();
  d.showModal();
  act($('.bird', d), 'shrug');
}

function finishLevel() {
  const { c, n, total, missed } = run, first = !doneIn(c.id).includes(n), perfect = !missed;
  const points = (first ? (n <= FREE ? 10 : 15) : 5) + (perfect ? 5 : 0);
  if (first) me.done[c.id] = [...doneIn(c.id), n].sort((x, y) => x - y);
  me.xp += points;
  me.days[day(0)] = (me.days[day(0)] || 0) + points;
  me.today = { day: day(0), n: levelsToday() + 1 };
  save();
  sync();
  const gate = n === FREE && !me.token, left = FREE - n;
  const line = n === FREE ? LESSONS[c.id].win
    : n === ALL ? `The final challenge, done. You really know the basics of ${c.title} now.`
    : n > FREE ? 'Practice is where it sticks. Your future self says thank you.'
    : `${perfect ? 'Not a single slip!' : 'You kept going, and that is what counts.'} ${left === 1 ? 'One more free level' : `${left} more free levels`} in ${c.title}. Next up: ${levelInfo(c, n + 1).title}.`;
  const asked = total - (n <= FREE ? 1 : 0), run2 = streak();
  flow({
    pct: 100, cls: 'flow-done', left: `<a class="flow-x" href="#learn/${c.id}" aria-label="Back to the path">${CROSS}</a>`,
    body: `<div class="bits" aria-hidden="true">${calm() ? '' : Array.from({ length: 18 }, (_, i) => `<i style="--a:${i * 20}deg;--d:${(i % 5) * 60}ms;--k:${['#1F62C9', '#4CC38A', '#F5B731'][i % 3]}"></i>`).join('')}</div>${bird(230)}${bubble('say-up')}<h1>Level ${n} finished</h1>
      <dl class="score"><div><dt>Points</dt><dd>+${points}</dd></div><div><dt>First-try answers</dt><dd>${Math.max(0, asked - Math.min(missed, asked))} of ${asked}</dd></div><div><dt>In a row</dt><dd>${run2} ${run2 === 1 ? 'day' : 'days'}</dd></div></dl>`,
    foot: `<a class="btn btn-white" href="#lesson/${c.id}/${n}" data-again>Play again</a><button type="button" class="btn btn-go" data-next>${gate ? 'Keep my progress' : 'Continue'}</button>`
  });
  window.scrollTo(0, 0);
  say($('.flow .say'), line, $('.flow .bird'), 'proud');
  $('[data-again]').onclick = e => { e.preventDefault(); openLesson(c.id, n); };
  const next = $('[data-next]');
  next.onclick = () => go(gate ? 'join' : `learn/${c.id}`);
  next.focus({ preventScroll: true });
  keys = null;
}

/* ===== PROFILES (stored by apps/backend/learners.mjs) ===== */
async function api(method, url, body) {
  if (location.protocol === 'file:') throw new Error('This page was opened as a file, so it cannot reach the server. Run start-academy.cmd and open http://localhost:4322.');
  let res, out;
  try {
    res = await fetch(url, { method, headers: { ...(body && { 'Content-Type': 'application/json' }), ...(me.token && { Authorization: `Bearer ${me.token}` }) }, body: body && JSON.stringify(body) });
    out = await res.json();
  } catch { throw new Error('We could not reach the Academy just now. Nothing is lost. Please try again in a moment.'); }
  if (!res.ok) throw Object.assign(new Error(out.error), { status: res.status });
  return out;
}
const progress = () => ({ done: me.done, days: me.days, xp: me.xp });
const forget = () => { me = { ...EMPTY, answers: {}, met: [], done: {}, days: {} }; };
// Never replaces progress: a reply may be older than what the learner has done in the meantime.
function absorb(p) {
  me.done = { ...me.done };
  me.days = { ...me.days };
  for (const id in p.done) me.done[id] = [...new Set([...doneIn(id), ...p.done[id]])].sort((x, y) => x - y);
  for (const d in p.days) me.days[d] = Math.max(me.days[d] || 0, p.days[d]);
  me.xp = Math.max(me.xp, p.xp);
}
// One save travels at a time. Anything that happens meanwhile goes out in one more save afterwards.
let saving = null, saveAgain = false;
function sync() {
  if (!me.token) return Promise.resolve();
  if (saving) { saveAgain = true; return saving; }
  saving = (async () => {
    do { saveAgain = false; await sendProgress(); } while (saveAgain && me.token);
    saving = null;
  })();
  return saving;
}
async function sendProgress() {
  const token = me.token;
  try {
    const out = await api('PUT', '/api/progress', { progress: progress(), answers: me.answers });
    if (me.token !== token) return;
    absorb(out.progress);
    me.answers = { ...out.answers, ...me.answers };
    save();
  } catch (err) {
    if (err.status === 401 && me.token === token) { me.token = null; me.who = null; save(); }  // progress stays on this device
  }
}
function welcome(out) {
  const { answers, progress: p, ...who } = out.learner;
  me.token = out.token;
  me.who = who;
  me.answers = { ...answers, ...me.answers };
  me.met = [...new Set([...me.met, ...Object.keys(p.done), ...(me.answers.course ? [me.answers.course] : [])])];
  absorb(p);
  save();
  return sync();
}
function paintAccount() {
  const btn = document.getElementById('signinBtn'), start = document.getElementById('heroStart');
  if (btn) btn.textContent = me.who ? me.who.name.split(' ')[0] : 'Sign In';
  if (start) { start.textContent = me.answers.goal ? 'Continue learning' : 'Get started'; start.href = me.answers.goal ? '#learn' : '#start'; }
}

let joining = null;
function talkPage(pct, text, body, foot, move = 'nod', left) {
  flow({ pct, left: left || `<a class="flow-x" href="#${me.answers.goal ? 'learn' : 'home'}" aria-label="Leave">${CROSS}</a>`, body: `<div class="talker">${bird(150)}${bubble()}</div>${body}`, foot });
  window.scrollTo(0, 0);
  say($('.talker .say'), text, $('.talker .bird'), move);
  keys = null;
}
// Sends a form without leaving the page: shows errors in place and blocks double clicks.
function onSend(form, busyText, work) {
  const btn = $(`[form="${form.id}"]`), error = $('.form-error', form), label = btn.textContent;
  form.onsubmit = async e => {
    e.preventDefault();
    error.textContent = '';
    btn.disabled = true;
    btn.textContent = busyText;
    try { await work(new FormData(form)); }
    catch (err) { error.textContent = err.message; act($('.talker .bird'), 'shrug'); }
    btn.disabled = false;
    btn.textContent = label;
  };
}

function openJoin() {
  if (me.token) { swap('profile'); return; }
  const c = course(me.answers.course), finished = c && doneIn(c.id).length >= FREE;
  joining = joining || {};
  talkPage(20, finished ? `Five levels of ${c.title}! I do not want you to lose that. Tell me who you are and I will keep it safe.` : 'Let us make this yours. Who do I have the pleasure of learning with?',
    `<form class="card-form" id="joinForm">
      <label>What should I call you?<input name="name" autocomplete="name" required maxlength="80" placeholder="Your name" value="${esc(joining.name || '')}"></label>
      <label>Your email<input name="email" type="email" autocomplete="email" required maxlength="120" placeholder="you@example.com" value="${esc(joining.email || '')}"><small>We send a code to check that it is yours.</small></label>
      <label>Your phone number<input name="phone" type="tel" inputmode="tel" autocomplete="tel" required pattern="\\+?[0-9 \\-]{10,18}" title="A 10-digit mobile number, or one with a country code" placeholder="98765 43210" value="${esc(joining.phone || '')}"><small>This one gets a code as well. Outside India, start with your country code.</small></label>
      <label class="check"><input type="checkbox" name="contactOk"${joining.contactOk ? ' checked' : ''}><span>Kanan may call, message or email me about courses that fit my goals. <em>Optional</em></span></label>
      <p class="fine">We save your details, your answers and your progress so that you can come back to them.</p>
      <div class="form-error" role="alert"></div>
    </form>
    <ul class="gains"><li><b>5 more levels</b> in every course</li><li><b>Your progress</b> on any device</li><li><b>A real person</b> to talk to when you want one</li></ul>`,
    `<a class="btn btn-white" href="#${me.answers.goal ? 'learn' : 'home'}">Maybe later</a><button class="btn btn-go" form="joinForm">Send my codes</button>`, finished ? 'cheer' : 'hello');
  $('.flow-body').insertAdjacentHTML('beforeend', '<p class="swap-line">Been here before? <a href="#login">Sign in</a></p>');
  onSend($('#joinForm'), 'Sending…', async data => {
    joining = { name: data.get('name').trim(), email: data.get('email').trim(), phone: data.get('phone').trim(), contactOk: !!data.get('contactOk') };
    askCode(await api('POST', '/api/join', { ...joining, answers: me.answers, progress: progress() }), 'join');
  });
}

function openLogin() {
  if (me.token) { swap('profile'); return; }
  talkPage(30, 'Good to see you again! Tell me your email and I will send you a code. No password to remember.',
    `<form class="card-form" id="loginForm"><label>Your email<input name="email" type="email" autocomplete="email" required maxlength="120" placeholder="you@example.com"></label><div class="form-error" role="alert"></div></form>
     <p class="swap-line">New here? <a href="#${me.answers.goal ? 'join' : 'start'}">Get started</a></p>`,
    '<span></span><button class="btn btn-go" form="loginForm">Send my code</button>', 'hello');
  onSend($('#loginForm'), 'Sending…', async data => {
    joining = { email: data.get('email').trim() };
    askCode(await api('POST', '/api/login', { email: joining.email }), 'login');
  });
}

function askCode(out, kind) {
  const email = out.channel === 'email', to = email ? joining.email : joining.phone;
  const text = out.demoCode ? `This is where a code would reach ${to}. For this demo you will find it below.`
    : kind === 'login' ? `If ${to} has a profile, a code is on its way. Type it here.`
    : email ? `Thank you, ${joining.name.split(' ')[0]}. I sent six digits to ${to}. Can you read them to me?` : `Your email is confirmed! One more: the code we sent by SMS to ${to}.`;
  talkPage(email ? (kind === 'login' ? 65 : 50) : 80, text,
    `<form class="card-form code-form" id="codeForm"><label>${email ? 'Email code' : 'Phone code'}<input name="code" class="code" inputmode="numeric" autocomplete="one-time-code" required pattern="[0-9 ]{6,7}" title="The six digits from the message" maxlength="7" placeholder="000000"></label>
      <div class="demo-code" role="status"></div><div class="form-error" role="alert"></div>
      <p class="swap-line"><button type="button" data-resend></button><a href="#${kind}" data-change>Change my details</a></p></form>`,
    `<span></span><button class="btn btn-go" form="codeForm">Confirm</button>`, email ? 'nod' : 'cheer',
    `<button type="button" class="flow-x" data-change aria-label="Back">${BACK}</button>`);
  const input = $('.code'), error = $('.code-form .form-error'), again = $('[data-resend]');
  input.focus({ preventScroll: true });
  $$('[data-change]').forEach(x => { x.onclick = e => { e.preventDefault(); kind === 'join' ? openJoin() : openLogin(); }; });
  const showDemo = o => { $('.demo-code').innerHTML = o.demoCode ? `Demo: no message was sent. Your code is <b>${esc(o.demoCode)}</b>` : ''; };
  showDemo(out);
  let timer;
  const wait = () => {
    let s = 30;
    clearInterval(timer);
    again.disabled = true;
    const tick = () => { if (!again.isConnected) { clearInterval(timer); return; } again.textContent = s > 0 ? `Send it again in ${s}s` : 'Send it again'; if (s-- <= 0) { again.disabled = false; clearInterval(timer); } };
    tick();
    timer = setInterval(tick, 1000);
  };
  wait();
  again.onclick = async () => {
    error.textContent = '';
    try { showDemo(await api('POST', '/api/resend', { check: out.check })); wait(); } catch (err) { error.textContent = err.message; }
  };
  input.oninput = () => { if (input.value.replace(/\D/g, '').length === 6) $('#codeForm').requestSubmit(); };
  onSend($('#codeForm'), 'Checking…', async data => {
    const res = await api('POST', '/api/verify', { check: out.check, code: data.get('code') });
    if (!res.token) { askCode({ ...res, check: out.check }, kind); return; }
    joining = null;
    await welcome(res);
    welcomed(kind);
  });
}

function welcomed(kind) {
  const c = course(me.answers.course), first = me.who.name.split(' ')[0];
  talkPage(100, kind === 'login' ? `There you are, ${first}! Everything is where you left it.` : `Welcome to the flock, ${first}! Your progress is safe, and five more levels are open in every course.`,
    c ? `<div class="plan plan-small" style="--c:${c.brandColor}"><div class="plan-head">${logo(c.id, 56)}<div><b>${c.title}</b><small>${doneIn(c.id).length} levels finished, ${me.xp} points</small></div></div></div>` : '',
    `<button type="button" class="btn btn-white" onclick="openTalkModal(${c ? `'${c.id}'` : ''})">Talk to Expert</button><a class="btn btn-go" href="#learn">Continue learning</a>`, 'cheer');
}

function openProfile() {
  const a = me.answers, label = (key, v) => QUESTIONS[key].options.find(x => x[0] === v)?.[1];
  const started = COURSES.filter(c => doneIn(c.id).length), run = streak();
  const facts = [['Here to', label('goal', a.goal)], ['Most days', label('role', a.role)], ['Pace', label('daily', a.daily)], ['Quiet moment', label('moment', a.moment)]].filter(x => x[1]);
  page().innerHTML = `<div class="app app-profile">${sidebar('profile')}
    <section class="path">
      <div class="path-bird"><button type="button" class="bird-tap" aria-label="Say hello to the falcon">${bird(150)}</button>${bubble('say-up')}</div>
      <h1 class="profile-h">${me.who ? esc(me.who.name) : 'Your profile'}</h1>
      ${me.who ? `<p class="profile-sub">${esc(me.who.email)}<br>${esc(me.who.phone)}</p>` : `<div class="gate"><b>Your progress lives on this device only</b><p>A free profile keeps it safe and opens five more levels in every course.</p><a class="btn btn-go" href="#join">Create a free profile</a><a class="btn btn-white" href="#login">I have a profile</a></div>`}
      <dl class="score"><div><dt>Points</dt><dd>${me.xp}</dd></div><div><dt>Levels finished</dt><dd>${Object.values(me.done).flat().length}</dd></div><div><dt>In a row</dt><dd>${run} ${run === 1 ? 'day' : 'days'}</dd></div></dl>
      <h2 class="path-h">Your courses</h2>
      ${started.length ? `<ul class="mine">${started.map(c => `<li><a href="#learn/${c.id}">${logo(c.id, 48)}<span><b>${c.title}</b><span class="meter"><i style="width:${doneIn(c.id).length / ALL * 100}%"></i></span></span><small>${doneIn(c.id).length} of ${ALL}</small></a></li>`).join('')}</ul>` : '<p class="profile-sub">Nothing yet. Pick a logo and play your first level.</p>'}
      ${facts.length ? `<h2 class="path-h">What you told me</h2><dl class="facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''}
      <div class="profile-act"><a class="btn btn-white" href="#start/again">${facts.length ? 'Change my answers' : 'Answer a few questions'}</a>${me.who ? '<button type="button" class="btn btn-white" data-out>Sign out</button>' : ''}</div>
    </section></div>`;
  const b = $('.path-bird .bird'), hello = me.who ? `Hello ${me.who.name.split(' ')[0]}! Look at what you have done already.` : 'This is your corner. Everything we do together ends up here.';
  say($('.path-bird .say'), hello, b, 'hello');
  $('.bird-tap').onclick = () => act(b, 'cheer');
  $('[data-out]')?.addEventListener('click', async e => {
    e.target.disabled = true;
    await sync();
    try { await api('POST', '/api/logout', {}); } catch {}
    forget();
    save();
    go('home');
    showToast('You are signed out. See you soon!');
  });
  keys = null;
}

/* ===== HOME PAGE: logos first ===== */
let heroTimer = 0;
function heroPick(id, byHand) {
  const c = course(id);
  $$('#heroLogos button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
  say($('#heroTalk .say'), LESSONS[id].hi, $('#heroTalk .bird'), byHand ? 'cheer' : 'nod');
  const link = $('#heroTry');
  link.href = `#learn/${id}`;
  link.textContent = `Try ${c.title} with me`;
  if (byHand) { clearInterval(heroTimer); heroTimer = 0; }
}
function setupHome() {
  $('#heroTalk').innerHTML = bubble('say-up') + bird(330, 'bird-hero');
  $('#heroLogos').innerHTML = LIVE_COURSES.map((id, i) => `<button type="button" data-id="${id}" class="orbit orbit-${i}" aria-pressed="false" aria-label="${course(id).title}" title="${course(id).title}">${logo(id, 60)}</button>`).join('');
  $('#heroLogos').onclick = e => { const b = e.target.closest('button'); if (b) heroPick(b.dataset.id, true); };
  let i = 0;
  heroPick(LIVE_COURSES[0]);
  if (!calm()) heroTimer = setInterval(() => { if (!document.hidden && $('#page-home').classList.contains('active') && scrollY < 500) heroPick(LIVE_COURSES[++i % LIVE_COURSES.length]); }, 8000);

  const wrap = $('.tool-bar-wrap');
  $$('[data-strip]').forEach(b => { b.onclick = () => wrap.scrollBy({ left: +b.dataset.strip * wrap.clientWidth * .7, behavior: calm() ? 'auto' : 'smooth' }); });
  $('#playerBird').innerHTML = bird(170);
  $('#ctaBird').innerHTML = bird(230);
  new IntersectionObserver((es, ob) => es.forEach(e => { if (e.isIntersecting) { act($('.bird', e.target), 'proud'); ob.disconnect(); } }), { threshold: .6 }).observe($('#ctaBird'));
  $('#spotTalk').innerHTML = `${bird(150)}<div>${bubble()}<a class="btn btn-go" id="spotTry"></a></div>`;
  paintAccount();
}
function spot(id, quiet) {
  say($('#spotTalk .say'), LESSONS[id].hi, $('#spotTalk .bird'), quiet ? 'nod' : 'cheer');
  $('#spotTry').href = `#learn/${id}`;
  $('#spotTry').textContent = `Play ${course(id).title}, level ${Math.min(nextLevel(id), ALL)}`;
}
// Whoever has a profile should not have to type it again.
function fillTalkForm(form) {
  const put = (name, v) => { if (v && !form.elements[name].value) form.elements[name].value = v; };
  put('fullName', me.who?.name); put('email', me.who?.email); put('mobile', me.who?.phone);
  if (['morning', 'afternoon', 'evening'].includes(me.answers.moment)) form.elements.preferredSlot.value = me.answers.moment;
}

/* ===== ROUTES ===== */
document.addEventListener('keydown', e => {
  if (!keys || e.ctrlKey || e.metaKey || e.altKey || e.target.matches('input, select, textarea') || document.querySelector('.modal-overlay.open')) return;
  keys(e);
});
function open(name, slug, extra) {
  document.body.classList.toggle('in-app', ROUTES.includes(name));
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  keys = null;
  if (!ROUTES.includes(name)) { page().innerHTML = ''; paintAccount(); return false; }
  ({ start: openStart, learn: openLearn, lesson: openLesson, join: openJoin, login: openLogin, profile: openProfile })[name](slug, extra);
  return true;
}
return { open, setupHome, spot, fillTalkForm };
})();
