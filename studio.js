/* Mebel Studio — 3D studiya, bólme planı, ólshew quralı, baha kalkulyatorı */
'use strict';
(function (MS) {
const { E, $, $$, esc, S, t, tx, money, unitPrice, C, byKey, mkItem, wp, saveWP, setWP, toast, api, errMsg, chips, stackTable, modal, route, store, haptic, projectData } = MS;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ===== 3D kóriwshi ===== */
function Viewer(stage) {
  const THREE = window.THREE; if (!THREE) return null;
  const R = new THREE.WebGLRenderer({ antialias: true, alpha: true }); R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; stage.prepend(R.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1, .05, 80), lineM = new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: .2 });
  scene.add(new THREE.HemisphereLight(0xfff7ee, 0x8a7a6a, .8)); const sun = new THREE.DirectionalLight(0xffffff, .7); sun.position.set(2.5, 4.5, 4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -2 }); scene.add(sun);
  const plane = (w, h, c) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ color: c, roughness: 1 }));
  const floor = plane(24, 24, 0xcdbca6); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const wB = plane(24, 8, 0xece6dd); wB.position.y = 4; wB.receiveShadow = true; scene.add(wB);
  const wL = plane(24, 8, 0xe4ddd2); wL.rotation.y = Math.PI / 2; wL.position.y = 4; wL.receiveShadow = true; scene.add(wL);
  const wR = plane(24, 8, 0xe4ddd2); wR.rotation.y = -Math.PI / 2; wR.position.y = 4; wR.receiveShadow = true; scene.add(wR);
  let grp = new THREE.Group(); scene.add(grp);
  const sph = { t: -.55, p: 1.2, z: 1 }, tgt = { y: 1, z: .3, r: 4 }, cache = {};
  function wood(hex) { const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d'); g.fillStyle = hex; g.fillRect(0, 0, 256, 512); for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(60,35,15,${Math.random() * .18})`; g.lineWidth = Math.random() * 3 + .5; g.beginPath(); const x = Math.random() * 256; g.moveTo(x, 0); for (let y = 0; y <= 512; y += 32) g.lineTo(x + Math.sin(y / 60 + i) * 6, y); g.stroke(); } const tx_ = new THREE.CanvasTexture(c); tx_.wrapS = tx_.wrapT = THREE.RepeatWrapping; return tx_; }
  function M(hex, o) { o = o || {}; const k = hex + JSON.stringify(o); if (cache[k]) return cache[k];
    if (o.basic) return cache[k] = new THREE.MeshBasicMaterial({ color: hex });
    return cache[k] = new THREE.MeshStandardMaterial({ color: o.wood ? 0xffffff : hex, map: o.wood ? wood(hex) : null, roughness: o.r ?? .6, metalness: o.m ?? 0, transparent: !!o.op, opacity: o.op || 1 }); }
  function matFor(p, it) {
    const o = it.o, fin = byKey('finishes', o.fin) || { rough: .6, metal: 0 };
    if (p.r === 'k' || p.r === 'd') { const c = E.col(o.kd); return M(c.hex, { wood: c.wood }); }
    if (p.r === 'f') { if (o.ft === 'shiyshe') return M('#cfe6ea', { r: .05, m: .2, op: .45 }); const c = E.col(o.fd); return M(c.hex, { wood: c.wood, r: o.ft === 'akril' ? .1 : fin.rough, m: fin.metal }); }
    if (p.r === 'b') return M('#ecebe8'); if (p.r === 'm') return M('#dbe9ee', { r: .04, m: .9 }); if (p.r === 'g') return M('#d7ecef', { r: .05, op: .4 });
    if (p.r === 'u') return M('#cbbfae', { r: .95 }); if (p.r === 'kr' || p.r === 'top') { const c = E.col(o.td); return M(c.hex, { wood: c.wood, r: .3 }); }
    if (p.led) return M(p.col || '#fff3c4', { basic: 1 });
    return M(p.col || '#999999', p.metal ? { m: .85, r: .3 } : {});
  }
  function box(sx, sy, sz, cx, cy, cz, m, edges, cyl) {
    const geo = cyl ? new THREE.CylinderGeometry(sx / 2000, sx / 2000, sy / 1000, 48) : new THREE.BoxGeometry(sx / 1000, sy / 1000, sz / 1000), b = new THREE.Mesh(geo, m);
    b.position.set(cx / 1000, cy / 1000, cz / 1000); b.castShadow = b.receiveShadow = !m.transparent; grp.add(b);
    if (edges && !cyl) { const l = new THREE.LineSegments(new THREE.EdgesGeometry(geo), lineM); l.position.copy(b.position); grp.add(l); } }
  function handle(p, it) {
    const ty = it.o.hand; if (ty === 'push' || !p.hd) return; const fn = p.fn || 'z', ax = fn[0], neg = fn[1] === 'n', sg = neg ? -1 : 1;
    const face = ax === 'z' ? (neg ? p.z : p.z + p.sz) : (neg ? p.x : p.x + p.sx), hm = M(ty === 'teri' ? '#5a3b28' : '#b9b9b9', ty === 'teri' ? { r: .8 } : { m: .9, r: .28 });
    const o = p.hd.o, along = o === 'v' ? 'y' : ax === 'z' ? 'x' : 'z', C3 = off => (ax === 'z' ? { x: p.hd.x, y: p.hd.y, z: face + sg * off } : { x: face + sg * off, y: p.hd.y, z: p.hd.z });
    const Sz = (len, th, dep) => { const s = { x: th, y: th, z: th }; s[along] = len; s[ax] = dep; return s; };
    if (ty === 'knopka') { const s = new THREE.Mesh(new THREE.SphereGeometry(.016, 16, 12), hm), c = C3(18); s.position.set(c.x / 1000, c.y / 1000, c.z / 1000); grp.add(s); return; }
    if (ty === 'gola' || ty === 'jpull') { const len = o === 'h' ? (along === 'x' ? p.sx : p.sz) * .94 : Math.min(p.sy * .6, 800), s = Sz(len, 16, 14), c = C3(7); box(s.x, s.y, s.z, c.x, c.y, c.z, hm); return; }
    const s = Sz(ty === 'teri' ? 110 : 128, ty === 'teri' ? 22 : 12, ty === 'teri' ? 4 : 12), c = C3(ty === 'teri' ? 20 : 32); box(s.x, s.y, s.z, c.x, c.y, c.z, hm);
    if (ty !== 'teri') for (const d of [-58, 58]) { const q = C3(16); q[along] += d; const ss = Sz(12, 12, 30); box(ss.x, ss.y, ss.z, q.x, q.y, q.z, hm); } }
  function build(it, g, hideF) {
    scene.remove(grp); grp = new THREE.Group();
    const b = E.bbox(g.p);
    for (const p of g.p) { if (hideF && p.front) continue; box(p.sx, p.sy, p.sz, p.x + p.sx / 2, p.y + p.sy / 2, p.z + p.sz / 2, matFor(p, it), p.r !== 'v', p.cyl); if (!hideF) handle(p, it); }
    const ox = -(b[0] + b[1]) / 2000, oz = -b[4] / 1000; grp.position.set(ox, 0, oz); scene.add(grp);
    const walls = g.walls || ['back']; wB.position.z = -.008; wL.visible = walls.includes('left'); wR.visible = walls.includes('right');
    wL.position.x = ox + b[0] / 1000 - .008; wR.position.x = ox + b[1] / 1000 + .008;
    tgt.y = b[3] / 2000; tgt.z = (b[5] - b[4]) / 2000; tgt.r = Math.max(b[1] - b[0], b[3], b[5] - b[4]) / 1000 * 1.75 + .6; }
  let drag = null, raf = 0, alive = true;
  stage.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; drag = { x: e.clientX, y: e.clientY }; try { stage.setPointerCapture(e.pointerId); } catch {} });
  stage.addEventListener('pointermove', e => { if (!drag) return; sph.t = clamp(sph.t - (e.clientX - drag.x) * .008, -1.5, 1.5); sph.p = clamp(sph.p - (e.clientY - drag.y) * .006, .35, 1.55); drag = { x: e.clientX, y: e.clientY }; });
  const up = () => (drag = null); stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  stage.addEventListener('wheel', e => { e.preventDefault(); sph.z = clamp(sph.z * (1 + e.deltaY * .001), .35, 2.5); }, { passive: false });
  function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w) return; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  const ro = new ResizeObserver(resize); ro.observe(stage);
  (function loop() { if (!alive) return; raf = requestAnimationFrame(loop); if (!stage.isConnected || stage.offsetParent === null) return; const d = tgt.r * sph.z; cam.position.set(Math.sin(sph.t) * Math.sin(sph.p) * d, tgt.y + Math.cos(sph.p) * d, tgt.z + Math.cos(sph.t) * Math.sin(sph.p) * d); cam.lookAt(0, tgt.y, tgt.z); R.render(scene, cam); })();
  return { build, resize, cam: v => { sph.t = v === 'front' ? 0 : -.55; sph.p = v === 'front' ? 1.5 : 1.2; sph.z = 1; }, dispose() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); R.dispose(); } };
}

