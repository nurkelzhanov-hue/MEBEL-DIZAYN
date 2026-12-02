'use strict';
// Mebel Studio — Telegram Mini App serveri. Sırtqı paketsiz: Node 22.13+ (node:sqlite).
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { open, seed } = require('./lib/db');
const tg = require('./lib/telegram');
require('./public/js/engine.js');
const ai = require('./lib/ai');

/* ---------- sazlamalar ---------- */
(function loadEnv() {
  const f = path.join(__dirname, '.env');
  if (!fs.existsSync(f)) return;
  for (const line of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
})();
const CFG = {
  port: +process.env.PORT || 3000,
  botToken: process.env.BOT_TOKEN || '',
  adminIds: (process.env.ADMIN_TG_IDS || '').split(',').map(s => s.trim()).filter(Boolean),
  adminChat: process.env.ADMIN_CHAT_ID || '',
  webappUrl: process.env.WEBAPP_URL || '',
  webhookSecret: process.env.WEBHOOK_SECRET || '',
  devLogin: process.env.DEV_LOGIN === '1',
  dbFile: process.env.DB_FILE || path.join(__dirname, 'data', 'studio.db'),
  uploadDir: process.env.UPLOAD_DIR || path.join(__dirname, 'uploads'),
  sessionDays: +process.env.SESSION_DAYS || 30,
  aiKey: process.env.ANTHROPIC_API_KEY || '',
  aiModel: process.env.AI_MODEL || 'claude-sonnet-5-5',
  aiUrl: process.env.AI_API_URL || 'https://api.anthropic.com/v1/messages',
  aiDaily: +process.env.AI_DAILY_LIMIT || 20,
  trustProxy: process.env.TRUST_PROXY === '1'
};
fs.mkdirSync(path.join(CFG.uploadDir, 'p'), { recursive: true });
const db = open(CFG.dbFile);
const seeded = seed(db, require('./content/seed'), process.argv.includes('--reseed'));
try { const nt = require('./lib/db').migrateTerms(db); if (nt) console.log('Atamalar jańalandı:', nt); } catch (e) { console.error('migrateTerms', e.message); }
if (seeded) console.log(`Baslanǵısh kontent jazıldı: ${seeded} jazba`);
if (process.argv.includes('--seed-only')) process.exit(0);

const COLLS = ['categories', 'items', 'styles', 'materials', 'colors', 'finishes', 'hardware', 'stages', 'guides', 'banners', 'settings'];
const STATUSES = ['new', 'seen', 'measure', 'production', 'delivered', 'cancelled'];
const PERMS = {
  admin: new Set(['content', 'users', 'users_read', 'orders', 'projects', 'upload', 'stats']),
  manager: new Set(['orders', 'projects', 'stats', 'users_read']),
  customer: new Set()
};

/* ---------- járdemshi ---------- */
class HttpError extends Error { constructor(status, code) { super(code); this.status = status; this.code = code; } }
const now = () => Math.floor(Date.now() / 1000);
const tok = (n = 32) => crypto.randomBytes(n).toString('base64url');
const parse = s => { try { return JSON.parse(s); } catch { return null; } };
function str(v, max, req) {
  if (v === undefined || v === null) { if (req) throw new HttpError(400, 'missing_field'); return ''; }
  if (typeof v !== 'string') throw new HttpError(400, 'bad_field');
  const s = v.trim();
  if (req && !s) throw new HttpError(400, 'missing_field');
  if (s.length > max) throw new HttpError(400, 'too_long');
  return s;
}
function obj(v, maxBytes) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) throw new HttpError(400, 'bad_data');
  const s = JSON.stringify(v);
  if (s.length > maxBytes) throw new HttpError(413, 'too_large');
  return s;
}
const idOf = v => { const n = Number(v); if (!Number.isInteger(n) || n <= 0) throw new HttpError(400, 'bad_id'); return n; };

function send(res, status, body, headers) {
  const data = typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body);
  res.writeHead(status, Object.assign({ 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }, headers || {}));
  res.end(data);
}
function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', c => { size += c.length; if (size > limit) { reject(new HttpError(413, 'too_large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}
async function json(req) {
  const b = await readBody(req, 1024 * 1024);
  if (!b.length) return {};
  const v = parse(b.toString('utf8'));
  if (v === null || typeof v !== 'object') throw new HttpError(400, 'bad_json');
  return v;
}

