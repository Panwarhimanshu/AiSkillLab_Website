// Learner profiles: join with name, email and phone, confirm both with a one-time code, keep progress, pass the lead to a CRM.
//
// Settings (environment variables):
//   OTP_EMAIL_WEBHOOK   URL that receives {to, code, message} and sends the email
//   OTP_SMS_WEBHOOK     URL that receives {to, code, message} and sends the SMS
//   OTP_WEBHOOK_TOKEN   optional, sent to both as "Authorization: Bearer ..."
//   OTP_DEMO=1          no sending: the code is shown on the page. For demonstrations only, it proves nothing.
//   CRM_WEBHOOK_URL     optional, receives every confirmed profile as JSON
//   CRM_WEBHOOK_TOKEN   optional, sent as "Authorization: Bearer ..."
import { createHash, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';

const env = process.env;
const DEMO = env.OTP_DEMO === '1';
const HOOKS = { email: env.OTP_EMAIL_WEBHOOK, phone: env.OTP_SMS_WEBHOOK };
const CODE_MS = 10 * 60_000, RESEND_MS = 30_000, MAX_TRIES = 5, MAX_SENDS = 5;
const LOGIN_DAYS = 90, LEVELS = 10;
const CONTACT_TEXT = 'Kanan may call, message or email me about courses that fit my goals.';
const ANSWERS = ['goal', 'role', 'course', 'start', 'daily', 'moment'];

const hash = v => createHash('sha256').update(v).digest('hex');
const same = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
const isObject = v => v && typeof v === 'object' && !Array.isArray(v);

async function post(url, token, body) {
  const res = await fetch(url, {
    method: 'POST', signal: AbortSignal.timeout(8000), body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) }
  });
  if (!res.ok) throw new Error(`${new URL(url).host} answered ${res.status}`);
}

function cleanAnswers(input) {
  const out = {};
  if (!isObject(input)) return out;
  for (const key of ANSWERS) if (typeof input[key] === 'string' && input[key]) out[key] = input[key].slice(0, 80);
  if (Array.isArray(input.area)) out.area = input.area.filter(a => typeof a === 'string').slice(0, 4).map(a => a.slice(0, 80));
  return out;
}

function cleanProgress(input) {
  const out = { done: {}, days: {}, xp: 0 };
  if (!isObject(input)) return out;
  const count = v => Number.isFinite(v) ? Math.max(0, Math.min(Math.floor(v), 1e6)) : 0;
  out.xp = count(input.xp);
  if (isObject(input.done)) for (const [id, list] of Object.entries(input.done).slice(0, 60))
    if (/^[a-z0-9-]{1,60}$/.test(id) && Array.isArray(list)) out.done[id] = [...new Set(list.filter(n => Number.isInteger(n) && n >= 1 && n <= LEVELS))].sort((a, b) => a - b);
  if (isObject(input.days)) for (const [day, xp] of Object.entries(input.days).sort().slice(-400))
    if (/^\d{4}-\d{2}-\d{2}$/.test(day)) out.days[day] = count(xp);
  return out;
}

// Two devices may both have progress. Keep the best of each.
function merge(a, b) {
  const done = { ...a.done }, days = { ...a.days };
  for (const id in b.done) done[id] = [...new Set([...(done[id] || []), ...b.done[id]])].sort((x, y) => x - y);
  for (const day in b.days) days[day] = Math.max(days[day] || 0, b.days[day]);
  return { done, days, xp: Math.max(a.xp, b.xp) };
}

