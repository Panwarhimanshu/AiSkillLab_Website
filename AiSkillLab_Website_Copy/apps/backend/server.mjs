// Serves the Academy and stores "Talk to Expert" requests and learner profiles in SQLite. Needs Node 22.13 or newer, no packages.
//   node apps/backend/server.mjs           start on http://localhost:4321
//   node apps/backend/server.mjs --list    print saved call requests
//   node apps/backend/server.mjs --leads   print learner profiles (the CRM leads)
// Settings for one-time codes and the CRM are listed at the top of learners.mjs.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { randomInt } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { createLearners } from './learners.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const PAGE = path.join(here, '../../index.html');
const ASSETS = path.join(here, '../../assets');
const TYPES = { '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webp': 'image/webp', '.png': 'image/png', '.gif': 'image/gif' };
const DB_FILE = process.env.ACADEMY_DB || path.join(here, 'data/academy.db');
const PORT = Number(process.env.PORT || 4321);
const CONSENT_TEXT = 'Kanan may contact me by phone or email about this request.';
const SERVICES = ['Not sure where to start', 'Academy courses', 'Study abroad', 'University and course selection', 'IELTS', 'PTE', 'TOEFL', 'Visas', 'Education loans', 'Careers', 'Classroom, corporate or institutional training'];

fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
const db = new DatabaseSync(DB_FILE);
db.exec(`CREATE TABLE IF NOT EXISTS callback_requests (
  id INTEGER PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'new',
  full_name TEXT NOT NULL, mobile TEXT NOT NULL, email TEXT NOT NULL, city TEXT NOT NULL,
  service TEXT NOT NULL, course TEXT,
  preferred_date TEXT NOT NULL, preferred_slot TEXT NOT NULL, time_zone TEXT,
  consent_text TEXT NOT NULL, consent_at TEXT NOT NULL,
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL
)`);

class BadRequest extends Error { constructor(message, status = 400) { super(message); this.status = status; } }

function clean(input) {
  const text = (key, label, max = 80) => {
    const v = typeof input[key] === 'string' ? input[key].trim() : '';
    if (!v || v.length > max) throw new BadRequest(`Please check your ${label}.`);
    return v;
  };
  if (input.website) throw new BadRequest('We could not accept this request.');
  if (input.consent !== true) throw new BadRequest('Please agree to be contacted so we can call you.');

  let mobile = text('mobile', 'mobile number', 20).replace(/[\s-]/g, '');
  if (/^\d{10}$/.test(mobile)) mobile = '+91' + mobile;
  if (!/^\+?\d{11,15}$/.test(mobile)) throw new BadRequest('Please check your mobile number.');
  const email = text('email', 'email', 120).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new BadRequest('Please check your email.');
  if (!SERVICES.includes(input.service)) throw new BadRequest('Please choose what your request is about.');
  if (!['morning', 'afternoon', 'evening'].includes(input.preferredSlot)) throw new BadRequest('Please choose a preferred time.');
  const day = Date.parse(input.preferredDate);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.preferredDate) || !(day > Date.now() - 2 * 864e5 && day < Date.now() + 92 * 864e5))
    throw new BadRequest('Please choose a date in the next 90 days.');

  return {
    full_name: text('fullName', 'name'), mobile, email, city: text('city', 'city'), service: input.service,
    course: /^[a-z0-9-]{1,60}$/.test(input.course || '') ? input.course : null,
    preferred_date: input.preferredDate, preferred_slot: input.preferredSlot,
    time_zone: typeof input.timeZone === 'string' ? input.timeZone.slice(0, 60) : null
  };
}