/* ===== Bólme planı ===== */
const WALLS = ['A', 'B', 'C', 'D'];
const wallLen = (room, w) => (w === 'A' || w === 'C' ? room.L : room.W);
function toPlan(room, w, off, x, z) { // jergilikli (x boyı, z tereńlik) → plan koordinatası
  const L = room.L, W = room.W;
  if (w === 'A') return [off + x, z]; if (w === 'B') return [L - z, off + x]; if (w === 'C') return [L - off - x, W - z]; return [z, W - off - x];
}
function openRect(room, o) { // ashıqlıqtıń plandaǵı ornı (diywal boyı)
  const a = toPlan(room, o.wall, o.pos, 0, 0), b = toPlan(room, o.wall, o.pos, o.w, 0); return [a, b];
}
function footprints(room, items) {
  const out = [];
  for (const it of items) { const g = E.gen(it), pl = it.place || { wall: 'A', off: 0 }, b = E.bbox(g.p);
    const rects = g.p.filter(p => p.r !== 'v' && p.y < 1300).map(p => { const a = toPlan(room, pl.wall, pl.off, p.x - b[0], p.z - b[4]), c = toPlan(room, pl.wall, pl.off, p.x + p.sx - b[0], p.z + p.sz - b[4]); return [Math.min(a[0], c[0]), Math.min(a[1], c[1]), Math.abs(c[0] - a[0]), Math.abs(c[1] - a[1])]; });
    out.push({ it, rects, len: b[1] - b[0], hgt: b[3], pl }); }
  return out;
}
function planCheck(room, items) {
  const warn = [];
  for (const f of footprints(room, items)) {
    if (f.pl.off < 0 || f.pl.off + f.len > wallLen(room, f.pl.wall) + 1) warn.push(f.it.name + ': ' + t('plan_out'));
    for (const o of room.open || []) { if (o.wall !== f.pl.wall || !['door', 'window'].includes(o.type)) continue;
      const overlap = o.pos < f.pl.off + f.len && o.pos + o.w > f.pl.off, high = o.type === 'door' || f.hgt > o.elev;
      if (overlap && high) warn.push(f.it.name + ': ' + t('plan_warn', { what: t(o.type === 'door' ? 'o_door' : 'o_window').toLowerCase() })); } }
  return warn;
}
function roomSVG(room, items) {
  const L = room.L, W = room.W, m = 520, th = 120, fs = Math.max(L, W) / 26;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-m} ${-m} ${L + 2 * m} ${W + 2 * m}" font-family="Arial,sans-serif" role="img">`;
  s += `<rect x="${-th}" y="${-th}" width="${L + 2 * th}" height="${W + 2 * th}" fill="#3a3a38"/><rect x="0" y="0" width="${L}" height="${W}" fill="#f8f5f0"/>`;
  for (let x = 500; x < L; x += 500) s += `<line x1="${x}" x2="${x}" y1="0" y2="${W}" stroke="#0000000d"/>`; for (let y = 500; y < W; y += 500) s += `<line y1="${y}" y2="${y}" x1="0" x2="${L}" stroke="#0000000d"/>`;
  if (items && items.length) for (const f of footprints(room, items)) { for (const r of f.rects) s += `<rect x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}" fill="#b98a5b" fill-opacity=".35" stroke="#7a5236" stroke-width="6"/>`;
    const xs = f.rects.flatMap(r => [r[0], r[0] + r[2]]), ys = f.rects.flatMap(r => [r[1], r[1] + r[3]]); if (xs.length) s += `<text x="${(Math.min(...xs) + Math.max(...xs)) / 2}" y="${(Math.min(...ys) + Math.max(...ys)) / 2}" font-size="${fs * .8}" text-anchor="middle" fill="#3a220f">${esc(f.it.name.slice(0, 26))}</text>`; }
  for (const o of room.open || []) { const [a, b] = openRect(room, o), horiz = o.wall === 'A' || o.wall === 'C', inward = { A: 1, C: -1, B: -1, D: 1 }[o.wall];
    if (o.type === 'door') { s += horiz ? `<rect x="${Math.min(a[0], b[0])}" y="${a[1] - th / 2 - (o.wall === 'C' ? -th / 2 : th / 2)}" width="${Math.abs(b[0] - a[0])}" height="${th}" fill="#f8f5f0"/>` : `<rect y="${Math.min(a[1], b[1])}" x="${a[0] - th / 2 - (o.wall === 'B' ? -th / 2 : th / 2)}" height="${Math.abs(b[1] - a[1])}" width="${th}" fill="#f8f5f0"/>`;
      const r = o.w; s += horiz ? `<path d="M${a[0]} ${a[1]} L${a[0]} ${a[1] + inward * r} A${r} ${r} 0 0 ${o.wall === 'A' ? 0 : 0} ${b[0]} ${b[1]}" fill="none" stroke="#9c7a4f" stroke-width="8"/>` : `<path d="M${a[0]} ${a[1]} L${a[0] + inward * r} ${a[1]} A${r} ${r} 0 0 0 ${b[0]} ${b[1]}" fill="none" stroke="#9c7a4f" stroke-width="8"/>`; }
    else if (o.type === 'window') { s += horiz ? `<rect x="${Math.min(a[0], b[0])}" y="${(o.wall === 'A' ? -th : 0)}" width="${Math.abs(b[0] - a[0])}" height="${th}" fill="#dcecf1" stroke="#5f8794" stroke-width="8"/>` : `<rect y="${Math.min(a[1], b[1])}" x="${(o.wall === 'D' ? -th : L)}" height="${Math.abs(b[1] - a[1])}" width="${th}" fill="#dcecf1" stroke="#5f8794" stroke-width="8"/>`; }
    else { const cx = (a[0] + b[0]) / 2 + (horiz ? 0 : inward * 60), cy = (a[1] + b[1]) / 2 + (horiz ? inward * 60 : 0), col = o.type === 'socket' ? '#c4532d' : o.type === 'gas' ? '#d4a017' : '#2f7fb5'; s += `<circle cx="${cx}" cy="${cy}" r="${fs * .45}" fill="${col}"/><text x="${cx}" y="${cy + fs * .2}" font-size="${fs * .55}" text-anchor="middle" fill="#fff">${o.type === 'socket' ? 'R' : o.type === 'gas' ? 'G' : 'S'}</text>`; } }
  const lab = (x, y, w) => `<text x="${x}" y="${y}" font-size="${fs * 1.1}" font-weight="700" text-anchor="middle" fill="#9c7a4f">${w}</text>`;
  s += lab(L / 2, -th - fs * .6, 'A') + lab(L + th + fs * .9, W / 2, 'B') + lab(L / 2, W + th + fs * 1.4, 'C') + lab(-th - fs * .9, W / 2, 'D');
  s += `<g stroke="#555" stroke-width="5"><line x1="0" x2="${L}" y1="${-th - fs * 2.6}" y2="${-th - fs * 2.6}"/><line x1="${L + th + fs * 2.6}" x2="${L + th + fs * 2.6}" y1="0" y2="${W}"/></g>`;
  s += `<text x="${L / 2}" y="${-th - fs * 3}" font-size="${fs}" text-anchor="middle" fill="#333">${Math.round(L)}</text><text transform="translate(${L + th + fs * 2.2} ${W / 2}) rotate(90)" font-size="${fs}" text-anchor="middle" fill="#333">${Math.round(W)}</text>`;
  return s + '</svg>';
}
function wallSVG(room, w, items) {
  const len = wallLen(room, w), H = room.H || 2700, fs = Math.max(len, H) / 28;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-fs * 3} ${-fs * 2} ${len + fs * 6} ${H + fs * 5}" font-family="Arial,sans-serif" role="img"><rect x="0" y="0" width="${len}" height="${H}" fill="#f8f5f0" stroke="#333" stroke-width="${fs / 6}"/>`;
  for (const it of items.filter(i => (i.place || {}).wall === w)) { const g = E.gen(it), b = E.bbox(g.p), off = it.place.off || 0;
    for (const p of g.p.filter(p => p.r !== 'v' && !p.fn).sort((a, c) => a.z - c.z)) s += `<rect x="${off + p.x - b[0]}" y="${H - p.y - p.sy}" width="${p.sx}" height="${p.sy}" fill="${p.front ? '#e6d6bf' : '#fff'}" stroke="#555" stroke-width="${fs / 14}"/>`; }
  for (const o of (room.open || []).filter(o => o.wall === w)) { const col = o.type === 'window' ? '#5f8794' : o.type === 'door' ? '#9c7a4f' : o.type === 'socket' ? '#c4532d' : o.type === 'gas' ? '#d4a017' : '#2f7fb5';
    s += `<rect x="${o.pos}" y="${H - o.elev - o.h}" width="${o.w}" height="${o.h}" fill="${col}" fill-opacity=".18" stroke="${col}" stroke-width="${fs / 8}"/>`; }
  s += `<text x="${len / 2}" y="${H + fs * 1.6}" font-size="${fs}" text-anchor="middle" fill="#333">${w} · ${Math.round(len)} × ${Math.round(H)}</text>`;
  return s + '</svg>';
}
MS.roomSVG = roomSVG; MS.wallSVG = wallSVG; MS.planCheck = planCheck;