/* ---------- tezlik sheklewi ---------- */
const buckets = new Map();
function limit(ip, key, perMin) {
  const k = ip + '|' + key, t = Date.now();
  let b = buckets.get(k);
  if (!b || t - b.t > 60000) { b = { t, n: 0 }; buckets.set(k, b); }
  if (++b.n > perMin) throw new HttpError(429, 'rate_limited');
}
setInterval(() => { const t = Date.now(); for (const [k, b] of buckets) if (t - b.t > 120000) buckets.delete(k); }, 60000).unref();

/* ---------- sessiya ---------- */
function auth(req, need) {
  const h = req.headers.authorization || '';
  const t = h.startsWith('Bearer ') ? h.slice(7) : '';
  if (!t) { if (need) throw new HttpError(401, 'unauthorized'); return null; }
  const row = db.prepare('SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ? AND s.expires_at > ?').get(t, now());
  if (!row) { if (need) throw new HttpError(401, 'unauthorized'); return null; }
  return row;
}
function can(user, perm) { if (!user || !PERMS[user.role] || !PERMS[user.role].has(perm)) throw new HttpError(403, 'forbidden'); }
function startSession(userId) {
  const t = tok();
  db.prepare('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)').run(t, userId, now() + CFG.sessionDays * 86400);
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(now());
  return t;
}
function upsertUser(tgId, name, username, lang) {
  const role = CFG.adminIds.includes(String(tgId)) ? 'admin' : null;
  const ex = db.prepare('SELECT * FROM users WHERE tg_id = ?').get(String(tgId));
  if (ex) {
    db.prepare("UPDATE users SET name = ?, username = ?, last_seen = datetime('now')" + (role ? ", role = 'admin'" : '') + ' WHERE id = ?').run(name, username, ex.id);
    return db.prepare('SELECT * FROM users WHERE id = ?').get(ex.id);
  }
  const r = db.prepare('INSERT INTO users (tg_id, name, username, lang, role) VALUES (?, ?, ?, ?, ?)').run(String(tgId), name, username, lang, role || 'customer');
  return db.prepare('SELECT * FROM users WHERE id = ?').get(r.lastInsertRowid);
}
const pubUser = u => ({ id: u.id, name: u.name, username: u.username, lang: u.lang, role: u.role });
const langOf = c => (/^uz/.test(c || '') ? 'uz' : /^(ru|kk|be|uk)/.test(c || '') ? 'ru' : 'kaa');

/* ---------- kontent ---------- */
function contentAll() {
  const out = {}; COLLS.forEach(c => (out[c] = []));
  for (const r of db.prepare('SELECT coll, key, data, sort FROM content ORDER BY coll, sort, key').all()) {
    const d = parse(r.data); if (d && out[r.coll]) { d.key = r.key; d._sort = r.sort; out[r.coll].push(d); }
  }
  return out;
}
let contentCache = null;
const contentJSON = () => (contentCache ||= JSON.stringify(contentAll()));

