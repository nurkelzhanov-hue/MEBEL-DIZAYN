/* Mebel Studio — 3D planlawshı (PRO100 / «Моя кухня» stilinde): bólme, súyrep qoyıw, jabıstırıw, kórinisler, ólshemli 2D plan */
'use strict';
(function (MS) {
const { E, $, $$, esc, S, t, tx, money, C, byKey, mkItem, wp, saveWP, toast, route, chips, modal, costBreak, haptic } = MS;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ===== taza geometriya (3D-siz, testlenedi) ===== */
const ROOM0 = { L: 4000, W: 3200, H: 2700, open: [{ type: 'door', wall: 'C', pos: 300, w: 900, h: 2100, elev: 0 }, { type: 'window', wall: 'A', pos: 2300, w: 1200, h: 1400, elev: 900 }] };
const WALL_ROT = { A: 0, D: 90, C: 180, B: 270 };
const geo = new Map();
function fp(it) { // mebeldiń jergilikli ólshemleri
  const k = JSON.stringify([it.t, it.v, it.o.bm]); if (!geo.has(k)) { const g = E.gen(it), b = E.bbox(g.p); geo.set(k, { g, b, w: b[1] - b[0], d: b[5] - b[4], y0: b[2], y1: b[3] }); if (geo.size > 200) geo.delete(geo.keys().next().value); }
  return geo.get(k);
}
const rotPt = (x, z, deg) => { const r = deg * Math.PI / 180, c = Math.round(Math.cos(r) * 1e6) / 1e6, s = Math.round(Math.sin(r) * 1e6) / 1e6; return [x * c + z * s, -x * s + z * c]; };
function aabbAt(it, pos) {
  const f = fp(it), pts = [[0, 0], [f.w, 0], [f.w, f.d], [0, f.d]].map(([x, z]) => rotPt(x, z, pos.rot)), xs = pts.map(p => p[0] + pos.x), zs = pts.map(p => p[1] + pos.z);
  return { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs), y0: f.y0 + (pos.y || 0), y1: f.y1 + (pos.y || 0) };
}
const aabb = it => aabbAt(it, it.pos);
function posForMin(it, rot, fx, fz, y) { const a = aabbAt(it, { x: 0, z: 0, rot, y: 0 }); return { x: Math.round(fx - a.x0), z: Math.round(fz - a.z0), rot, y: y || 0 }; }
const overlap = (a, b, m) => a.x0 < b.x1 - m && b.x0 < a.x1 - m && a.z0 < b.z1 - m && b.z0 < a.z1 - m && a.y0 < b.y1 - m && b.y0 < a.y1 - m;
function collisions(items) { const bad = new Set(); for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) if (overlap(aabb(items[i]), aabb(items[j]), 2)) { bad.add(items[i].id); bad.add(items[j].id); } return bad; }
const outside = (it, room) => { const a = aabb(it); return a.x0 < -2 || a.z0 < -2 || a.x1 > room.L + 2 || a.z1 > room.W + 2 || a.y1 > room.H + 2; };
// Súyrew waqtında jabıstırıw: diywalǵa (burıp), qońsı mebellerge, torǵa (10 mm)
function snap(it, items, room, cx, cz, keepRot) {
  const others = items.filter(x => x !== it && x.pos), SN = 90, WS = 420, y = it.pos ? it.pos.y || 0 : 0;
  const dW = { A: cz, C: room.W - cz, D: cx, B: room.L - cx }, near = Object.entries(dW).sort((a, b) => a[1] - b[1])[0];
  let rot = it.pos ? it.pos.rot : 0, wall = null;
  if (!keepRot && near[1] < WS) { wall = near[0]; rot = WALL_ROT[wall]; }
  const a0 = aabbAt(it, { x: 0, z: 0, rot, y: 0 }), w = a0.x1 - a0.x0, d = a0.z1 - a0.z0;
  let fx = Math.round((cx - w / 2) / 10) * 10, fz = Math.round((cz - d / 2) / 10) * 10;
  if (wall === 'A') fz = 0; if (wall === 'C') fz = room.W - d; if (wall === 'D') fx = 0; if (wall === 'B') fx = room.L - w;
  if (!wall) { if (fz < SN) fz = 0; if (room.W - (fz + d) < SN) fz = room.W - d; if (fx < SN) fx = 0; if (room.L - (fx + w) < SN) fx = room.L - w; }
  const f_ = fp(it), my0 = f_.y0 + y, my1 = f_.y1 + y, alongX = wall === 'A' || wall === 'C' || (!wall && w >= d);
  for (let pass = 0; pass < 2; pass++) for (const o of others) { const b = aabb(o); if (!(my0 < b.y1 - 2 && b.y0 < my1 - 2)) continue;
    const zOv = fz < b.z1 - 2 && b.z0 < fz + d - 2, xOv = fx < b.x1 - 2 && b.x0 < fx + w - 2;
    if (zOv && xOv) { // ústpe-úst — eń jaqın tárepke ıǵıstırıw
      if (alongX) fx = fx + w / 2 >= (b.x0 + b.x1) / 2 ? b.x1 : b.x0 - w; else fz = fz + d / 2 >= (b.z0 + b.z1) / 2 ? b.z1 : b.z0 - d; continue; }
    if (zOv) { if (Math.abs(fx - b.x1) < SN) fx = b.x1; else if (Math.abs(fx + w - b.x0) < SN) fx = b.x0 - w; }
    if (xOv && !(wall === 'A' || wall === 'C')) { if (Math.abs(fz - b.z1) < SN) fz = b.z1; else if (Math.abs(fz + d - b.z0) < SN) fz = b.z0 - d; } }
  fx = clamp(fx, 0, Math.max(0, room.L - w)); fz = clamp(fz, 0, Math.max(0, room.W - d));
  return posForMin(it, rot, fx, fz, y);
}
function snapToWall(it, items, room) { const a = aabb(it), cx = (a.x0 + a.x1) / 2, cz = (a.z0 + a.z1) / 2; const dW = { A: cz, C: room.W - cz, D: cx, B: room.L - cx }; const w = Object.entries(dW).sort((x, y) => x[1] - y[1])[0][0];
  const p = { A: [cx, 0], C: [cx, room.W], D: [0, cz], B: [room.L, cz] }[w]; return snap(it, items, room, p[0], p[1]); }