function save(r) {
  const now = new Date().toISOString();
  const open = db.prepare(`SELECT id, reference FROM callback_requests WHERE mobile = ? AND email = ? AND service = ? AND status = 'new'`).get(r.mobile, r.email, r.service);
  if (open) {
    db.prepare(`UPDATE callback_requests SET full_name = ?, city = ?, course = ?, preferred_date = ?, preferred_slot = ?, time_zone = ?, consent_text = ?, consent_at = ?, updated_at = ? WHERE id = ?`)
      .run(r.full_name, r.city, r.course, r.preferred_date, r.preferred_slot, r.time_zone, CONSENT_TEXT, now, now, open.id);
    return { reference: open.reference, created: false };
  }
  const reference = 'KA-' + Array.from({ length: 8 }, () => '23456789ABCDEFGHJKMNPQRSTVWXYZ'[randomInt(30)]).join('');
  db.prepare(`INSERT INTO callback_requests (reference, full_name, mobile, email, city, service, course, preferred_date, preferred_slot, time_zone, consent_text, consent_at, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .run(reference, r.full_name, r.mobile, r.email, r.city, r.service, r.course, r.preferred_date, r.preferred_slot, r.time_zone, CONSENT_TEXT, now, now, now);
  return { reference, created: true };
}

const hits = new Map();
setInterval(() => hits.clear(), 60_000).unref();
function tooMany(ip, bucket = 'call', max = 10) {
  const key = `${bucket} ${ip}`;
  hits.set(key, (hits.get(key) || 0) + 1);
  return hits.get(key) > max;
}

async function readJson(req) {
  // Requiring JSON makes browsers block form posts from other sites.
  if (!(req.headers['content-type'] || '').startsWith('application/json')) throw new BadRequest('Expected JSON.');
  let body = '';
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 30_000) throw new BadRequest('That request is too large.');
  }
  try {
    const v = JSON.parse(body);
    if (v && typeof v === 'object') return v;
  } catch {}
  throw new BadRequest('We could not read that request.');
}

const learners = createLearners(db, BadRequest);

function sendAsset(url, res) {
  const file = path.join(ASSETS, decodeURIComponent(url.slice('/assets/'.length)));
  const type = TYPES[path.extname(file).toLowerCase()];
  if (!type || !file.startsWith(ASSETS + path.sep) || !fs.statSync(file, { throwIfNoEntry: false })?.isFile()) return false;
  res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
  fs.createReadStream(file).pipe(res);
  return true;
}

const server = http.createServer(async (req, res) => {
  const json = (code, data) => res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify(data));
  const url = req.url.split('?')[0];
  try {
    if (req.method === 'GET' && (url === '/' || url === '/index.html')) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'X-Frame-Options': 'DENY', 'X-Content-Type-Options': 'nosniff' });
      return fs.createReadStream(PAGE).pipe(res);
    }
    if (req.method === 'GET' && url.startsWith('/assets/') && sendAsset(url, res)) return;
    const action = learners.routes[`${req.method} ${url}`];
    if (action) {
      if (tooMany(req.socket.remoteAddress, url, action.max)) return json(429, { error: 'That was a lot of tries. Please wait a minute and try again.' });
      const token = (req.headers.authorization || '').replace(/^Bearer /, '');
      return json(200, await action.run(req.method === 'GET' ? {} : await readJson(req), token));
    }
    if (req.method === 'POST' && url === '/api/callback-requests') {
      if (tooMany(req.socket.remoteAddress)) return json(429, { error: 'Too many requests. Please wait a minute and try again.' });
      const out = save(clean(await readJson(req)));
      return json(out.created ? 201 : 200, out);
    }
    json(404, { error: 'Not found.' });
  } catch (err) {
    if (err instanceof BadRequest) return json(err.status, { error: err.message });
    if (err instanceof URIError) return json(404, { error: 'Not found.' });
    console.error(err);
    json(500, { error: 'Something went wrong and your request was not saved. Please try again.' });
  }
});

if (process.argv.includes('--list')) {
  const rows = db.prepare('SELECT reference, status, full_name, mobile, email, city, service, course, preferred_date, preferred_slot, created_at FROM callback_requests ORDER BY id DESC').all();
  rows.length ? console.table(rows.map(r => ({ ...r }))) : console.log('No requests yet.');
} else if (process.argv.includes('--leads')) {
  const rows = learners.list();
  rows.length ? console.table(rows) : console.log('No learner profiles yet.');
} else {
  learners.start();
  server.on('error', err => {
    console.error(err.code === 'EADDRINUSE' ? `Port ${PORT} is already in use. The Academy may already be running at http://localhost:${PORT}.` : err);
    process.exit(1);
  });
  server.listen(PORT, '127.0.0.1', () => console.log(`Kanan AI Skill Academy: http://localhost:${PORT}\nRequests and profiles are saved in ${DB_FILE}\n${learners.status()}`));
}