/* ===== Bólmeler (server yamasa qurılma) ===== */
async function listRooms() { if (S.user) { try { return await api('GET', '/api/rooms'); } catch {} } return store.get('ms_rooms', []); }
MS.listRooms = listRooms;

/* ===== Studiya ===== */
const STYLE_PRESETS = () => C('styles').map(s => { const it = C('items').find(i => i.style === s.key && i.gen); return it ? [s.key, tx(s.name), it.gen[0].o] : null; }).filter(Boolean);
route(/^\/studio$/, async (el) => {
  const P = wp(); let view = 'v3d', hideF = false, viewer = null, rooms = [];
  const it = () => P.items[clamp(P.cur, 0, P.items.length - 1)];
  el.innerHTML = `<div class="row sp"><input id="pname" type="text" maxlength="80" style="max-width:340px;font-weight:700" aria-label="${esc(t('project'))}">
   <div class="row"><button id="saveP" class="pri">${esc(t('save'))}</button><button id="saveV">${esc(t('save_version'))}</button><a class="btn" href="#/photo">${esc(t('nav_photo'))}</a><a class="btn" href="#/order">${esc(t('quote'))}</a></div></div>
   <p class="note" id="pnote"></p>
   <div class="pitems" id="pitems" style="margin:10px 0"></div><div id="body"></div>`;
  const pn = $('#pname'); pn.value = P.name; pn.oninput = () => { P.name = pn.value.slice(0, 80) || t('p_default'); saveWP(); };
  $('#pnote').textContent = P.id ? '' : t('unsaved');
  $('#saveP').onclick = async () => { if (!S.user) { toast(t('need_login')); return; }
    try { const body = { name: P.name, data: projectData(P) }; const r = P.id ? await api('PUT', '/api/projects/' + P.id, body) : await api('POST', '/api/projects', body); P.id = r.id; saveWP(); $('#pnote').textContent = ''; toast(t('saved')); haptic(); } catch (e) { toast(errMsg(e)); } };
  $('#saveV').onclick = () => { if (!P.items.length) return; const sp = E.spec(P.items, P.opts); P.versions = (P.versions || []).slice(-19); P.versions.push({ name: t('versions') + ' ' + (P.versions.length + 1), date: new Date().toISOString(), items: JSON.parse(JSON.stringify(P.items)), total: sp.total }); saveWP(); drawVersions(); toast(t('saved')); };
  rooms = await listRooms();
  function drawItems() {
    $('#pitems').innerHTML = P.items.map((x, i) => `<div class="pitem${i === P.cur ? ' on' : ''}"><b data-s="${i}">${esc(x.name)}</b><button data-dup="${i}" aria-label="${esc(t('duplicate'))}" title="${esc(t('duplicate'))}">⧉</button><button data-d="${i}" aria-label="${esc(t('delete'))}">✕</button></div>`).join('') + `<button class="pri sm" id="addI" style="flex:none">${esc(t('add_item'))}</button>`;
    $('#addI').onclick = addDialog;
  }
  $('#pitems').onclick = e => { const s = e.target.closest('[data-s]'), d = e.target.closest('[data-d]'), du = e.target.closest('[data-dup]');
    if (s) { P.cur = +s.dataset.s; saveWP(); all(); } if (d) { P.items.splice(+d.dataset.d, 1); P.cur = Math.max(0, Math.min(P.cur, P.items.length - 1)); saveWP(); all(); }
    if (du) { const c = JSON.parse(JSON.stringify(P.items[+du.dataset.dup])); c.id = MS.uid(); c.name += ' 2'; P.items.splice(+du.dataset.dup + 1, 0, c); P.cur = +du.dataset.dup + 1; saveWP(); all(); } };
  function addDialog() {
    const cats = E.CATS; modal(`<div class="row sp"><h2>${esc(t('types'))}</h2><button data-close class="sm">${esc(t('close'))}</button></div><p class="note">${esc(t('catalog_pick'))} · <a href="#/catalog" data-close>${esc(t('nav_catalog'))}</a></p>` +
      cats.map(c => { const ks = Object.keys(E.GEN).filter(k => E.GEN[k].c === c); return ks.length ? `<h3 style="margin-top:14px">${esc(tx((byKey('categories', c) || {}).name) || c)}</h3><div class="grid">${ks.map(k => `<button class="card icard" data-k="${k}" style="border-radius:14px;white-space:normal;text-align:left"><div class="thumb">${E.drawSVG(E.gen(mkItem(k)), 'front', { dims: false })}</div><span class="nm">${esc(E.tr('g_' + k))}</span></button>`).join('')}</div>` : ''; }).join(''),
      (card, close) => { card.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; P.items.push(MS.autoPlace(P, mkItem(b.dataset.k))); P.cur = P.items.length - 1; saveWP(); close(); all(); }); });
  }
  function drawVersions() {
    const v = $('#vers'); if (!v) return;
    v.innerHTML = (P.versions || []).length ? P.versions.map((x, i) => `<div class="admin-row"><div><b>${esc(x.name)}</b><br><small>${new Date(x.date).toLocaleString()} · ${money(x.total || 0)}</small></div><div class="row"><button class="sm" data-rv="${i}">${esc(t('restore'))}</button><button class="sm" data-xv="${i}" aria-label="${esc(t('delete'))}">✕</button></div></div>`).join('') : `<p class="note">${esc(t('no_versions'))}</p>`;
  }
  function editor() {
    const x = it(), G = E.GEN[x.t], o = x.o, cl = C('colors');
    const sw = (key, list) => list.map(c => `<button class="sw" data-o="${key}" data-v="${c.key}" aria-pressed="${o[key] === c.key}" title="${esc(tx(c.name))}" aria-label="${esc(tx(c.name))}" style="background:${esc(c.hex)}"></button>`).join('');
    const ch = (key, list) => `<div class="chips">${list.map(([v, l]) => `<button class="chip" data-o="${key}" data-v="${v}" aria-pressed="${String(o[key]) === String(v)}">${esc(l)}</button>`).join('')}</div>`;
    const accKeys = Object.keys(E.HW).filter(k => E.HW[k][3]);
    let h = `<label for="iname">${esc(t('name'))}</label><input id="iname" type="text" maxlength="60" value="${esc(x.name)}"><p class="note" style="margin:6px 0 0">${esc(E.tr('g_' + x.t))}</p>
     <details class="box"><summary>${esc(t('style_preset'))}</summary><div class="chips" style="padding-bottom:12px">${STYLE_PRESETS().map(([k, n]) => `<button class="chip" data-st="${k}">${esc(n)}</button>`).join('')}</div></details>
     <h3 style="margin-top:14px">${esc(t('dims_struct'))}</h3><div class="prm">`;
    for (const p of G.p) {
      if (p.t === 'n') h += `<div><label for="p_${p.k}">${esc(E.tr(p.l))}${p.s === 1 ? '' : ', mm'}</label><input type="number" inputmode="numeric" id="p_${p.k}" data-p="${p.k}" min="${p.min}" max="${p.max}" step="${p.s}" value="${x.v[p.k]}"></div>`;
      else if (p.t === 's') h += `<div><label for="p_${p.k}">${esc(E.tr(p.l))}</label><select id="p_${p.k}" data-p="${p.k}">${p.opt.map(([v, l]) => `<option value="${v}"${x.v[p.k] === v ? ' selected' : ''}>${esc(E.tr(l))}</option>`).join('')}</select></div>`;
      else h += `<div><label class="tg-row"><input type="checkbox" data-p="${p.k}"${x.v[p.k] ? ' checked' : ''}>${esc(E.tr(p.l))}</label></div>`;
    }
    h += `</div><h3 style="margin-top:16px">${esc(t('materials'))}</h3>
     <label>${esc(t('board'))}</label>${ch('bm', Object.keys(E.BOARDS).map(k => [k, E.tr('b_' + k)]))}
     <label>${esc(t('korpus_color'))}</label><div class="chips">${sw('kd', cl)}</div>
     <label>${esc(t('facade'))}</label>${ch('ft', E.FACADES.map(k => [k, E.tr('f_' + k)]))}
     <label>${esc(t('facade_color'))}</label><div class="chips">${sw('fd', cl)}</div>
     <label>${esc(t('finish'))}</label>${ch('fin', C('finishes').map(f => [f.key, tx(f.name)]))}
     <label>${esc(t('handle'))}</label>${ch('hand', E.HANDLES.map(k => [k, t('h_' + k)]))}
     <label>${esc(t('hw_class'))}</label>${ch('cls', E.CLASSES.map(k => [k, t('c_' + k)]))}
     ${G.top || x.v.top !== undefined ? `<label>${esc(t('top'))}</label>${ch('tt', E.TOPS.map(k => [k, E.tr(k)]))}<label>${esc(t('top_color'))}</label><div class="chips">${sw('td', cl)}</div>` : `<label>${esc(t('top_color'))} (${esc(E.tr('m_kera'))})</label><div class="chips">${sw('td', cl.filter(c => c.group === 'stone'))}</div>`}
     <label class="tg-row"><input type="checkbox" id="led"${o.led ? ' checked' : ''}>${esc(t('led'))}</label>
     <details class="box"><summary>${esc(t('accessories'))}</summary><div class="prm" style="padding-bottom:12px">${accKeys.map(k => `<div><label for="a_${k}">${esc(E.tr('h_' + k))}</label><input type="number" min="0" max="20" id="a_${k}" data-a="${k}" value="${x.acc[k] || 0}"></div>`).join('')}</div></details>
     <details class="box"><summary>${esc(t('placement'))}</summary><div class="prm" style="padding-bottom:12px"><div><label for="pw">${esc(t('wall'))}</label><select id="pw">${WALLS.map(w => `<option value="${w}"${(x.place || {}).wall === w ? ' selected' : ''}>${esc(t('w_' + w))}</option>`).join('')}</select></div><div><label for="po">${esc(t('offset'))}</label><input type="number" id="po" min="0" step="10" value="${(x.place || {}).off || 0}"></div></div></details>
     <details class="box"><summary>${esc(t('versions'))}</summary><div id="vers" style="padding-bottom:12px"></div></details>`;
    $('#ed').innerHTML = h;
    const ed = $('#ed');
    $('#iname').oninput = e => { x.name = e.target.value.slice(0, 60) || E.tr('g_' + x.t); saveWP(); drawItems(); };
    ed.querySelectorAll('[data-p]').forEach(inp => inp.onchange = () => { const p = G.p.find(q => q.k === inp.dataset.p); let v = p.t === 'b' ? inp.checked : p.t === 's' ? inp.value : clamp(Math.round(+inp.value || p.d), p.min, p.max); if (p.t === 'n') inp.value = v; x.v[p.k] = v; saveWP(); update(); });
    ed.querySelectorAll('[data-a]').forEach(inp => inp.onchange = () => { const v = clamp(Math.round(+inp.value || 0), 0, 20); inp.value = v; if (v) x.acc[inp.dataset.a] = v; else delete x.acc[inp.dataset.a]; saveWP(); update(); });
    ed.onclick = e => { const b = e.target.closest('[data-o]'); if (b) { o[b.dataset.o] = b.dataset.v; ed.querySelectorAll(`[data-o="${b.dataset.o}"]`).forEach(z => z.setAttribute('aria-pressed', z === b)); saveWP(); update(); return; }
      const st = e.target.closest('[data-st]'); if (st) { const pr = STYLE_PRESETS().find(s => s[0] === st.dataset.st); if (pr) { Object.assign(o, pr[2]); saveWP(); editor(); update(); } return; }
      const rv = e.target.closest('[data-rv]'); if (rv) { P.items = JSON.parse(JSON.stringify(P.versions[+rv.dataset.rv].items)); P.cur = 0; saveWP(); all(); return; }
      const xv = e.target.closest('[data-xv]'); if (xv) { P.versions.splice(+xv.dataset.xv, 1); saveWP(); drawVersions(); } };
    $('#led').onchange = e => { o.led = e.target.checked; saveWP(); update(); };
    $('#pw').onchange = e => { x.place = x.place || {}; x.place.wall = e.target.value; saveWP(); update(); };
    $('#po').onchange = e => { x.place = x.place || {}; x.place.off = Math.max(0, Math.round(+e.target.value || 0)); saveWP(); update(); };
    drawVersions();
  }
  function sheetsHTML(sp) { let h = ''; for (const g of sp.sheets) { g.r.sheets.forEach((s, i) => { h += `<figure><figcaption><span>${esc(g.mat)} · ${i + 1}/${g.r.sheets.length}</span><span>${Math.round(s.use * 100)}%</span></figcaption>${E.sheetSVG(s, g.c)}</figure>`; }); if (g.r.over.length) h += `<figure><figcaption>${esc(g.mat)}</figcaption><p class="err">${g.r.over.length} ${esc(t('oversize'))}</p></figure>`; } return h || `<p class="note">${esc(t('no_sheets'))}</p>`; }
  MS.sheetsHTML = sheetsHTML;
  let G1 = null, SP1 = null;
  function update() {
    const x = it(); G1 = E.gen(x); SP1 = E.spec([x], {});
    if (viewer) viewer.build(x, G1, hideF);
    if (view === 'vdwg') { const pl = (G1.walls || []).length > 1 || /^asuy_(L|U|G|par|ada|yar)$/.test(x.t); $('#vdwg').innerHTML = `<div class="dwg">${[['front', 'v_front'], ['inner', 'v_inner'], [pl ? 'plan' : 'side', pl ? 'v_plan' : 'v_side']].map(([v, c]) => `<figure><figcaption>${esc(t(c))}</figcaption>${E.drawSVG(G1, v)}</figure>`).join('')}<figure><figcaption>${esc(t('v_exploded'))}</figcaption>${E.explodedSVG(G1)}</figure></div><p class="note">${esc(t('dims_note'))}</p>`; }
    if (view === 'vcut') { const kr = e => [e[0] || e[1] ? `2mm: ${e[0] ? 'U' + e[0] : ''}${e[1] ? ' Q' + e[1] : ''}` : '', e[2] || e[3] ? `0.4mm: ${e[2] ? 'U' + e[2] : ''}${e[3] ? ' Q' + e[3] : ''}` : ''].filter(Boolean).join(' · ') || '—';
      $('#vcut').innerHTML = `<p class="note">${esc(t('sheet_note'))}</p><div class="sheets">${sheetsHTML(SP1)}</div>
      <details class="box" open><summary>${esc(t('cut_list'))}</summary><p class="note">${esc(t('edge_note'))}</p>${stackTable([[t('col_no')], [t('col_part')], [t('col_L'), 1], [t('col_W'), 1], [t('col_t'), 1], [t('col_q'), 1], [t('col_mat')], [t('col_edge')]], SP1.cuts.map(c => [c.pos, esc(E.partName(c)), c.L, c.W, c.t, c.q, esc(c.mat), kr(c.e)]))}</details>
      <details class="box"><summary>${esc(t('hw_count'))}</summary>${stackTable([[t('name')], [t('col_q'), 1], [t('col_sum'), 1]], SP1.hw.map(h => [esc(h.n), String(h.q).replace('.', ',') + ' ' + esc(E.tr('u_' + h.u)), money(h.q * h.p)]))}</details>
      <details class="box"><summary>${esc(t('detail'))}</summary>${MS.linesTable(SP1)}</details>`; }
    if (view === 'vplan') drawPlan();
    const b = E.bbox(G1.p);
    $('#stats').innerHTML = [[t('dims'), `${Math.round(b[1] - b[0])}×${Math.round(b[3])}×${Math.round(b[5] - b[4])}`], [t('sheets'), SP1.nSheets], [t('parts'), SP1.parts], [t('edge'), Math.round(SP1.km) + ' m'], [t('hw_count'), SP1.hw.filter(h => h.u !== 'm').reduce((a, h) => a + h.q, 0) + ' ' + t('pcs')], [t('total'), money(SP1.total)]].map(([a, v]) => `<div class="st"><small>${esc(a)}</small><b>${esc(String(v))}</b></div>`).join('');
  }
  function drawPlan() {
    const room = rooms.find(r => String(r.id) === String(P.roomId));
    const opts = `<option value="">${esc(t('pick_room'))}</option>` + rooms.map(r => `<option value="${esc(r.id)}"${String(r.id) === String(P.roomId) ? ' selected' : ''}>${esc(r.name)}</option>`).join('');
    let h = `<div class="row"><select id="roomSel" style="max-width:300px">${opts}</select><a class="btn sm" href="#/measure">${esc(t('nav_measure'))}</a></div>`;
    if (room) { const w = planCheck(room.data, P.items); h += `<div class="plan" style="margin-top:10px">${roomSVG(room.data, P.items)}</div><p class="${w.length ? 'err' : 'okmsg'}">${w.length ? w.map(esc).join('<br>') : esc(t('plan_ok'))}</p><div class="dwg">${WALLS.map(wl => `<figure><figcaption>${esc(t('m_wallview'))} ${wl}</figcaption>${wallSVG(room.data, wl, P.items)}</figure>`).join('')}</div>`; }
    else h += `<p class="note" style="margin-top:10px">${esc(t('no_room'))}</p>`;
    $('#vplan').innerHTML = h;
    $('#roomSel').onchange = e => { P.roomId = e.target.value || null; saveWP(); drawPlan(); };
  }
  function all() {
    drawItems();
    if (!P.items.length) { if (viewer) { viewer.dispose(); viewer = null; } $('#body').innerHTML = `<div class="card"><p>${esc(t('studio_empty'))}</p><div class="row"><button class="pri" id="addI2">${esc(t('add_item'))}</button><a class="btn" href="#/catalog">${esc(t('nav_catalog'))}</a></div></div>`; $('#addI2').onclick = addDialog; return; }
    if (!$('#ed')) {
      $('#body').innerHTML = `<div class="two"><div><div class="vtabs" role="tablist">${[['v3d', 'view_3d'], ['vdwg', 'view_dwg'], ['vcut', 'view_cut'], ['vplan', 'view_plan']].map(([k, l]) => `<button role="tab" data-v="${k}" aria-selected="${k === view}">${esc(t(l))}</button>`).join('')}</div>
        <div id="v3d"><div class="stage" id="stage"><div class="ov"><button data-cam="front">${esc(t('cam_front'))}</button><button data-cam="iso">${esc(t('cam_iso'))}</button><button id="hideF">${esc(t('hide_fronts'))}</button></div></div><p class="note">${esc(t('rotate_hint'))}</p></div>
        <div id="vdwg" hidden></div><div id="vcut" hidden></div><div id="vplan" hidden></div><div class="stats" id="stats"></div><p class="note">${esc(t('prelim'))}</p></div><div class="card" id="ed"></div></div>`;
      $('#body').querySelector('.vtabs').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; view = b.dataset.v; $$('#body .vtabs button').forEach(z => z.setAttribute('aria-selected', z === b)); ['v3d', 'vdwg', 'vcut', 'vplan'].forEach(k => ($('#' + k).hidden = k !== view)); if (view === 'v3d' && viewer) viewer.resize(); update(); };
      const startViewer = () => { if (viewer || !window.THREE || !$('#stage')) return; viewer = Viewer($('#stage')); if (viewer && G1) viewer.build(it(), G1, hideF); };
      let tries = 0; (function wait() { if (window.THREE) startViewer(); else if (tries++ < 40 && $('#stage')) setTimeout(wait, 250); })();
      $('#stage').querySelectorAll('[data-cam]').forEach(b => b.onclick = () => viewer && viewer.cam(b.dataset.cam));
      $('#hideF').onclick = () => { hideF = !hideF; $('#hideF').textContent = t(hideF ? 'show_fronts' : 'hide_fronts'); update(); };
    }
    editor(); update();
  }
  all();
  return () => { if (viewer) viewer.dispose(); };
});