// Avtomat jaylastırıw: diywallar boyınsha A → B → C → D, sıymasa ortaǵa
function autoArrange(items, room) {
  const cur = { A: 0, B: 0, C: 0, D: 0 }, len = { A: room.L, B: room.W, C: room.L, D: room.W }, placed = [];
  const hung = it => fp(it).y0 > 1000;
  for (const it of items) {
    const f = fp(it); let done = false;
    for (const w of ['A', 'B', 'C', 'D']) {
      const key = hung(it) ? w + 'h' : w; cur[key] = cur[key] || 0;
      if (cur[key] + f.w > len[w]) continue;
      const rot = WALL_ROT[w], s = cur[key], a0 = aabbAt(it, { x: 0, z: 0, rot, y: 0 }), ww = a0.x1 - a0.x0, dd = a0.z1 - a0.z0;
      const [fx, fz] = w === 'A' ? [s, 0] : w === 'C' ? [room.L - s - ww, room.W - dd] : w === 'D' ? [0, room.W - s - dd] : [room.L - ww, s];
      it.pos = posForMin(it, rot, fx, fz, 0);
      if (placed.some(o => overlap(aabb(o), aabb(it), 2)) || outside(it, room)) continue;
      cur[key] += f.w; placed.push(it); done = true; break;
    }
    if (!done) { it.pos = posForMin(it, 0, Math.max(0, (room.L - f.w) / 2), Math.max(0, (room.W - f.d) / 2), 0); placed.push(it); }
  }
}
function findFree(it, items, room) { // jańa mebel ushın birinshi bos orın: A, B, C, D diywalları boyınsha
  const others = items.filter(x => x !== it && x.pos);
  for (const w of ['A', 'B', 'C', 'D']) { const rot = WALL_ROT[w], a0 = aabbAt(it, { x: 0, z: 0, rot, y: 0 }), ww = a0.x1 - a0.x0, dd = a0.z1 - a0.z0, len = w === 'A' || w === 'C' ? room.L : room.W, span = w === 'A' || w === 'C' ? ww : dd;
    for (let s = 0; s + span <= len; s += 50) { const [fx, fz] = w === 'A' ? [s, 0] : w === 'C' ? [room.L - s - ww, room.W - dd] : w === 'D' ? [0, room.W - s - dd] : [room.L - ww, s];
      const pos = posForMin(it, rot, fx, fz, 0), a = aabbAt(it, pos); if (!others.some(o => overlap(aabb(o), a, 2))) return pos; } }
  return posForMin(it, 0, Math.max(0, (room.L - fp(it).w) / 2), Math.max(0, (room.W - fp(it).d) / 2), 0);
}
function openingHits(it, room) { // esik ashılıw aymaǵı hám áynek aldı
  const a = aabb(it), out = [];
  for (const o of room.open || []) { if (o.type !== 'door' && o.type !== 'window') continue; const depth = o.type === 'door' ? o.w : 80;
    const r = { A: [o.pos, 0, o.pos + o.w, depth], C: [room.L - o.pos - o.w, room.W - depth, room.L - o.pos, room.W], D: [0, room.W - o.pos - o.w, depth, room.W - o.pos], B: [room.L - depth, o.pos, room.L, o.pos + o.w] }[o.wall];
    if (!r) continue; const hitXZ = a.x0 < r[2] - 2 && r[0] < a.x1 - 2 && a.z0 < r[3] - 2 && r[1] < a.z1 - 2;
    if (hitXZ && (o.type === 'door' || a.y1 > o.elev)) out.push(o.type); }
  return [...new Set(out)];
}
MS.PL = { openingHits, findFree, fp, aabb, aabbAt, posForMin, snap, snapToWall, collisions, outside, autoArrange, rotPt, ROOM0 };