/* ---------- marshrutlar ---------- */
const routes = [];
const on = (method, pattern, fn) => routes.push({ method, re: new RegExp('^' + pattern.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$'), fn });

on('GET', '/api/health', () => ({ ok: true }));
on('GET', '/api/config', () => ({ telegram: !!CFG.botToken, devLogin: CFG.devLogin, ai: !!CFG.aiKey }));

on('POST', '/api/auth/telegram', async (req, ctx) => {
  limit(ctx.ip, 'auth', 20);
  const b = await json(req);
  const v = tg.validateInitData(str(b.initData, 4096, true), CFG.botToken, 86400);
  if (!v.ok) throw new HttpError(401, 'telegram_' + v.error);
  const u = v.user, name = [u.first_name, u.last_name].filter(Boolean).join(' ').slice(0, 80);
  const user = upsertUser(u.id, name, String(u.username || '').slice(0, 64), langOf(u.language_code));
  return { token: startSession(user.id), user: pubUser(user) };
});
on('POST', '/api/auth/dev', async (req, ctx) => {
  if (!CFG.devLogin) throw new HttpError(404, 'not_found');
  limit(ctx.ip, 'auth', 20);
  const b = await json(req);
  const id = 'dev-' + (str(b.id, 32) || 'guest').replace(/[^a-z0-9_-]/gi, '');
  const user = upsertUser(id, str(b.name, 80) || 'Test', '', 'kaa');
  if (b.role && ['customer', 'manager', 'admin'].includes(b.role)) db.prepare('UPDATE users SET role = ? WHERE id = ?').run(b.role, user.id);
  return { token: startSession(user.id), user: pubUser(db.prepare('SELECT * FROM users WHERE id = ?').get(user.id)) };
});
on('GET', '/api/me', (req) => pubUser(auth(req, true)));
on('PATCH', '/api/me', async (req) => {
  const u = auth(req, true), b = await json(req);
  if (b.lang !== undefined) { if (!['kaa', 'uz', 'ru'].includes(b.lang)) throw new HttpError(400, 'bad_lang'); db.prepare('UPDATE users SET lang = ? WHERE id = ?').run(b.lang, u.id); }
  return pubUser(db.prepare('SELECT * FROM users WHERE id = ?').get(u.id));
});
on('POST', '/api/logout', (req) => { const h = req.headers.authorization || ''; if (h.startsWith('Bearer ')) db.prepare('DELETE FROM sessions WHERE token = ?').run(h.slice(7)); return { ok: true }; });

on('GET', '/api/content', () => ({ __raw: contentJSON() }));

/* bólme ólshemleri */
const ownRow = (table, id, uid) => { const r = db.prepare(`SELECT * FROM ${table} WHERE id = ? AND user_id = ?`).get(id, uid); if (!r) throw new HttpError(404, 'not_found'); return r; };
const outRow = r => Object.assign({}, r, { data: parse(r.data) || {} });
on('GET', '/api/rooms', (req) => { const u = auth(req, true); return db.prepare('SELECT * FROM rooms WHERE user_id = ? ORDER BY updated_at DESC').all(u.id).map(outRow); });
on('POST', '/api/rooms', async (req) => {
  const u = auth(req, true), b = await json(req);
  if (db.prepare('SELECT COUNT(*) c FROM rooms WHERE user_id = ?').get(u.id).c >= 50) throw new HttpError(400, 'limit_reached');
  const r = db.prepare('INSERT INTO rooms (user_id, name, data) VALUES (?, ?, ?)').run(u.id, str(b.name, 80, true), obj(b.data, 100000));
  return outRow(db.prepare('SELECT * FROM rooms WHERE id = ?').get(r.lastInsertRowid));
});
on('PUT', '/api/rooms/:id', async (req, ctx) => {
  const u = auth(req, true), id = idOf(ctx.p.id); ownRow('rooms', id, u.id); const b = await json(req);
  db.prepare("UPDATE rooms SET name = ?, data = ?, updated_at = datetime('now') WHERE id = ?").run(str(b.name, 80, true), obj(b.data, 100000), id);
  return outRow(db.prepare('SELECT * FROM rooms WHERE id = ?').get(id));
});
on('DELETE', '/api/rooms/:id', (req, ctx) => { const u = auth(req, true), id = idOf(ctx.p.id); ownRow('rooms', id, u.id); db.prepare('DELETE FROM rooms WHERE id = ?').run(id); return { ok: true }; });

/* joybalar */
on('GET', '/api/projects', (req) => { const u = auth(req, true); return db.prepare('SELECT * FROM projects WHERE user_id = ? ORDER BY updated_at DESC').all(u.id).map(outRow); });
on('GET', '/api/projects/:id', (req, ctx) => { const u = auth(req, true); return outRow(ownRow('projects', idOf(ctx.p.id), u.id)); });
on('POST', '/api/projects', async (req) => {
  const u = auth(req, true), b = await json(req);
  if (db.prepare('SELECT COUNT(*) c FROM projects WHERE user_id = ?').get(u.id).c >= 100) throw new HttpError(400, 'limit_reached');
  const r = db.prepare('INSERT INTO projects (user_id, name, data) VALUES (?, ?, ?)').run(u.id, str(b.name, 80, true), obj(b.data || {}, 900000));
  return outRow(db.prepare('SELECT * FROM projects WHERE id = ?').get(r.lastInsertRowid));
});
on('PUT', '/api/projects/:id', async (req, ctx) => {
  const u = auth(req, true), id = idOf(ctx.p.id); ownRow('projects', id, u.id); const b = await json(req);
  db.prepare("UPDATE projects SET name = ?, data = ?, updated_at = datetime('now') WHERE id = ?").run(str(b.name, 80, true), obj(b.data, 900000), id);
  return outRow(db.prepare('SELECT * FROM projects WHERE id = ?').get(id));
});
on('POST', '/api/projects/:id/duplicate', (req, ctx) => {
  const u = auth(req, true), p = ownRow('projects', idOf(ctx.p.id), u.id);
  const r = db.prepare('INSERT INTO projects (user_id, name, data) VALUES (?, ?, ?)').run(u.id, (p.name + ' (kóshirme)').slice(0, 80), p.data);
  return outRow(db.prepare('SELECT * FROM projects WHERE id = ?').get(r.lastInsertRowid));
});
on('DELETE', '/api/projects/:id', (req, ctx) => { const u = auth(req, true), id = idOf(ctx.p.id); ownRow('projects', id, u.id); db.prepare('DELETE FROM projects WHERE id = ?').run(id); return { ok: true }; });
on('POST', '/api/projects/:id/print-link', (req, ctx) => {
  const u = auth(req, true), id = idOf(ctx.p.id); ownRow('projects', id, u.id);
  const t = tok(24); db.prepare('INSERT INTO print_links (token, project_id, expires_at) VALUES (?, ?, ?)').run(t, id, now() + 900);
  db.prepare('DELETE FROM print_links WHERE expires_at < ?').run(now());
  return { url: '/print.html?t=' + t };
});
on('GET', '/api/print/:t', (req, ctx) => {
  const l = db.prepare('SELECT * FROM print_links WHERE token = ? AND expires_at > ?').get(String(ctx.p.t), now());
  if (!l) throw new HttpError(404, 'expired');
  const p = db.prepare('SELECT p.*, u.lang FROM projects p JOIN users u ON u.id = p.user_id WHERE p.id = ?').get(l.project_id);
  return Object.assign(outRow(p), { lang: p.lang });
});

/* buyırtpalar */
on('GET', '/api/orders', (req) => { const u = auth(req, true); return db.prepare('SELECT id, project_id, name, phone, comment, total, status, created_at, updated_at FROM orders WHERE user_id = ? ORDER BY id DESC').all(u.id); });
on('POST', '/api/orders', async (req, ctx) => {
  const u = auth(req, true); limit(ctx.ip, 'order', 6);
  const b = await json(req);
  const name = str(b.name, 80, true), phone = str(b.phone, 32, true);
  if (!/^\+?[0-9 ()-]{7,20}$/.test(phone)) throw new HttpError(400, 'bad_phone');
  let pid = null, snap = { estimate: b.estimate || null };
  if (b.project_id) { const p = ownRow('projects', idOf(b.project_id), u.id); pid = p.id; snap.project = { name: p.name, data: parse(p.data) }; }
  const total = Math.max(0, Math.min(1e13, Math.round(Number(b.estimate && b.estimate.total) || 0)));
  const r = db.prepare('INSERT INTO orders (user_id, project_id, name, phone, comment, snapshot, total) VALUES (?, ?, ?, ?, ?, ?, ?)')
    .run(u.id, pid, name, phone, str(b.comment, 1000), obj(snap, 950000), total);
  const esc = s => String(s).replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]));
  tg.sendMessage(CFG.botToken, CFG.adminChat, `🆕 <b>Jańa buyırtpa #${r.lastInsertRowid}</b>\n${esc(name)} · ${esc(phone)}\n${snap.project ? 'Joyba: ' + esc(snap.project.name) + '\n' : ''}Shamalı baha: ${total.toLocaleString('ru-RU')} swm\n${esc(str(b.comment, 1000))}`);
  return { id: r.lastInsertRowid, status: 'new' };
});