/* ===== Bólmeni ólshew ===== */
const OTYPES = ['door', 'window', 'socket', 'plumb', 'gas'];
route(/^\/measure$/, async (el) => {
  let rooms = await listRooms(), unit = store.get('ms_unit', 'cm'), wv = 'A';
  let R = { id: null, name: t('m_new'), data: { L: 4000, W: 3200, H: 2700, open: [{ type: 'door', wall: 'C', pos: 300, w: 900, h: 2100, elev: 0 }, { type: 'window', wall: 'A', pos: 1300, w: 1400, h: 1400, elev: 900 }] } };
  const k = () => (unit === 'cm' ? 10 : 1), show = mm => Math.round(mm / k() * 10) / 10, read = v => Math.max(0, Math.round((+v || 0) * k()));
  el.innerHTML = `<h1>${esc(t('m_title'))}</h1><p class="note">${esc(t('m_tip'))}</p><div class="two" style="margin-top:12px"><div><div class="plan" id="mplan"></div><div class="stats" id="mstats"></div>
   <div class="vtabs" style="margin-top:12px" id="wvt"></div><div class="plan" id="mwall"></div></div><div class="card" id="med"></div></div>`;
  function draw() {
    const d = R.data;
    $('#mplan').innerHTML = roomSVG(d, []);
    $('#mstats').innerHTML = [[t('m_area'), (d.L * d.W / 1e6).toFixed(2) + ' m²'], [t('m_perim'), (2 * (d.L + d.W) / 1000).toFixed(2) + ' m'], [t('m_volume'), (d.L * d.W * d.H / 1e9).toFixed(2) + ' m³']].map(([a, b]) => `<div class="st"><small>${esc(a)}</small><b>${b}</b></div>`).join('');
    $('#wvt').innerHTML = WALLS.map(w => `<button role="tab" data-w="${w}" aria-selected="${w === wv}">${esc(t('w_' + w))}</button>`).join('');
    $('#mwall').innerHTML = wallSVG(d, wv, []);
  }
  $('#wvt').onclick = e => { const b = e.target.closest('[data-w]'); if (b) { wv = b.dataset.w; draw(); } };
  function form() {
    const d = R.data, u = t(unit);
    $('#med').innerHTML = `<label>${esc(t('m_rooms'))}</label><div class="row"><select id="rsel" style="flex:1"><option value="">${esc(t('m_new'))}</option>${rooms.map(r => `<option value="${esc(r.id)}"${String(r.id) === String(R.id) ? ' selected' : ''}>${esc(r.name)}</option>`).join('')}</select></div>
     <label for="rname">${esc(t('m_name'))}</label><input id="rname" type="text" maxlength="80" value="${esc(R.name)}">
     <label>${esc(t('m_unit'))}</label><div class="chips" id="unit">${chips([['cm', t('cm')], ['mm', t('mm')]], unit, 'data-u')}</div>
     <div class="prm"><div><label for="rL">${esc(t('m_len'))}, ${esc(u)}</label><input id="rL" type="number" step="any" value="${show(d.L)}"></div><div><label for="rW">${esc(t('m_wid'))}, ${esc(u)}</label><input id="rW" type="number" step="any" value="${show(d.W)}"></div><div><label for="rH">${esc(t('m_h'))}, ${esc(u)}</label><input id="rH" type="number" step="any" value="${show(d.H)}"></div></div>
     <h3 style="margin-top:16px">${esc(t('m_open'))}</h3><div class="olist" id="olist">${d.open.map((o, i) => `<div class="orow" data-i="${i}">
       <div><label>${esc(t('m_type'))}</label><select data-f="type">${OTYPES.map(x => `<option value="${x}"${o.type === x ? ' selected' : ''}>${esc(t('o_' + x))}</option>`).join('')}</select></div>
       <div><label>${esc(t('wall'))}</label><select data-f="wall">${WALLS.map(w => `<option${o.wall === w ? ' selected' : ''}>${w}</option>`).join('')}</select></div>
       <div><label>${esc(t('m_pos'))}</label><input data-f="pos" type="number" step="any" value="${show(o.pos)}"></div><div><label>${esc(t('m_w'))}</label><input data-f="w" type="number" step="any" value="${show(o.w)}"></div>
       <div><label>${esc(t('m_hh'))}</label><input data-f="h" type="number" step="any" value="${show(o.h)}"></div><div><label>${esc(t('m_elev'))}</label><input data-f="elev" type="number" step="any" value="${show(o.elev)}"></div>
       <button class="sm" data-del="${i}" aria-label="${esc(t('delete'))}">✕</button></div>`).join('')}</div>
     <p><button id="oadd">+ ${esc(t('m_add'))}</button></p>
     <div class="row" style="margin-top:12px"><button class="pri" id="rsave">${esc(t('m_save'))}</button>${R.id ? `<button id="rdel">${esc(t('delete'))}</button>` : ''}</div>${S.user ? '' : `<p class="note">${esc(t('need_login'))}</p>`}`;
    const num = (id, key) => { $(id).onchange = e => { d[key] = Math.max(500, read(e.target.value)); draw(); }; };
    num('#rL', 'L'); num('#rW', 'W'); num('#rH', 'H');
    $('#rname').oninput = e => { R.name = e.target.value.slice(0, 80); };
    $('#unit').onclick = e => { const b = e.target.closest('[data-u]'); if (b) { unit = b.dataset.u; store.set('ms_unit', unit); form(); } };
    $('#olist').onchange = e => { const row = e.target.closest('[data-i]'), f = e.target.dataset.f; if (!row || !f) return; const o = d.open[+row.dataset.i]; o[f] = f === 'type' || f === 'wall' ? e.target.value : read(e.target.value); draw(); };
    $('#olist').onclick = e => { const b = e.target.closest('[data-del]'); if (b) { d.open.splice(+b.dataset.del, 1); form(); draw(); } };
    $('#oadd').onclick = () => { d.open.push({ type: 'socket', wall: 'A', pos: 500, w: 80, h: 80, elev: 300 }); form(); draw(); };
    $('#rsel').onchange = e => { const r = rooms.find(x => String(x.id) === e.target.value); R = r ? JSON.parse(JSON.stringify(r)) : { id: null, name: t('m_new'), data: { L: 4000, W: 3200, H: 2700, open: [] } }; form(); draw(); };
    $('#rsave').onclick = async () => {
      try { if (S.user) { const r = R.id ? await api('PUT', '/api/rooms/' + R.id, { name: R.name || t('m_new'), data: R.data }) : await api('POST', '/api/rooms', { name: R.name || t('m_new'), data: R.data }); R = r; }
        else { const loc = store.get('ms_rooms', []); if (!R.id) R.id = 'local-' + MS.uid(); const i = loc.findIndex(x => x.id === R.id); if (i >= 0) loc[i] = R; else loc.push(R); store.set('ms_rooms', loc); }
        rooms = await listRooms(); form(); toast(t('saved')); haptic(); } catch (e) { toast(errMsg(e)); } };
    const rd = $('#rdel'); if (rd) rd.onclick = async () => { if (rd.dataset.c !== '1') { rd.dataset.c = '1'; rd.textContent = t('confirm_delete'); return; }
      try { if (S.user && !String(R.id).startsWith('local-')) await api('DELETE', '/api/rooms/' + R.id); else store.set('ms_rooms', store.get('ms_rooms', []).filter(x => x.id !== R.id)); rooms = await listRooms(); R = { id: null, name: t('m_new'), data: { L: 4000, W: 3200, H: 2700, open: [] } }; form(); draw(); } catch (e) { toast(errMsg(e)); } };
  }
  form(); draw();
});