/* ===== 2D plan ólshemleri menen ===== */
function planSVG(room, items, selId, bad) {
  let s = MS.roomSVG(room, []).replace(/<\/svg>$/, ''); const fs = Math.max(room.L, room.W) / 30;
  for (const it of items) { if (!it.pos) continue; const f = fp(it), a = aabb(it), isSel = it.id === selId, col = bad.has(it.id) ? '#c0392b' : isSel ? '#9c7a4f' : '#7a5236';
    for (const p of f.g.p) { if (p.r === 'v' && !/fridge|wash|dish|stove/.test(p.n)) continue; if (p.y > 1300 && f.y0 < 1000) continue;
      const pts = [[p.x - f.b[0], p.z - f.b[4]], [p.x + p.sx - f.b[0], p.z - f.b[4]], [p.x + p.sx - f.b[0], p.z + p.sz - f.b[4]], [p.x - f.b[0], p.z + p.sz - f.b[4]]].map(([x, z]) => { const r = rotPt(x, z, it.pos.rot); return (r[0] + it.pos.x) + ',' + (r[1] + it.pos.z); });
      s += `<polygon points="${pts.join(' ')}" fill="${f.y0 > 1000 ? '#9c7a4f22' : '#b98a5b55'}" stroke="${col}" stroke-width="${isSel ? 10 : 5}"/>`; }
    s += `<text x="${(a.x0 + a.x1) / 2}" y="${(a.z0 + a.z1) / 2}" font-size="${fs * .7}" text-anchor="middle" fill="#3a220f">${esc(it.name.slice(0, 22))}</text><text x="${(a.x0 + a.x1) / 2}" y="${(a.z0 + a.z1) / 2 + fs * .8}" font-size="${fs * .6}" text-anchor="middle" fill="#6b5a48">${Math.round(a.x1 - a.x0)}×${Math.round(a.z1 - a.z0)}</text>`;
    if (isSel) { const dim = (x1, y1, x2, y2, v) => v > 5 ? `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#c4532d" stroke-width="6" stroke-dasharray="20 12"/><text x="${(x1 + x2) / 2 + (x1 === x2 ? fs * .3 : 0)}" y="${(y1 + y2) / 2 - fs * .2}" font-size="${fs * .75}" fill="#c4532d" font-weight="700">${Math.round(v)}</text>` : '';
      const mx = (a.x0 + a.x1) / 2, mz = (a.z0 + a.z1) / 2; s += dim(mx, 0, mx, a.z0, a.z0) + dim(mx, a.z1, mx, room.W, room.W - a.z1) + dim(0, mz, a.x0, mz, a.x0) + dim(a.x1, mz, room.L, mz, room.L - a.x1); } }
  return s + '</svg>';
}