export function createLearners(db, BadRequest) {
  db.exec(`CREATE TABLE IF NOT EXISTS learners (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, phone TEXT NOT NULL,
    contact_ok INTEGER NOT NULL DEFAULT 0, contact_text TEXT, contact_at TEXT,
    answers TEXT NOT NULL, progress TEXT NOT NULL,
    verified_by TEXT NOT NULL,
    crm_synced_at TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS learner_checks (
    id TEXT PRIMARY KEY, kind TEXT NOT NULL, data TEXT NOT NULL,
    channel TEXT NOT NULL, code TEXT NOT NULL, tries INTEGER NOT NULL DEFAULT 0, sends INTEGER NOT NULL DEFAULT 1,
    sent_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS learner_logins (token TEXT PRIMARY KEY, learner_id INTEGER NOT NULL, expires_at INTEGER NOT NULL)`);

  const read = (input, key, label, max) => {
    const v = typeof input[key] === 'string' ? input[key].trim() : '';
    if (!v || v.length > max) throw new BadRequest(`Please check your ${label}.`);
    return v;
  };
  const readEmail = input => {
    const v = read(input, 'email', 'email', 120).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) throw new BadRequest('That email does not look complete. Could you check it?');
    return v;
  };
  const readPhone = input => {
    let v = read(input, 'phone', 'phone number', 20).replace(/[\s()-]/g, '');
    if (/^\d{10}$/.test(v)) v = '+91' + v;
    if (/^\d{11,15}$/.test(v)) v = '+' + v;
    if (!/^\+\d{11,15}$/.test(v)) throw new BadRequest('That phone number does not look complete. Could you check it?');
    return v;
  };

  const byEmail = email => db.prepare('SELECT * FROM learners WHERE email = ?').get(email);
  const view = l => ({ name: l.name, email: l.email, phone: l.phone, contactOk: !!l.contact_ok, answers: JSON.parse(l.answers), progress: JSON.parse(l.progress) });

  function assertCanSend(channel) {
    if (DEMO || HOOKS[channel]) return;
    throw new BadRequest(`We cannot send codes by ${channel === 'email' ? 'email' : 'SMS'} yet, so profiles are not open. Your progress is safe on this device.`, 503);
  }
  async function send(channel, to, code) {
    if (DEMO) return;
    try {
      await post(HOOKS[channel], env.OTP_WEBHOOK_TOKEN, { to, code, message: `${code} is your Kanan AI Skill Academy code. It works for 10 minutes. Please do not share it.` });
    } catch (err) {
      console.error(`Could not send a code by ${channel}:`, err.message);
      throw new BadRequest('We could not send your code just now. Please try again in a moment.', 502);
    }
  }
  const newCode = () => String(randomInt(1_000_000)).padStart(6, '0');
  const demo = code => DEMO ? { demoCode: code } : {};

  async function startCheck(kind, data, real = true) {
    db.prepare('DELETE FROM learner_checks WHERE sent_at < ?').run(Date.now() - 3 * CODE_MS);
    assertCanSend('email');
    if (kind === 'join') assertCanSend('phone');
    const id = randomBytes(24).toString('base64url'), code = newCode();
    if (real) await send('email', data.email, code);
    db.prepare('INSERT INTO learner_checks (id, kind, data, channel, code, sent_at) VALUES (?, ?, ?, ?, ?, ?)')
      .run(id, kind, JSON.stringify(data), 'email', real ? hash(id + code) : 'none', Date.now());
    return { check: id, channel: 'email', ...(real ? demo(code) : {}) };
  }
  function findCheck(input) {
    const row = db.prepare('SELECT * FROM learner_checks WHERE id = ?').get(typeof input.check === 'string' ? input.check : '');
    if (!row) throw new BadRequest('This took a little too long, so we closed it to be safe. Please start again.', 410);
    return { ...row, data: JSON.parse(row.data) };
  }

  function finish(row) {
    const now = new Date().toISOString(), d = row.data;
    if (row.kind === 'join') {
      const old = byEmail(d.email);
      const progress = JSON.stringify(old ? merge(JSON.parse(old.progress), d.progress) : d.progress);
      const answers = JSON.stringify({ ...(old && JSON.parse(old.answers)), ...d.answers });
      const verifiedBy = DEMO ? 'demo' : 'code';
      if (old) db.prepare('UPDATE learners SET name = ?, phone = ?, contact_ok = ?, contact_text = ?, contact_at = ?, answers = ?, progress = ?, verified_by = ?, crm_synced_at = NULL, updated_at = ? WHERE id = ?')
        .run(d.name, d.phone, +d.contactOk, d.contactOk ? CONTACT_TEXT : null, d.contactOk ? now : null, answers, progress, verifiedBy, now, old.id);
      else db.prepare('INSERT INTO learners (name, email, phone, contact_ok, contact_text, contact_at, answers, progress, verified_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
        .run(d.name, d.email, d.phone, +d.contactOk, d.contactOk ? CONTACT_TEXT : null, d.contactOk ? now : null, answers, progress, verifiedBy, now, now);
    }
    const learner = byEmail(d.email), token = randomBytes(32).toString('base64url');
    db.prepare('DELETE FROM learner_checks WHERE id = ?').run(row.id);
    db.prepare('INSERT INTO learner_logins (token, learner_id, expires_at) VALUES (?, ?, ?)').run(hash(token), learner.id, Date.now() + LOGIN_DAYS * 864e5);
    syncCrm();
    return { token, learner: view(learner) };
  }

  const learnerFor = token => {
    const l = token && db.prepare('SELECT l.* FROM learners l JOIN learner_logins s ON s.learner_id = l.id WHERE s.token = ? AND s.expires_at > ?').get(hash(token), Date.now());
    if (!l) throw new BadRequest('Please sign in again.', 401);
    return l;
  };

  // A failed delivery stays unsynced and is tried again with the next profile or restart.
  let syncing = false;
  async function syncCrm() {
    if (!env.CRM_WEBHOOK_URL || syncing) return;
    syncing = true;
    try {
      for (const l of db.prepare("SELECT * FROM learners WHERE crm_synced_at IS NULL AND verified_by = 'code' ORDER BY id").all()) {
        const { progress, ...person } = view(l);
        await post(env.CRM_WEBHOOK_URL, env.CRM_WEBHOOK_TOKEN, { ...person, xp: progress.xp, levelsDone: progress.done, contactText: l.contact_text, contactAt: l.contact_at, createdAt: l.created_at, source: 'AI Skill Academy' });
        db.prepare('UPDATE learners SET crm_synced_at = ? WHERE id = ? AND updated_at = ?').run(new Date().toISOString(), l.id, l.updated_at);
      }
    } catch (err) { console.error('CRM delivery failed, will try again:', err.message); }
    finally { syncing = false; }
  }

  const routes = {
    'POST /api/join': { max: 10, run: input => {
      const name = read(input, 'name', 'name', 80), email = readEmail(input), phone = readPhone(input);
      return startCheck('join', { name, email, phone, contactOk: input.contactOk === true, answers: cleanAnswers(input.answers), progress: cleanProgress(input.progress) });
    } },
    // The answer is the same whether or not the email has a profile, so nobody can test who is a learner.
    'POST /api/login': { max: 10, run: input => {
      const email = readEmail(input);
      return startCheck('login', { email }, !!byEmail(email));
    } },
    'POST /api/verify': { max: 20, run: async input => {
      const row = findCheck(input), code = String(input.code || '').replace(/\D/g, '');
      if (Date.now() - row.sent_at > CODE_MS) throw new BadRequest('That code has expired. Ask for a new one and we will send it straight away.');
      if (row.tries >= MAX_TRIES) throw new BadRequest('Too many tries with this code. Please ask for a new one.');
      if (!same(hash(row.id + code), row.code)) {
        db.prepare('UPDATE learner_checks SET tries = tries + 1 WHERE id = ?').run(row.id);
        throw new BadRequest('That code does not match. Have another look?');
      }
      if (row.kind === 'join' && row.channel === 'email') {
        const next = newCode();
        await send('phone', row.data.phone, next);
        db.prepare("UPDATE learner_checks SET channel = 'phone', code = ?, tries = 0, sends = 1, sent_at = ? WHERE id = ?").run(hash(row.id + next), Date.now(), row.id);
        return { channel: 'phone', ...demo(next) };
      }
      return finish(row);
    } },
    'POST /api/resend': { max: 10, run: async input => {
      const row = findCheck(input), wait = Math.ceil((row.sent_at + RESEND_MS - Date.now()) / 1000);
      if (wait > 0) throw new BadRequest(`Give it ${wait} more seconds, then we can send another.`);
      if (row.sends >= MAX_SENDS) throw new BadRequest('We have sent several codes already. Please start again in a few minutes.');
      const code = newCode(), real = row.code !== 'none';
      if (real) await send(row.channel, row.data[row.channel], code);
      db.prepare('UPDATE learner_checks SET code = ?, tries = 0, sends = sends + 1, sent_at = ? WHERE id = ?').run(real ? hash(row.id + code) : 'none', Date.now(), row.id);
      return { channel: row.channel, ...(real ? demo(code) : {}) };
    } },
    'GET /api/me': { max: 60, run: (_, token) => view(learnerFor(token)) },
    'PUT /api/progress': { max: 60, run: (input, token) => {
      const l = learnerFor(token);
      const progress = merge(JSON.parse(l.progress), cleanProgress(input.progress));
      const answers = { ...JSON.parse(l.answers), ...cleanAnswers(input.answers) };
      db.prepare('UPDATE learners SET progress = ?, answers = ?, updated_at = ? WHERE id = ?').run(JSON.stringify(progress), JSON.stringify(answers), new Date().toISOString(), l.id);
      return { progress, answers };
    } },
    'POST /api/logout': { max: 20, run: (_, token) => {
      if (token) db.prepare('DELETE FROM learner_logins WHERE token = ?').run(hash(token));
      return { ok: true };
    } }
  };

  return {
    routes,
    start: () => { syncCrm(); },
    status: () => (DEMO ? 'One-time codes: DEMO, shown on the page and not sent' : HOOKS.email && HOOKS.phone ? 'One-time codes: sent by email and SMS' : 'One-time codes: not set up, so nobody can create a profile (see learners.mjs)')
      + `\nCRM: ${env.CRM_WEBHOOK_URL ? 'confirmed profiles are forwarded' : 'not connected, profiles stay in the database (--leads prints them)'}`,
    list: () => db.prepare('SELECT * FROM learners ORDER BY id DESC').all().map(l => {
      const v = view(l);
      return { name: v.name, email: v.email, phone: v.phone, 'may contact': v.contactOk ? 'yes' : 'no', codes: l.verified_by, goal: v.answers.goal, role: v.answers.role, course: v.answers.course, start: v.answers.start, moment: v.answers.moment, levels: Object.values(v.progress.done).flat().length, xp: v.progress.xp, crm: l.crm_synced_at ? 'sent' : 'not sent', joined: l.created_at };
    })
  };
}