/* ===== Baha kalkulyatorı ===== */
function costBreak(sp) {
  const cats = ['mat', 'edge', 'hw', 'acc', 'prod', 'del', 'ins'];
  return `<table><tbody>${cats.filter(c => sp.by[c]).map(c => `<tr><td>${esc(t('cat_' + c))}</td><td class="r">${money(sp.by[c])}</td></tr>`).join('')}<tr class="cg"><td>${esc(t('total'))}</td><td class="r">${money(sp.total)}</td></tr></tbody></table>`;
}
function linesTable(sp) {
  let cat = '', rows = '';
  for (const l of sp.lines) { if (l.cat !== cat) { cat = l.cat; rows += `<tr class="cg"><td colspan="4">${esc(t('cat_' + cat))} — ${money(sp.by[cat])}</td></tr>`; }
    rows += `<tr><td>${esc(l.n)}</td><td class="r">${l.u === 'pct' ? '' : (String(l.q).replace('.', ',') + ' ' + esc(E.tr('u_' + l.u)))}</td><td class="r">${l.u === 'pct' ? '' : unitPrice(l.p)}</td><td class="r">${money(l.s)}</td></tr>`; }
  return `<div class="scroll"><table><thead><tr><th>${esc(t('name'))}</th><th class="r">${esc(t('col_q'))}</th><th class="r">${esc(t('col_price'))}</th><th class="r">${esc(t('col_sum'))}</th></tr></thead><tbody>${rows}<tr class="cg"><td>${esc(t('total'))}</td><td></td><td></td><td class="r">${money(sp.total)}</td></tr></tbody></table></div>`;
}
MS.costBreak = costBreak; MS.linesTable = linesTable;
route(/^\/calc$/, (el) => {
  let x = mkItem('shkaf'), opts = { delivery: true, km: 10, install: true };
  const accKeys = Object.keys(E.HW).filter(k => E.HW[k][3]);
  function form() {
    const G = E.GEN[x.t], dimP = G.p.filter(p => p.t === 'n' && /^(W|W1|H|D|L)$/.test(p.k));
    $('#cform').innerHTML = `<label for="ctype">${esc(t('c_type'))}</label><select id="ctype">${E.CATS.map(c => `<optgroup label="${esc(tx((byKey('categories', c) || {}).name) || c)}">${Object.keys(E.GEN).filter(k => E.GEN[k].c === c).map(k => `<option value="${k}"${k === x.t ? ' selected' : ''}>${esc(E.tr('g_' + k))}</option>`).join('')}</optgroup>`).join('')}</select>
     <div class="prm">${dimP.map(p => `<div><label for="c_${p.k}">${esc(E.tr(p.l))}, mm</label><input type="number" id="c_${p.k}" data-p="${p.k}" min="${p.min}" max="${p.max}" step="${p.s}" value="${x.v[p.k]}"></div>`).join('')}</div>
     <div class="prm"><div><label for="cbm">${esc(t('board'))}</label><select id="cbm" data-o="bm">${Object.keys(E.BOARDS).map(k => `<option value="${k}"${x.o.bm === k ? ' selected' : ''}>${esc(E.tr('b_' + k))}</option>`).join('')}</select></div>
     <div><label for="cft">${esc(t('facade'))}</label><select id="cft" data-o="ft">${E.FACADES.map(k => `<option value="${k}"${x.o.ft === k ? ' selected' : ''}>${esc(E.tr('f_' + k))}</option>`).join('')}</select></div>
     ${G.top ? `<div><label for="ctt">${esc(t('top'))}</label><select id="ctt" data-o="tt">${E.TOPS.map(k => `<option value="${k}"${x.o.tt === k ? ' selected' : ''}>${esc(E.tr(k))}</option>`).join('')}</select></div>` : ''}
     <div><label for="ccls">${esc(t('hw_class'))}</label><select id="ccls" data-o="cls">${E.CLASSES.map(k => `<option value="${k}"${x.o.cls === k ? ' selected' : ''}>${esc(t('c_' + k))}</option>`).join('')}</select></div>
     <div><label for="chand">${esc(t('handle'))}</label><select id="chand" data-o="hand">${E.HANDLES.map(k => `<option value="${k}"${x.o.hand === k ? ' selected' : ''}>${esc(t('h_' + k))}</option>`).join('')}</select></div></div>
     <label class="tg-row"><input type="checkbox" id="cled"${x.o.led ? ' checked' : ''}>${esc(t('led'))}</label>
     <details class="box"><summary>${esc(t('accessories'))}</summary><div class="prm" style="padding-bottom:12px">${accKeys.map(k => `<div><label for="ca_${k}">${esc(E.tr('h_' + k))}</label><input type="number" min="0" max="20" id="ca_${k}" data-a="${k}" value="${x.acc[k] || 0}"></div>`).join('')}</div></details>
     <label class="tg-row"><input type="checkbox" id="cins"${opts.install ? ' checked' : ''}>${esc(t('c_install'))}</label>
     <div class="row"><label class="tg-row" style="margin:0"><input type="checkbox" id="cdel"${opts.delivery ? ' checked' : ''}>${esc(t('c_delivery'))}</label><input type="number" id="ckm" min="0" max="2000" value="${opts.km}" style="max-width:110px" aria-label="${esc(t('c_km'))}"><small>${esc(t('c_km'))}</small></div>`;
    const f = $('#cform');
    $('#ctype').onchange = e => { x = mkItem(e.target.value, {}, x.o, x.acc); form(); calc(); };
    f.querySelectorAll('[data-p]').forEach(i => i.onchange = () => { const p = G.p.find(q => q.k === i.dataset.p); x.v[p.k] = clamp(Math.round(+i.value || p.d), p.min, p.max); i.value = x.v[p.k]; calc(); });
    f.querySelectorAll('select[data-o]').forEach(s => s.onchange = () => { x.o[s.dataset.o] = s.value; calc(); });
    f.querySelectorAll('[data-a]').forEach(i => i.onchange = () => { const v = clamp(Math.round(+i.value || 0), 0, 20); if (v) x.acc[i.dataset.a] = v; else delete x.acc[i.dataset.a]; calc(); });
    $('#cled').onchange = e => { x.o.led = e.target.checked; calc(); }; $('#cins').onchange = e => { opts.install = e.target.checked; calc(); };
    $('#cdel').onchange = e => { opts.delivery = e.target.checked; calc(); }; $('#ckm').onchange = e => { opts.km = clamp(Math.round(+e.target.value || 0), 0, 2000); e.target.value = opts.km; calc(); };
  }
  function calc() { const sp = E.spec([x], opts); $('#cres').innerHTML = `<small>${esc(t('total'))}</small><div class="big">${money(sp.total)}</div>${costBreak(sp)}<p class="note">${esc(t('prelim'))}</p><div class="row"><button class="pri" id="cadd">${esc(t('add_to_project'))}</button><a class="btn" href="#/order">${esc(t('quote'))}</a></div><details class="box"><summary>${esc(t('detail'))}</summary>${linesTable(sp)}</details>`;
    $('#cadd').onclick = () => { const p = wp(); p.items.push(JSON.parse(JSON.stringify(Object.assign({}, x, { id: MS.uid() })))); p.cur = p.items.length - 1; saveWP(); toast(t('added')); location.hash = '#/studio'; }; }
  el.innerHTML = `<div class="row sp"><h1>${esc(t('c_title'))}</h1><div class="chips" id="curr">${chips([['uzs', 'UZS'], ['usd', 'USD']], S.cur, 'data-c')}</div></div><div class="two" style="margin-top:12px"><div class="card" id="cform"></div><div class="card" id="cres"></div></div>`;
  $('#curr').onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; S.cur = b.dataset.c; store.set('ms_cur', S.cur); $$('#curr .chip').forEach(z => z.setAttribute('aria-pressed', z === b)); calc(); };
  form(); calc();
});
})(window.MS);