/* admin */
on('GET', '/api/admin/stats', (req) => {
  const u = auth(req, true); can(u, 'stats');
  const c = q => db.prepare(q).get().c;
  return { users: c('SELECT COUNT(*) c FROM users'), projects: c('SELECT COUNT(*) c FROM projects'), orders: c('SELECT COUNT(*) c FROM orders'), newOrders: c("SELECT COUNT(*) c FROM orders WHERE status = 'new'") };
});
// JSON backup for the owner's personal workspace. Exports structured records and references to uploaded images.
on('GET', '/api/admin/backup', (req) => {
  const u = auth(req, true); can(u, 'stats');
  const stamp = new Date().toISOString();
  const rows = (sql, ...args) => db.prepare(sql).all(...args);
  return {
    app: 'Mebel Studio',
    format: 1,
    created_at: stamp,
    owner: pubUser(u),
    content: contentAll(),
    rooms: rows('SELECT id, name, data, created_at, updated_at FROM rooms WHERE user_id = ? ORDER BY id', u.id).map(outRow),
    projects: rows('SELECT id, name, data, created_at, updated_at FROM projects WHERE user_id = ? ORDER BY id', u.id).map(outRow),
    orders: rows('SELECT id, project_id, name, phone, comment, snapshot, total, status, admin_note, created_at, updated_at FROM orders WHERE user_id = ? ORDER BY id', u.id).map(r => Object.assign({}, r, { snapshot: parse(r.snapshot) })),
    photos: rows('SELECT name, created_at FROM photos WHERE user_id = ? ORDER BY created_at', u.id)
  };
});
on('GET', '/api/admin/orders', (req) => {
  const u = auth(req, true); can(u, 'orders');
  return db.prepare('SELECT o.*, u.name AS user_name, u.username, u.tg_id FROM orders o JOIN users u ON u.id = o.user_id ORDER BY o.id DESC LIMIT 500').all().map(r => Object.assign(r, { snapshot: parse(r.snapshot) }));
});
on('PATCH', '/api/admin/orders/:id', async (req, ctx) => {
  const u = auth(req, true); can(u, 'orders'); const id = idOf(ctx.p.id), b = await json(req);
  const o = db.prepare('SELECT * FROM orders WHERE id = ?').get(id); if (!o) throw new HttpError(404, 'not_found');
  const st = b.status === undefined ? o.status : b.status; if (!STATUSES.includes(st)) throw new HttpError(400, 'bad_status');
  db.prepare("UPDATE orders SET status = ?, admin_note = ?, updated_at = datetime('now') WHERE id = ?").run(st, b.admin_note === undefined ? o.admin_note : str(b.admin_note, 2000), id);
  return { ok: true };
});
on('GET', '/api/admin/users', (req) => { const u = auth(req, true); can(u, 'users_read'); return db.prepare('SELECT id, tg_id, name, username, lang, role, created_at, last_seen, (SELECT COUNT(*) FROM projects p WHERE p.user_id = users.id) AS projects FROM users ORDER BY id DESC LIMIT 1000').all(); });
on('PATCH', '/api/admin/users/:id', async (req, ctx) => {
  const u = auth(req, true); can(u, 'users'); const id = idOf(ctx.p.id), b = await json(req);
  if (!['customer', 'manager', 'admin'].includes(b.role)) throw new HttpError(400, 'bad_role');
  if (id === u.id && b.role !== 'admin') throw new HttpError(400, 'cannot_demote_self');
  db.prepare('UPDATE users SET role = ? WHERE id = ?').run(b.role, id); return { ok: true };
});
on('GET', '/api/admin/projects', (req) => { const u = auth(req, true); can(u, 'projects'); return db.prepare('SELECT p.id, p.name, p.data, p.updated_at, u.name AS user_name, u.username FROM projects p JOIN users u ON u.id = p.user_id ORDER BY p.updated_at DESC LIMIT 500').all().map(outRow); });
on('PUT', '/api/admin/content/:coll/:key', async (req, ctx) => {
  const u = auth(req, true); can(u, 'content');
  const coll = ctx.p.coll, key = decodeURIComponent(ctx.p.key);
  if (!COLLS.includes(coll)) throw new HttpError(400, 'bad_collection');
  if (!/^[a-z0-9_-]{1,60}$/i.test(key)) throw new HttpError(400, 'bad_key');
  const b = await json(req); const data = b.data; if (data) { delete data.key; delete data._sort; }
  const sort = Number.isFinite(+b.sort) ? Math.round(+b.sort) : 1000;
  db.prepare("INSERT INTO content (coll, key, data, sort) VALUES (?, ?, ?, ?) ON CONFLICT(coll, key) DO UPDATE SET data = excluded.data, sort = excluded.sort, updated_at = datetime('now')").run(coll, key, obj(data, 300000), sort);
  contentCache = null; return { ok: true };
});
on('DELETE', '/api/admin/content/:coll/:key', (req, ctx) => {
  const u = auth(req, true); can(u, 'content');
  if (!COLLS.includes(ctx.p.coll)) throw new HttpError(400, 'bad_collection');
  db.prepare('DELETE FROM content WHERE coll = ? AND key = ?').run(ctx.p.coll, decodeURIComponent(ctx.p.key)); contentCache = null; return { ok: true };
});
function imageExt(buf) {
  const sig = buf.subarray(0, 12).toString('hex');
  const ext = sig.startsWith('ffd8ff') ? 'jpg' : sig.startsWith('89504e47') ? 'png' : (sig.startsWith('52494646') && buf.subarray(8, 12).toString() === 'WEBP') ? 'webp' : null;
  if (!ext) throw new HttpError(400, 'bad_image');
  return ext;
}
const MIMES = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