/* ===== 3D sahna ===== */
function Scene3D(stage, api) {
  const THREE = window.THREE; if (!THREE) return null;
  const R = new THREE.WebGLRenderer({ antialias: true, alpha: true }); R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); R.shadowMap.enabled = true; stage.prepend(R.domElement);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(45, 1, .05, 100), ortho = new THREE.OrthographicCamera(-3, 3, 3, -3, .1, 100);
  scene.add(new THREE.HemisphereLight(0xfffaf0, 0x8c7d6c, .85)); const sun = new THREE.DirectionalLight(0xffffff, .55); sun.position.set(3, 6, 4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 }); scene.add(sun);
  const lineM = new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: .18 }), cache = {}, ray = new THREE.Raycaster(), floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  let roomG = new THREE.Group(), itemsG = new THREE.Group(), walls = [], helper = null, view = 'persp', room = ROOM0; scene.add(roomG, itemsG);
  const sph = { t: .6, p: 1.0, z: 1 };
  function wood(hex) { const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d'); g.fillStyle = hex; g.fillRect(0, 0, 256, 512); for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(60,35,15,${Math.random() * .16})`; g.lineWidth = Math.random() * 3 + .5; g.beginPath(); const x = Math.random() * 256; g.moveTo(x, 0); for (let y = 0; y <= 512; y += 32) g.lineTo(x + Math.sin(y / 60 + i) * 6, y); g.stroke(); } const tx_ = new THREE.CanvasTexture(c); tx_.wrapS = tx_.wrapT = THREE.RepeatWrapping; return tx_; }
  function M(hex, o) { o = o || {}; const k = hex + JSON.stringify(o); if (cache[k]) return cache[k]; return cache[k] = o.basic ? new THREE.MeshBasicMaterial({ color: hex }) : new THREE.MeshStandardMaterial({ color: o.wood ? 0xffffff : hex, map: o.wood ? wood(hex) : null, roughness: o.r ?? .6, metalness: o.m ?? 0, transparent: !!o.op, opacity: o.op || 1 }); }
  function matFor(p, it) { const o = it.o; if (p.r === 'k' || p.r === 'd') { const c = E.col(o.kd); return M(c.hex, { wood: c.wood }); }
    if (p.r === 'f') { if (o.ft === 'shiyshe') return M('#cfe6ea', { r: .05, op: .45 }); const c = E.col(o.fd); return M(c.hex, { wood: c.wood, r: o.ft === 'akril' ? .12 : .55 }); }
    if (p.r === 'b') return M('#ecebe8'); if (p.r === 'm') return M('#dbe9ee', { r: .04, m: .9 }); if (p.r === 'g') return M('#d7ecef', { r: .05, op: .4 }); if (p.r === 'u') return M('#cbbfae', { r: .95 });
    if (p.r === 'kr' || p.r === 'top') { const c = E.col(o.td); return M(c.hex, { wood: c.wood, r: .3 }); } if (p.led) return M('#fff3c4', { basic: 1 }); return M(p.col || '#999999', p.metal ? { m: .85, r: .3 } : {}); }
  const box = (par, sx, sy, sz, x, y, z, m, edges) => { const g = new THREE.BoxGeometry(sx / 1000, sy / 1000, sz / 1000), b = new THREE.Mesh(g, m); b.position.set(x / 1000, y / 1000, z / 1000); b.castShadow = b.receiveShadow = !m.transparent; par.add(b); if (edges) { const l = new THREE.LineSegments(new THREE.EdgesGeometry(g), lineM); l.position.copy(b.position); l.raycast = () => {}; par.add(l); } return b; };
  function buildRoom(r, floor, wallHex) {
    room = r; scene.remove(roomG); roomG = new THREE.Group(); walls = []; const L = r.L, W = r.W, H = r.H, th = 100;
    const fl = { parket: ['#b98a5b', 1], lam: ['#9d968c', 1], tile: ['#efede8', 0], beton: ['#9a9893', 0] }[floor] || ['#b98a5b', 1];
    const f = box(roomG, L, 20, W, L / 2, -10, W / 2, M(fl[0], { wood: !!fl[1], r: .8 })); f.receiveShadow = true;
    const wallDefs = { A: { len: L, at: (s, y, w, h) => [s + w / 2, y + h / 2, -th / 2, w, h, th], n: [0, 0, 1], c: [L / 2, 0] }, C: { len: L, at: (s, y, w, h) => [L - s - w / 2, y + h / 2, W + th / 2, w, h, th], n: [0, 0, -1], c: [L / 2, W] },
      D: { len: W, at: (s, y, w, h) => [-th / 2, y + h / 2, W - s - w / 2, th, h, w], n: [1, 0, 0], c: [0, W / 2] }, B: { len: W, at: (s, y, w, h) => [L + th / 2, y + h / 2, s + w / 2, th, h, w], n: [-1, 0, 0], c: [L, W / 2] } };
    for (const [k, d] of Object.entries(wallDefs)) {
      const g = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: wallHex, roughness: 1, transparent: true, opacity: 1 }), ops = (r.open || []).filter(o => o.wall === k && (o.type === 'door' || o.type === 'window')).sort((a, b) => a.pos - b.pos);
      const seg = (s, y, w, h) => { if (w <= 1 || h <= 1) return; const [x, yy, z, sx, sy, sz] = d.at(s, y, w, h); box(g, sx, sy, sz, x, yy, z, mat).raycast = () => {}; };
      let cur = 0; for (const o of ops) { seg(cur, 0, o.pos - cur, H); seg(o.pos, 0, o.w, o.elev); seg(o.pos, o.elev + o.h, o.w, H - o.elev - o.h);
        const [x, yy, z, sx, sy, sz] = d.at(o.pos, o.elev, o.w, o.h); const pane = box(g, sx === th ? 20 : sx, sy, sz === th ? 20 : sz, x, yy, z, o.type === 'window' ? M('#bfe0ea', { op: .35, r: .05 }) : M('#8a5a3b', { r: .7 })); pane.raycast = () => {}; cur = o.pos + o.w; }
      seg(cur, 0, d.len - cur, H); roomG.add(g); walls.push({ k, g, mat, n: d.n, c: d.c });
    }
    scene.add(roomG); setView(view);
  }
  const groups = new Map();
  function buildItem(it) {
    const old = groups.get(it.id); if (old) itemsG.remove(old.g);
    const f = fp(it), g = new THREE.Group(); g.userData.id = it.id;
    for (const p of f.g.p) box(g, p.sx, p.sy, p.sz, p.x - f.b[0] + p.sx / 2, p.y + p.sy / 2, p.z - f.b[4] + p.sz / 2, matFor(p, it), p.r !== 'v').userData.id = it.id;
    place(g, it); itemsG.add(g); groups.set(it.id, { g, key: JSON.stringify([it.t, it.v, it.o]) });
  }
  const place = (g, it) => { g.position.set(it.pos.x / 1000, (it.pos.y || 0) / 1000, it.pos.z / 1000); g.rotation.y = it.pos.rot * Math.PI / 180; };
  function sync(items, selId, bad) {
    const ids = new Set(items.map(i => i.id)); for (const [id, v] of groups) if (!ids.has(id)) { itemsG.remove(v.g); groups.delete(id); }
    for (const it of items) { const v = groups.get(it.id); if (!v || v.key !== JSON.stringify([it.t, it.v, it.o])) buildItem(it); else place(v.g, it); }
    if (helper) { scene.remove(helper); helper = null; }
    const s = groups.get(selId); if (s) { helper = new THREE.BoxHelper(s.g, bad.has(selId) ? 0xc0392b : 0x9c7a4f); scene.add(helper); }
  }
  function setView(v) { view = v; const L = room.L / 1000, W = room.W / 1000;
    if (v === 'top') { const a = stage.clientWidth / Math.max(1, stage.clientHeight), m = Math.max(L, W) * .62; ortho.left = -m * a; ortho.right = m * a; ortho.top = m; ortho.bottom = -m; ortho.position.set(L / 2, 20, W / 2); ortho.up.set(0, 0, -1); ortho.lookAt(L / 2, 0, W / 2); ortho.updateProjectionMatrix(); } }
  function camPos() { const L = room.L / 1000, W = room.W / 1000, H = room.H / 1000, tg = [L / 2, H * .38, W / 2];
    if (view === 'persp') { const d = Math.max(L, W) * 1.25 * sph.z; return [[tg[0] + Math.sin(sph.t) * Math.sin(sph.p) * d, tg[1] + Math.cos(sph.p) * d, tg[2] + Math.cos(sph.t) * Math.sin(sph.p) * d], tg]; }
    const wl = { A: [[L / 2, H * .5, W + Math.max(L, H) * .9], [L / 2, H * .45, 0]], C: [[L / 2, H * .5, -Math.max(L, H) * .9], [L / 2, H * .45, W]], D: [[L + Math.max(W, H) * .9, H * .5, W / 2], [0, H * .45, W / 2]], B: [[-Math.max(W, H) * .9, H * .5, W / 2], [L, H * .45, W / 2]] }[view];
    return wl; }
  let alive = true, raf = 0;
  function frame() { if (!alive) return; raf = requestAnimationFrame(frame); if (!stage.isConnected || stage.offsetParent === null) return;
    let camera = cam; if (view === 'top') camera = ortho; else { const [p, tg] = camPos(); cam.position.set(...p); cam.lookAt(...tg); }
    for (const w of walls) { const cp = camera.position, behind = (cp.x - w.c[0] / 1000) * w.n[0] + (cp.z - w.c[1] / 1000) * w.n[2] < 0; const op = view === 'top' ? .35 : behind ? .06 : 1; if (w.mat.opacity !== op) { w.mat.opacity = op; w.mat.depthWrite = op === 1; } }
    if (helper) helper.update(); R.render(scene, camera); }
  frame();
  function resize() { const w = stage.clientWidth, h = stage.clientHeight; if (!w) return; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); setView(view); }
  const ro = new ResizeObserver(resize); ro.observe(stage);
  const ndc = e => { const r = R.domElement.getBoundingClientRect(); return new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); };
  const camNow = () => (view === 'top' ? ortho : cam);
  function pick(e) { ray.setFromCamera(ndc(e), camNow()); const hits = ray.intersectObjects(itemsG.children, true); if (!hits || !hits.length) return null; let o = hits[0].object, n = 0; while (o && !(o.userData && o.userData.id) && n++ < 12) o = o.parent; return o && o.userData ? o.userData.id : null; }
  function floorAt(e) { ray.setFromCamera(ndc(e), camNow()); const v = new THREE.Vector3(); return ray.ray.intersectPlane(floorPlane, v) ? [v.x * 1000, v.z * 1000] : null; }
  let mode = null, last = null;
  R.domElement.addEventListener('pointerdown', e => { const id = pick(e); last = { x: e.clientX, y: e.clientY };
    if (id) { const p = floorAt(e); api.select(id); mode = { drag: id, start: p, moved: false }; } else { mode = { orbit: true }; api.select(null); }
    try { R.domElement.setPointerCapture(e.pointerId); } catch {} });
  R.domElement.addEventListener('pointermove', e => { if (!mode) return;
    if (mode.drag) { const p = floorAt(e); if (p) { api.drag(mode.drag, p, mode); mode.moved = true; } }
    else if (mode.orbit && view === 'persp') { sph.t -= (e.clientX - last.x) * .008; sph.p = clamp(sph.p - (e.clientY - last.y) * .006, .15, 1.5); }
    last = { x: e.clientX, y: e.clientY }; });
  const up = () => { if (mode && mode.drag && mode.moved) api.dragEnd(); mode = null; }; R.domElement.addEventListener('pointerup', up); R.domElement.addEventListener('pointercancel', up);
  R.domElement.addEventListener('wheel', e => { e.preventDefault(); sph.z = clamp(sph.z * (1 + e.deltaY * .001), .35, 2.5); }, { passive: false });
  return { buildRoom, sync, setView: v => { setView(v); }, zoom: k => { sph.z = clamp(sph.z * k, .35, 2.5); }, resize, dispose() { alive = false; cancelAnimationFrame(raf); ro.disconnect(); R.dispose(); } };
}

