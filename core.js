/* Mebel Studio — tiykar: jaǵday, API, tiller, marshrut, járdemshiler */
'use strict';
window.MS = window.MS || {};
(function (MS) {
const E = window.ENG;
const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const S = { lang: 'kaa', t: {}, content: null, user: null, token: store.get('ms_token', null), cfg: {}, cur: store.get('ms_cur', 'uzs'), tg: window.Telegram && window.Telegram.WebApp };
const t = (k, vars) => { let s = S.t[k] ?? k; if (vars) for (const [a, b] of Object.entries(vars)) s = s.split('{' + a + '}').join(b); return s; };
const tx = o => (o == null ? '' : typeof o === 'string' ? o : (o[S.lang] ?? o.kaa ?? ''));
const fmtN = n => Math.round(n).toLocaleString('ru-RU').replace(/[  ,]/g, ' ');
const usd = () => (S.content && (S.content.settings.find(s => s.key === 'prices') || {}).usd) || 12900;
function money(n) { if (S.cur === 'usd') return '$' + fmtN(n / usd()); return fmtN(Math.round(n / 1000) * 1000) + ' ' + t('uzs'); }
const unitPrice = n => (S.cur === 'usd' ? '$' + (n / usd()).toFixed(n / usd() < 10 ? 2 : 0) : fmtN(n) + ' ' + t('uzs'));
const imgOk = u => typeof u === 'string' && (/^\/uploads\/(p\/)?[\w.-]+$/.test(u) || /^https:\/\//.test(u));

async function api(method, path, body) {
  const h = { 'content-type': 'application/json' };
  if (S.token) h.authorization = 'Bearer ' + S.token;
  let r;
  try { r = await fetch(path, { method, headers: h, body: body === undefined ? undefined : (body instanceof Blob ? body : JSON.stringify(body)) }); }
  catch { throw new Error('net'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { if (r.status === 401) { S.user = null; } throw new Error(j.error || 'http_' + r.status); }
  return j;
}
function toast(msg) { const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = msg; document.body.appendChild(d); setTimeout(() => d.remove(), 2200); }
const errMsg = e => (e && e.message === 'net' ? t('err_net') : e && e.message === 'bad_phone' ? t('o_bad_phone') : t('err') + (e && e.message ? ' (' + e.message + ')' : ''));
function haptic(type) { try { S.tg && S.tg.HapticFeedback && S.tg.HapticFeedback.impactOccurred(type || 'light'); } catch {} }

/* tillerdi júklew */
async function loadLang(l) {
  if (!['kaa', 'uz', 'ru'].includes(l)) l = 'kaa';
  const r = await fetch('/i18n/' + l + '.json');
  S.t = await r.json(); S.lang = l; E.setLang(l); store.set('ms_lang', l);
  document.documentElement.lang = l === 'uz' ? 'uz' : l === 'ru' ? 'ru' : 'kaa';
  $$('#langs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === l));
}

/* kontent */
const C = coll => (S.content && S.content[coll]) || [];
const byKey = (coll, k) => C(coll).find(x => x.key === k);
function setting(k) { return byKey('settings', k) || {}; }
function applyContent() { E.setColors(C('colors')); const p = setting('prices'); E.setPrices({ pr: p.pr || {}, hw: p.hw || {} }); }

/* islew jobası (studiyadaǵı joyba) */
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const OPT0 = { bm: 'ldsp16', kd: 'aq', ft: 'mdf_p', fd: 'antracit', fin: 'mat', hand: 'skoba', cls: 'std', tt: 'top_kvars', td: 'mramor_aq', led: false };
function mkItem(t_, v, o, acc, name) { return { id: uid(), t: t_, name: name || E.tr('g_' + t_), v: Object.assign(E.defaults(t_), v || {}), o: Object.assign({}, OPT0, o || {}), acc: Object.assign({}, acc || {}), place: { wall: 'A', off: 0 } }; }
function autoPlace(p, it) { // jańa mebeldi A diywalında aldınǵısınıń janına qoyıw
  let end = 0; for (const x of p.items) { if (x === it || !x.place || x.place.wall !== 'A') continue; try { const b = E.bbox(E.gen(x).p); end = Math.max(end, (x.place.off || 0) + b[1] - b[0]); } catch {} }
  it.place = { wall: 'A', off: Math.round(end) }; return it; }
function blankProject() { return { id: null, name: t('p_default'), items: [], versions: [], roomId: null, opts: { delivery: true, km: 10, install: true }, cur: 0 }; }
let WP = store.get('ms_wp', null);
function wp() { if (!WP || !Array.isArray(WP.items)) WP = blankProject(); WP.items = WP.items.filter(i => E.GEN[i.t]); return WP; }
function saveWP() { store.set('ms_wp', WP); }
function setWP(p) { WP = p; saveWP(); }
function projectData(p) { const ph = p.photo && /^\/uploads\//.test(p.photo.src || '') ? p.photo : null; return { items: p.items, versions: p.versions || [], roomId: p.roomId || null, opts: p.opts || {}, photo: ph }; }

/* kórinis járdemshileri */
function thumbSVG(gens) { try { const g = gens && gens[0]; if (!g) return ''; const it = mkItem(g.t, g.v, g.o, g.acc); return E.drawSVG(E.gen(it), 'front', { dims: false }); } catch { return ''; } }
function visual(obj, gens) { if (obj && imgOk(obj.image)) return `<img src="${esc(obj.image)}" alt="" loading="lazy">`; return thumbSVG(gens) || `<div class="ph">${icon('image')}</div>`; }
const specCache = new Map();
function estimate(gens) {
  if (!gens || !gens.length) return null;
  const k = S.lang + JSON.stringify(gens);
  if (!specCache.has(k)) specCache.set(k, E.spec(gens.map(g => mkItem(g.t, g.v, g.o, g.acc)), {}));
  return specCache.get(k);
}
function hashStr(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }
// Material úlgileri: aǵash talshıǵı, mramor, shiyshe, metall, gezleme — prosedura menen sızıladı
function swatchSVG(hex, kind, seed) {
  const r = hashStr(String(seed || hex)), rnd = i => ((Math.sin(r + i * 12.9898) * 43758.5453) % 1 + 1) % 1;
  let inner = `<rect width="100" height="100" fill="${hex}"/>`;
  if (kind === 'wood') { for (let i = 0; i < 26; i++) { const x = rnd(i) * 100, a = .05 + rnd(i + 50) * .16; inner += `<path d="M${x} 0 C ${x + 6 * Math.sin(i)} 30, ${x - 5} 60, ${x + 3} 100" stroke="#3a220f" stroke-opacity="${a.toFixed(2)}" stroke-width="${(0.5 + rnd(i + 9) * 2).toFixed(1)}" fill="none"/>`; } }
  else if (kind === 'stone') { for (let i = 0; i < 6; i++) { const y = rnd(i) * 100; inner += `<path d="M0 ${y} C 30 ${y + 20 * rnd(i + 3) - 10}, 60 ${y - 15}, 100 ${y + 25 * rnd(i + 7) - 12}" stroke="${hex < '#888' ? '#ffffff' : '#555'}" stroke-opacity=".28" stroke-width="${(0.4 + rnd(i + 2) * 1.6).toFixed(1)}" fill="none"/>`; } }
  else if (kind === 'glass') inner += `<defs><linearGradient id="g${r}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".35"/></linearGradient></defs><rect width="100" height="100" fill="url(#g${r})"/>`;
  else if (kind === 'metal') { inner += `<defs><linearGradient id="m${r}" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".45" stop-color="#000" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity=".3"/></linearGradient></defs><rect width="100" height="100" fill="url(#m${r})"/>`; for (let i = 0; i < 40; i++) inner += `<line x1="0" x2="100" y1="${i * 2.5}" y2="${i * 2.5}" stroke="#fff" stroke-opacity=".06"/>`; }
  else if (kind === 'textile') { for (let i = 0; i < 25; i++) inner += `<line x1="${i * 4}" x2="${i * 4}" y1="0" y2="100" stroke="#000" stroke-opacity=".07"/><line y1="${i * 4}" y2="${i * 4}" x1="0" x2="100" stroke="#fff" stroke-opacity=".07"/>`; }
  else inner += `<rect width="100" height="100" fill="url(#s${r})"/><defs><linearGradient id="s${r}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#000" stop-opacity=".06"/></linearGradient></defs>`;
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${inner}</svg>`;
}
const ICONS = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', catalog: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  studio: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>', materials: '<rect x="3" y="4" width="18" height="5" rx="1"/><rect x="3" y="10" width="18" height="5" rx="1"/><rect x="3" y="16" width="18" height="4" rx="1"/>',
  planner: '<path d="M3 20h18M5 20V9l7-5 7 5v11"/><rect x="9" y="13" width="6" height="7"/>',
  projects: '<path d="M4 5h6l2 2h8v12H4z"/>', image: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/>',
  hinge: '<rect x="5" y="4" width="5" height="16" rx="1"/><rect x="14" y="4" width="5" height="16" rx="1"/><circle cx="12" cy="8" r="1.5"/><circle cx="12" cy="16" r="1.5"/>', drawer: '<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M3 12h18M10 8.5h4M10 15.5h4"/>',
  lift: '<rect x="3" y="12" width="18" height="8" rx="1.5"/><path d="M5 12l7-8 7 8M12 4v9"/>', handle: '<path d="M5 9h14M7 9v6M17 9v6"/>', acc: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M8 12h8"/>'
};
const icon = k => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${ICONS[k] || ''}</svg>`;
const chips = (list, cur, attr) => list.map(([v, l]) => `<button class="chip" ${attr}="${esc(v)}" aria-pressed="${String(v) === String(cur)}">${esc(l)}</button>`).join('');
const stackTable = (head, rows, cls) => `<div class="scroll"><table class="${cls || 'stack'}"><thead><tr>${head.map(h => `<th${h[1] ? ' class="r"' : ''}>${esc(h[0])}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td${head[i] && head[i][1] ? ' class="r"' : ''} data-l="${esc(head[i] ? head[i][0] : '')}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
function modal(html, onMount) {
  const m = document.createElement('div'); m.className = 'modal'; m.innerHTML = `<div class="card fade" role="dialog" aria-modal="true">${html}</div>`;
  m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-close]')) m.remove(); });
  document.body.appendChild(m); if (onMount) onMount(m.firstElementChild, () => m.remove()); return m;
}

/* marshrut */
const routes = [];
function route(re, fn, nav) { routes.push({ re, fn, nav }); }
const NAV = [['#/', 'home', 'nav_home'], ['#/catalog', 'catalog', 'nav_catalog'], ['#/studio', 'studio', 'nav_studio'], ['#/planner', 'planner', 'nav_planner'], ['#/projects', 'projects', 'nav_projects']];
const MENU = [['#/', 'nav_home'], ['#/catalog', 'nav_catalog'], ['#/styles', 'nav_styles'], ['#/studio', 'nav_studio'], ['#/planner', 'nav_planner'], ['#/photo', 'nav_photo'], ['#/materials', 'nav_materials'], ['#/colors', 'nav_colors'], ['#/hardware', 'nav_hardware'], ['#/making', 'nav_making'], ['#/guide', 'nav_guide'], ['#/measure', 'nav_measure'], ['#/calc', 'nav_calc'], ['#/projects', 'nav_projects'], ['#/order', 'nav_order'], ['#/about', 'nav_about'], ['#/contact', 'nav_contact']];
function shell() {
  const h = location.hash || '#/';
  $('#bnav').innerHTML = NAV.map(([href, ic, k]) => `<a href="${href}" class="${(href === '#/' ? h === '#/' : h.startsWith(href)) ? 'on' : ''}">${icon(ic)}<span>${esc(t(k))}</span></a>`).join('');
  const admin = S.user && (S.user.role === 'admin' || S.user.role === 'manager');
  $('#drawerNav').innerHTML = `<div class="who"><b>${esc(S.user ? S.user.name || S.user.username || '—' : t('guest'))}</b><br><small>${S.user ? esc(t('r_' + S.user.role)) : ''}</small></div>` +
    MENU.map(([href, k]) => `<a href="${href}" class="${h === href ? 'on' : ''}">${esc(t(k))}</a>`).join('') + (admin ? `<a href="#/admin">${esc(t('nav_admin'))}</a>` : '') +
    (!S.user && S.cfg.devLogin ? `<button id="devLogin" style="margin-top:12px">${esc(t('dev_login'))}</button>` : '') + (S.user && !S.tg?.initData ? `<button id="logoutBtn" style="margin-top:12px">${esc(t('logout'))}</button>` : '');
  const dl = $('#devLogin'); if (dl) dl.onclick = async () => { try { const r = await api('POST', '/api/auth/dev', { id: 'browser', name: 'Test', role: 'admin' }); S.token = r.token; S.user = r.user; store.set('ms_token', r.token); closeDrawer(); render(); } catch (e) { toast(errMsg(e)); } };
  const lo = $('#logoutBtn'); if (lo) lo.onclick = async () => { try { await api('POST', '/api/logout'); } catch {} S.token = null; S.user = null; store.set('ms_token', null); closeDrawer(); render(); };
  $('#brandName').textContent = setting('company').name || t('app');
}
function closeDrawer() { $('#drawer').classList.remove('open'); }
let cleanup = null;
async function render() {
  if (cleanup) { try { cleanup(); } catch {} cleanup = null; }
  const h = (location.hash || '#/').slice(1) || '/';
  shell(); closeDrawer();
  const main = $('#main');
  for (const r of routes) {
    const m = h.match(r.re); if (!m) continue;
    main.innerHTML = '';
    try { const c = await r.fn(main, m.slice(1).map(decodeURIComponent)); if (typeof c === 'function') cleanup = c; }
    catch (e) { console.error(e); main.innerHTML = `<p class="err">${esc(errMsg(e))}</p>`; }
    main.classList.remove('fade'); void main.offsetWidth; main.classList.add('fade');
    if (S.tg && S.tg.BackButton) { try { h === '/' ? S.tg.BackButton.hide() : S.tg.BackButton.show(); } catch {} }
    window.scrollTo(0, 0); return;
  }
  main.innerHTML = `<p class="note">404</p>`;
}
const needLogin = el => { el.innerHTML = `<div class="card"><h2>${esc(t('login'))}</h2><p>${esc(t('need_login'))}</p></div>`; };

Object.assign(MS, { E, $, $$, esc, store, S, t, tx, money, unitPrice, fmtN, usd, imgOk, api, toast, errMsg, haptic, loadLang, C, byKey, setting, applyContent, mkItem, autoPlace, blankProject, wp, saveWP, setWP, projectData,
  thumbSVG, visual, estimate, swatchSVG, icon, chips, stackTable, modal, route, render, shell, closeDrawer, needLogin, OPT0, uid, specCache });
})(window.MS);