/* Paydalanıwshı súwretleri (bólme fotosı, dizayn nátiyjesi) — tosınnan atlı jasırın silteme */
on('POST', '/api/photos', async (req, ctx) => {
  const u = auth(req, true); limit(ctx.ip, 'photo', 20);
  if (db.prepare('SELECT COUNT(*) c FROM photos WHERE user_id = ?').get(u.id).c >= 200) throw new HttpError(400, 'limit_reached');
  const buf = await readBody(req, 6 * 1024 * 1024), ext = imageExt(buf), name = tok(16) + '.' + ext;
  fs.writeFileSync(path.join(CFG.uploadDir, 'p', name), buf);
  db.prepare('INSERT INTO photos (name, user_id) VALUES (?, ?)').run(name, u.id);
  return { url: '/uploads/p/' + name };
});
on('DELETE', '/api/photos/:name', (req, ctx) => {
  const u = auth(req, true), name = String(ctx.p.name);
  const r = db.prepare('SELECT * FROM photos WHERE name = ? AND user_id = ?').get(name, u.id); if (!r) throw new HttpError(404, 'not_found');
  try { fs.unlinkSync(path.join(CFG.uploadDir, 'p', path.basename(name))); } catch {}
  db.prepare('DELETE FROM photos WHERE name = ?').run(name); return { ok: true };
});