/* ===== bet ===== */
const PRESETS = [['asuy_tom', { W: 300, typ: 'tartpa' }], ['asuy_tom', { W: 400, typ: 'esik' }], ['asuy_tom', { W: 450, typ: 'esik' }], ['asuy_tom', { W: 600, typ: 'tartpa' }], ['asuy_tom', { W: 600, typ: 'duxovka' }], ['asuy_tom', { W: 800, typ: 'moyka' }], ['asuy_tom', { W: 1000, typ: 'burish' }],
  ['asuy_joq', { W: 400 }], ['asuy_joq', { W: 600 }], ['asuy_joq', { W: 800 }], ['asuy_joq', { W: 600, typ: 'vytyazhka' }], ['asuy_joq', { W: 800, typ: 'gaz' }], ['asuy_qalam', {}], ['texnika', { typ: 'muz' }], ['texnika', { typ: 'idis' }], ['texnika', { typ: 'kir' }], ['texnika', { typ: 'plita' }], ['detal', {}], ['quti', {}]];
route(/^\/planner$/, (el) => {
  const P = wp(); P.plan = P.plan || { room: JSON.parse(JSON.stringify(ROOM0)), roomId: null, floor: 'parket', wall: '#ece6dd' };
  let sel = null, view = 'persp', tab = '3d', sc = null, rooms = [];
  const room = () => P.plan.room;
  const items = () => P.items;
  for (const it of P.items) if (!it.pos) it.pos = null;
  if (P.items.some(i => !i.pos)) { const fresh = P.items.filter(i => !i.pos); autoArrange(fresh.length === P.items.length ? P.items : fresh, room()); saveWP(); }
  el.innerHTML = `<div class="row sp"><div><h1>${esc(t('pl_title'))}</h1><p class="ink2">${esc(t('pl_sub'))}</p></div><div class="row"><button class="pri" id="pladd">${esc(t('add_item'))}</button><button id="plauto">${esc(t('pl_auto'))}</button></div></div>
   <div class="two" style="margin-top:10px"><div><div class="vtabs" id="plv"></div><div id="pl3d"><div class="stage" id="plstage" style="height:min(66vh,600px)"><div class="ov"><button data-z="0.85" aria-label="zoom in">＋</button><button data-z="1.18" aria-label="zoom out">－</button></div></div><p class="note">${esc(t('pl_select'))} ${esc(t('pl_walls_auto'))}</p></div>
   <div id="pl2d" hidden></div><div class="stats" id="plstats"></div></div><div id="plside"></div></div>`;
  function bad() { return collisions(items()); }
  function drawTabs() { $('#plv').innerHTML = [['persp', t('pl_view_persp')], ['top', t('pl_view_top')], ...['A', 'B', 'C', 'D'].map(w => [w, t('pl_view_wall', { w })]), ['2d', t('pl_plan2d')]].map(([k, l]) => `<button role="tab" data-v="${k}" aria-selected="${(k === '2d' ? tab === '2d' : tab === '3d' && view === k)}">${esc(l)}</button>`).join(''); }
  $('#plv').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; if (b.dataset.v === '2d') tab = '2d'; else { tab = '3d'; view = b.dataset.v; if (sc) sc.setView(view); } $('#pl3d').hidden = tab !== '3d'; $('#pl2d').hidden = tab !== '2d'; drawTabs(); refresh(); if (sc && tab === '3d') sc.resize(); };
  $('#plstage').querySelector('.ov').onclick = e => { const b = e.target.closest('[data-z]'); if (b && sc) sc.zoom(+b.dataset.z); };
  function refresh() {
    const B = bad(), its = items();
    if (sc) sc.sync(its, sel, B);
    if (tab === '2d') $('#pl2d').innerHTML = `<div class="plan">${planSVG(room(), its, sel, B)}</div><p class="note">${esc(t('dims_note'))} ${esc(t('pl_dist'))}.</p>`;
    const sp = its.length ? E.spec(its, P.opts || {}) : null;
    $('#plstats').innerHTML = [[t('room'), `${room().L}×${room().W}×${room().H}`], [t('items'), its.length], [t('pl_total'), sp ? money(sp.total) : '—']].map(([a, b]) => `<div class="st"><small>${esc(a)}</small><b>${esc(String(b))}</b></div>`).join('');
    side(B);
  }
  function side(B) {
    const it = items().find(i => i.id === sel), G = it && E.GEN[it.t], r = room(), cl = C('colors');
    let h = '';
    if (it) { const a = aabb(it), warn = [B.has(it.id) ? t('pl_collide') : '', outside(it, r) ? t('pl_outside') : ''].filter(Boolean);
      const dims = G.p.filter(p => p.t === 'n' && /^(W|W1|W2|W3|H|D|L)$/.test(p.k));
      h += `<div class="card"><div class="eyebrow">${esc(E.tr('g_' + it.t))}</div><input id="plname" type="text" maxlength="60" value="${esc(it.name)}" style="font-weight:700;margin-top:6px">
        ${warn.length ? `<p class="err">${warn.map(esc).join('<br>')}</p>` : ''}
        <div class="prm">${dims.map(p => `<div><label for="pd_${p.k}">${esc(E.tr(p.l))}, mm</label><input type="number" id="pd_${p.k}" data-p="${p.k}" min="${p.min}" max="${p.max}" step="${p.s}" value="${it.v[p.k]}"></div>`).join('')}
         ${G.p.filter(p => p.t === 's').map(p => `<div><label>${esc(E.tr(p.l))}</label><select data-p="${p.k}">${p.opt.map(([v, l]) => `<option value="${v}"${it.v[p.k] === v ? ' selected' : ''}>${esc(E.tr(l))}</option>`).join('')}</select></div>`).join('')}</div>
        <label>${esc(t('pl_pos'))}</label><div class="row" style="flex-wrap:nowrap"><input type="number" id="plx" step="10" value="${Math.round(a.x0)}" aria-label="X"><input type="number" id="plz" step="10" value="${Math.round(a.z0)}" aria-label="Z"></div>
        <div class="prm"><div><label for="ply">${esc(t('pl_elev'))}</label><input type="number" id="ply" step="10" value="${it.pos.y || 0}"></div></div>
        <div class="row" style="margin-top:10px"><button class="sm" id="plrot">⟳ ${esc(t('pl_rot'))}</button><button class="sm" id="plsnap">${esc(t('pl_snap'))}</button></div>
        <div class="row" style="margin-top:6px">${[['←', -1, 0], ['→', 1, 0], ['↑', 0, -1], ['↓', 0, 1]].map(([s, dx, dz]) => `<button class="sm" data-mv="${dx},${dz}" aria-label="${s}">${s}</button>`).join('')}<small class="note">10 mm · Shift 100 mm</small></div>
        <label>${esc(t('facade_color'))}</label><div class="chips">${cl.map(c => `<button class="sw" data-c="fd" data-v="${c.key}" aria-pressed="${it.o.fd === c.key}" title="${esc(tx(c.name))}" aria-label="${esc(tx(c.name))}" style="background:${esc(c.hex)}"></button>`).join('')}</div>
        <label>${esc(t('korpus_color'))}</label><div class="chips">${cl.map(c => `<button class="sw" data-c="kd" data-v="${c.key}" aria-pressed="${it.o.kd === c.key}" title="${esc(tx(c.name))}" aria-label="${esc(tx(c.name))}" style="background:${esc(c.hex)}"></button>`).join('')}</div>
        <div class="row" style="margin-top:12px"><button class="sm" id="pldup">${esc(t('duplicate'))}</button><button class="sm" id="pldel">${esc(t('delete'))}</button><button class="sm pri" id="plfull">${esc(t('pl_full'))}</button></div></div>`; }
    else h += `<div class="card"><p class="note">${esc(t('pl_select'))}</p></div>`;
    h += `<details class="box"${it ? '' : ' open'}><summary>${esc(t('room'))}</summary><div style="padding-bottom:12px"><select id="plroom"><option value="">${esc(t('pick_room'))}</option>${rooms.map(x => `<option value="${esc(x.id)}"${String(x.id) === String(P.plan.roomId) ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select>
      <div class="prm"><div><label>${esc(t('m_len'))}, mm</label><input type="number" id="prL" step="10" value="${r.L}"></div><div><label>${esc(t('m_wid'))}, mm</label><input type="number" id="prW" step="10" value="${r.W}"></div><div><label>${esc(t('m_h'))}, mm</label><input type="number" id="prH" step="10" value="${r.H}"></div></div>
      <label>${esc(t('pl_floor'))}</label><div class="chips" id="plfl">${chips([['parket', t('fl_parket')], ['lam', t('fl_lam')], ['tile', t('fl_tile')], ['beton', t('fl_beton')]], P.plan.floor, 'data-f')}</div>
      <label>${esc(t('pl_wallc'))}</label><div class="chips" id="plwc">${['#ece6dd', '#f4f3ef', '#dccbb0', '#c9c7c2', '#a3ad94', '#24324a'].map(c => `<button class="sw" data-w="${c}" aria-pressed="${P.plan.wall === c}" style="background:${c}" aria-label="${c}"></button>`).join('')}</div>
      <p class="note"><a href="#/measure">${esc(t('nav_measure'))}</a> — ${esc(t('m_open'))}</p></div></details>
     <details class="box"><summary>${esc(t('items'))} (${items().length})</summary><div style="padding-bottom:10px">${items().map(i => `<button class="chip" data-sel="${i.id}" aria-pressed="${i.id === sel}" style="margin:3px">${esc(i.name)}</button>`).join('')}</div></details>
     <div class="row" style="margin-top:10px"><a class="btn" href="#/studio">${esc(t('nav_studio'))}</a><a class="btn pri" href="#/order">${esc(t('quote'))}</a></div>`;
    const sd = $('#plside'); sd.innerHTML = h;
    if (it) {
      $('#plname').oninput = e => { it.name = e.target.value.slice(0, 60) || E.tr('g_' + it.t); saveWP(); };
      sd.querySelectorAll('[data-p]').forEach(inp => inp.onchange = () => { const p = G.p.find(q => q.k === inp.dataset.p); it.v[p.k] = p.t === 's' ? inp.value : clamp(Math.round(+inp.value || p.d), p.min, p.max); const a = aabb(it); it.pos = posForMin(it, it.pos.rot, a.x0, a.z0, it.pos.y); saveWP(); refresh(); });
      const setMin = () => { it.pos = posForMin(it, it.pos.rot, Math.round(+$('#plx').value || 0), Math.round(+$('#plz').value || 0), it.pos.y); saveWP(); refresh(); };
      $('#plx').onchange = setMin; $('#plz').onchange = setMin; $('#ply').onchange = e => { it.pos.y = clamp(Math.round(+e.target.value || 0), 0, 3000); saveWP(); refresh(); };
      $('#plrot').onclick = () => { const a = aabb(it), cx = (a.x0 + a.x1) / 2, cz = (a.z0 + a.z1) / 2, rot = (it.pos.rot + 90) % 360, a2 = aabbAt(it, { x: 0, z: 0, rot, y: 0 }); it.pos = posForMin(it, rot, cx - (a2.x1 - a2.x0) / 2, cz - (a2.z1 - a2.z0) / 2, it.pos.y); saveWP(); refresh(); };
      $('#plsnap').onclick = () => { it.pos = snapToWall(it, items(), room()); saveWP(); refresh(); haptic(); };
      $('#pldup').onclick = () => { const c = JSON.parse(JSON.stringify(it)); c.id = MS.uid(); c.name += ' 2'; const a = aabb(it); c.pos = posForMin(c, it.pos.rot, a.x1, a.z0, it.pos.y); P.items.push(c); sel = c.id; saveWP(); refresh(); };
      $('#pldel').onclick = () => { P.items = P.items.filter(x => x !== it); sel = null; saveWP(); refresh(); };
      $('#plfull').onclick = () => { P.cur = P.items.indexOf(it); saveWP(); location.hash = '#/studio'; };
    }
    sd.onclick = e => { const c = e.target.closest('[data-c]'); if (c && it) { it.o[c.dataset.c] = c.dataset.v; saveWP(); refresh(); return; }
      const mv = e.target.closest('[data-mv]'); if (mv && it) { const [dx, dz] = mv.dataset.mv.split(',').map(Number), k = e.shiftKey ? 100 : 10; it.pos.x += dx * k; it.pos.z += dz * k; saveWP(); refresh(); return; }
      const s_ = e.target.closest('[data-sel]'); if (s_) { sel = s_.dataset.sel; refresh(); return; }
      const f = e.target.closest('[data-f]'); if (f) { P.plan.floor = f.dataset.f; saveWP(); if (sc) sc.buildRoom(room(), P.plan.floor, P.plan.wall); refresh(); return; }
      const w = e.target.closest('[data-w]'); if (w) { P.plan.wall = w.dataset.w; saveWP(); if (sc) sc.buildRoom(room(), P.plan.floor, P.plan.wall); refresh(); } };
    const rs = (k, id) => { $(id).onchange = e => { room()[k] = clamp(Math.round(+e.target.value || 1000), 1000, 20000); saveWP(); if (sc) sc.buildRoom(room(), P.plan.floor, P.plan.wall); refresh(); }; };
    rs('L', '#prL'); rs('W', '#prW'); rs('H', '#prH');
    $('#plroom').onchange = e => { const x = rooms.find(r => String(r.id) === e.target.value); P.plan.roomId = x ? x.id : null; if (x) P.plan.room = JSON.parse(JSON.stringify(x.data)); saveWP(); if (sc) sc.buildRoom(room(), P.plan.floor, P.plan.wall); refresh(); };
  }
  function addDialog() {
    const all = Object.keys(E.GEN).filter(k => !/^asuy_(set|L|U|G|par|ada|yar)$/.test(k));
    modal(`<div class="row sp"><h2>${esc(t('add_item'))}</h2><button class="sm" data-close>${esc(t('close'))}</button></div>
      <h3 style="margin-top:10px">${esc(t('pl_std'))}</h3><div class="grid">${PRESETS.map(([k, v], i) => { const x = mkItem(k, v); return `<button class="card icard" data-pr="${i}" style="border-radius:14px;white-space:normal;text-align:left"><div class="thumb">${E.drawSVG(E.gen(x), 'front', { dims: false })}</div><span class="nm">${esc(E.tr('g_' + k))}</span><small>${esc(Object.entries(v).map(([a, b]) => typeof b === 'number' ? b + ' mm' : E.tr((E.GEN[k].p.find(p => p.k === a) || { opt: [] }).opt.find(o => o[0] === b)?.[1] || '')).join(' · '))}</small></button>`; }).join('')}</div>
      <h3 style="margin-top:14px">${esc(t('types'))}</h3><div class="grid">${all.map(k => `<button class="card icard" data-k="${k}" style="border-radius:14px;white-space:normal;text-align:left"><div class="thumb">${E.drawSVG(E.gen(mkItem(k)), 'front', { dims: false })}</div><span class="nm">${esc(E.tr('g_' + k))}</span></button>`).join('')}</div>`,
      (card, close) => card.addEventListener('click', e => { const b = e.target.closest('[data-pr],[data-k]'); if (!b) return; const [k, v] = b.dataset.pr ? PRESETS[+b.dataset.pr] : [b.dataset.k, {}];
        const it = mkItem(k, v, Object.assign({}, (P.items[P.items.length - 1] || {}).o || {})); it.name = E.tr('g_' + k) + (v.W ? ' ' + v.W : v.typ ? ' · ' + E.tr((E.GEN[k].p.find(q => q.k === 'typ').opt.find(o => o[0] === v.typ) || [, ''])[1]) : '');
        it.pos = findFree(it, P.items, room()); P.items.push(it); sel = it.id; saveWP(); close(); refresh(); haptic(); }));
  }
  $('#pladd').onclick = addDialog;
  $('#plauto').onclick = () => { autoArrange(P.items, room()); saveWP(); refresh(); haptic(); };
  const onKey = e => { if (!sel || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return; const it = P.items.find(i => i.id === sel); if (!it) return; const k = e.shiftKey ? 100 : 10;
    const mv = { ArrowLeft: [-k, 0], ArrowRight: [k, 0], ArrowUp: [0, -k], ArrowDown: [0, k] }[e.key];
    if (mv) { it.pos.x += mv[0]; it.pos.z += mv[1]; e.preventDefault(); } else if (e.key === 'r' || e.key === 'R') $('#plrot') && $('#plrot').click(); else if (e.key === 'Delete') { $('#pldel') && $('#pldel').click(); return; } else return; saveWP(); refresh(); };
  document.addEventListener('keydown', onKey);
  const api = { select: id => { sel = id; refresh(); }, drag: (id, p, m) => { const it = P.items.find(i => i.id === id); if (!it) return; if (!m.off) { const a = aabb(it); m.off = [p[0] - (a.x0 + a.x1) / 2, p[1] - (a.z0 + a.z1) / 2]; }
      it.pos = snap(it, P.items, room(), p[0] - m.off[0], p[1] - m.off[1]); if (sc) sc.sync(P.items, sel, bad()); }, dragEnd: () => { saveWP(); refresh(); } };
  drawTabs();
  let tries = 0; (function wait() { if (window.THREE) { sc = Scene3D($('#plstage'), api); if (sc) { sc.buildRoom(room(), P.plan.floor, P.plan.wall); refresh(); } } else if (tries++ < 40 && $('#plstage')) setTimeout(wait, 250); else if ($('#plstage')) $('#plstage').insertAdjacentHTML('beforeend', `<p class="note" style="padding:16px">${esc(t('pl_no3d'))}</p>`); })();
  refresh();
  MS.listRooms().then(r => { rooms = r; refresh(); });
  return () => { document.removeEventListener('keydown', onKey); if (sc) sc.dispose(); };
});
})(window.MS);