/* AI: bólme súwretin talqılap, mebel hám olardıń súwrettegi ornın usınıw */
const aiUse = new Map();
on('POST', '/api/ai/analyze', async (req, ctx) => {
  const u = auth(req, true);
  if (!CFG.aiKey) throw new HttpError(503, 'ai_disabled');
  limit(ctx.ip, 'ai', 6);
  const day = new Date().toISOString().slice(0, 10), k = u.id + '|' + day, used = aiUse.get(k) || 0;
  if (used >= CFG.aiDaily && u.role === 'customer') throw new HttpError(429, 'ai_daily_limit');
  const buf = await readBody(req, 5 * 1024 * 1024), ext = imageExt(buf);
  const q = ctx.q, lang = ['kaa', 'uz', 'ru'].includes(q.get('lang')) ? q.get('lang') : 'kaa';
  const opts = { room: str(q.get('room') || '', 60), style: str(q.get('style') || '', 60), budget: str(q.get('budget') || '', 30), lang };
  const colorKeys = (contentAll().colors || []).map(c => c.key);
  aiUse.set(k, used + 1); for (const key of aiUse.keys()) if (!key.endsWith(day)) aiUse.delete(key);
  try { return await ai.analyze({ key: CFG.aiKey, model: CFG.aiModel, url: CFG.aiUrl }, buf, MIMES[ext], opts, colorKeys); }
  catch (e) { console.error('AI:', e.message, e.detail || ''); throw new HttpError(502, e.message.startsWith('ai_') ? e.message : 'ai_upstream'); }
});

on('POST', '/api/admin/upload', async (req) => {
  const u = auth(req, true); can(u, 'upload');
  const buf = await readBody(req, 6 * 1024 * 1024);
  const ext = imageExt(buf);
  const name = Date.now().toString(36) + '-' + tok(6) + '.' + ext;
  fs.writeFileSync(path.join(CFG.uploadDir, name), buf);
  return { url: '/uploads/' + name };
});

/* Telegram bot webhook: /start → Mini App túymesi */
on('POST', '/api/bot/webhook', async (req) => {
  if (!CFG.webhookSecret || req.headers['x-telegram-bot-api-secret-token'] !== CFG.webhookSecret) throw new HttpError(403, 'forbidden');
  const upd = await json(req), m = upd.message;
  if (m && m.chat && typeof m.text === 'string' && m.text.startsWith('/start') && CFG.webappUrl) {
    await tg.sendMessage(CFG.botToken, m.chat.id, 'Mebel Studio — mebel dizaynı, 3D studiya hám baha esabı. / Mebel dizayni, 3D studiya va narx hisobi. / Дизайн мебели, 3D-студия и расчёт цены.',
      { reply_markup: { inline_keyboard: [[{ text: '🛋 Mebel Studio', web_app: { url: CFG.webappUrl } }]] } });
  }
  return { ok: true };
});

/* ---------- statik fayllar ---------- */
const PUB = path.join(__dirname, 'public');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon' };
const SEC = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'content-security-policy': "default-src 'self'; script-src 'self' https://telegram.org https://cdnjs.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self'; media-src 'self' blob: mediastream:; frame-ancestors 'self' https://web.telegram.org https://*.telegram.org"
};
function serveStatic(req, res, urlPath) {
  let base = PUB, rel = urlPath;
  if (urlPath.startsWith('/uploads/')) { base = CFG.uploadDir; rel = urlPath.slice(8); }
  let decoded;
  try { decoded = decodeURIComponent(rel); } catch { return send(res, 400, { error: 'bad_path' }); }
  const file = path.resolve(base, decoded.replace(/^[/\\\\]+/, ''));
  const relative = path.relative(path.resolve(base), file);
  if (relative === '..' || relative.startsWith('..' + path.sep) || path.isAbsolute(relative)) return send(res, 403, { error: 'forbidden' });
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    if (base !== PUB || path.extname(urlPath)) return send(res, 404, { error: 'not_found' });
    file = path.join(PUB, 'index.html');
  }
  const ext = path.extname(file);
  res.writeHead(200, Object.assign({ 'content-type': MIME[ext] || 'application/octet-stream', 'cache-control': ext === '.html' ? 'no-cache' : base === PUB ? 'public, max-age=300' : 'public, max-age=31536000, immutable' }, SEC));
  fs.createReadStream(file).pipe(res);
}

/* ---------- server ---------- */
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  // Forwarded headers are client-controlled unless a trusted proxy is explicitly configured.
  // TRUST_PROXY=1 bolsa (nginx artında), eń oń jaqtaǵı IP alınadı — onı nginx ózi qosadı, klient ózgerte almaydı.
  const xff = CFG.trustProxy ? String(req.headers['x-forwarded-for'] || '').split(',').map(x => x.trim()).filter(Boolean).pop() : '';
  const ip = String(xff || req.socket.remoteAddress || 'unknown');
  try {
    if (!url.pathname.startsWith('/api/')) {
      if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, { error: 'method' });
      return serveStatic(req, res, url.pathname === '/' ? '/index.html' : url.pathname);
    }
    limit(ip, 'api', 240);
    for (const r of routes) {
      if (r.method !== req.method) continue;
      const m = url.pathname.match(r.re); if (!m) continue;
      const out = await r.fn(req, { ip, p: m.groups || {}, q: url.searchParams });
      if (out && out.__raw) return send(res, 200, out.__raw, { 'cache-control': 'public, max-age=60' });
      return send(res, 200, out);
    }
    send(res, 404, { error: 'not_found' });
  } catch (e) {
    if (e instanceof HttpError) return send(res, e.status, { error: e.code });
    console.error(e);
    send(res, 500, { error: 'server_error' });
  }
});
if (require.main === module) server.listen(CFG.port, () => console.log(`Mebel Studio: http://localhost:${CFG.port}`));
module.exports = { server, db };
