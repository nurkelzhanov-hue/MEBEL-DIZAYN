/* Mebel Studio — Foto dizayn: bólme súwretine mebeldi perspektiva menen qoyıw (AI avtomat + qolda dúzetiw) */
'use strict';
(function (MS) {
const { E, $, $$, esc, S, t, tx, money, C, byKey, mkItem, wp, saveWP, toast, api, errMsg, route, chips, haptic, costBreak, store } = MS;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* --- gomografiya: birlik kvadrat → tórtmúyesh (Heckbert) --- */
function homography(q) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
  let a, b, c = x0, d, e, f = y0, g = 0, h = 0;
  if (Math.abs(sx) < 1e-9 && Math.abs(sy) < 1e-9) { a = x1 - x0; b = x3 - x0; d = y1 - y0; e = y3 - y0; }
  else { const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, den = dx1 * dy2 - dx2 * dy1 || 1e-9;
    g = (sx * dy2 - dx2 * sy) / den; h = (dx1 * sy - sx * dy1) / den; a = x1 - x0 + g * x1; b = x3 - x0 + h * x3; d = y1 - y0 + g * y1; e = y3 - y0 + h * y3; }
  return (u, v) => { const w = g * u + h * v + 1; return [(a * u + b * v + c) / w, (d * u + e * v + f) / w]; };
}
function solve3(m, r) { // 3×3 sızıqlı sistema (Kramer)
  const det = M => M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
  const D0 = det(m); if (Math.abs(D0) < 1e-12) return null;
  return [0, 1, 2].map(i => det(m.map((row, k) => row.map((v, j) => (j === i ? r[k] : v)))) / D0);
}
function drawTri(ctx, img, s, d) {
  const cx = (d[0][0] + d[1][0] + d[2][0]) / 3, cy = (d[0][1] + d[1][1] + d[2][1]) / 3, grow = p => { const dx = p[0] - cx, dy = p[1] - cy, l = Math.hypot(dx, dy) || 1; return [p[0] + dx / l * .8, p[1] + dy / l * .8]; };
  const m = s.map(p => [p[0], p[1], 1]), A = solve3(m, d.map(p => p[0])), B = solve3(m, d.map(p => p[1])); if (!A || !B) return;
  const D = d.map(grow); ctx.save(); ctx.beginPath(); ctx.moveTo(D[0][0], D[0][1]); ctx.lineTo(D[1][0], D[1][1]); ctx.lineTo(D[2][0], D[2][1]); ctx.closePath(); ctx.clip();
  ctx.setTransform(A[0], B[0], A[1], B[1], A[2], B[2]); ctx.drawImage(img, 0, 0); ctx.restore();
}
function warp(ctx, img, quad, n) {
  n = n || 12; const H = homography(quad), iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const u0 = i / n, u1 = (i + 1) / n, v0 = j / n, v1 = (j + 1) / n, S_ = [[u0 * iw, v0 * ih], [u1 * iw, v0 * ih], [u1 * iw, v1 * ih], [u0 * iw, v1 * ih]], P = [H(u0, v0), H(u1, v0), H(u1, v1), H(u0, v1)];
    drawTri(ctx, img, [S_[0], S_[1], S_[2]], [P[0], P[1], P[2]]); drawTri(ctx, img, [S_[0], S_[2], S_[3]], [P[0], P[2], P[3]]);
  }
}
MS.homography = homography;

/* --- mebel súwreti: haqıyqıy reńli aldınǵı kórinis tuwrıdan-tuwrı canvas-qa (SVG emes — iOS-ta canvas «pataslanbaydı») --- */
const imgCache = new Map(), patCache = new Map();
function woodPattern(ctx, hex) {
  if (!patCache.has(hex)) { const c = document.createElement('canvas'); c.width = 120; c.height = 240; const g = c.getContext('2d'); g.fillStyle = hex; g.fillRect(0, 0, 120, 240);
    for (let i = 0; i < 18; i++) { const x = (i * 41) % 120; g.strokeStyle = `rgba(58,34,15,${(.05 + (i % 5) * .03).toFixed(2)})`; g.lineWidth = 1 + (i % 3); g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 5, 80, x - 5, 160, x + 2, 240); g.stroke(); }
    patCache.set(hex, c); }
  return ctx.createPattern(patCache.get(hex), 'repeat');
}
function itemCanvas(it, px) {
  const g = E.gen(it), o = it.o, b = E.bbox(g.p), W = b[1] - b[0], Hh = b[3] - b[2], k = px / W, ph = Math.max(1, Math.round(Hh * k));
  const c = document.createElement('canvas'); c.width = px; c.height = ph; const x = c.getContext('2d'), lw = Math.max(1, px / 600);
  const K = E.col(o.kd), F = E.col(o.fd), Tp = E.col(o.td), fill = (cl) => (cl.wood ? woodPattern(x, cl.hex) : cl.hex);
  const R = p => [(p.x - b[0]) * k, (b[3] - p.y - p.sy) * k, p.sx * k, p.sy * k];
  for (const p of g.p.slice().sort((a, d) => (a.z + (a.front ? 1e5 : 0)) - (d.z + (d.front ? 1e5 : 0)))) {
    const [rx, ry, rw, rh] = R(p);
    if (p.led) { x.save(); x.shadowColor = 'rgba(255,236,170,.95)'; x.shadowBlur = Math.max(6, px / 60); x.fillStyle = '#fff6d0'; x.fillRect(rx, ry, rw, Math.max(rh, 2)); x.restore(); continue; }
    let f, alpha = 1;
    if (p.r === 'k' || p.r === 'd') f = fill(K); else if (p.r === 'f') { if (o.ft === 'shiyshe') { f = '#cfe6ea'; alpha = .6; } else f = fill(F); }
    else if (p.r === 'top' || p.r === 'kr') f = fill(Tp); else if (p.r === 'b') f = '#d9d6d0'; else if (p.r === 'g') { f = '#d7ecef'; alpha = .55; } else if (p.r === 'u') f = '#cbbfae';
    else if (p.r === 'm') { const gr = x.createLinearGradient(rx, ry, rx + rw, ry + rh); gr.addColorStop(0, '#eef6f8'); gr.addColorStop(.5, '#b9cfd6'); gr.addColorStop(1, '#e3eef1'); f = gr; } else f = p.col || '#999';
    x.globalAlpha = alpha; x.fillStyle = f; x.fillRect(rx, ry, rw, rh); x.globalAlpha = 1;
    x.strokeStyle = 'rgba(0,0,0,.28)'; x.lineWidth = lw; x.strokeRect(rx, ry, rw, rh);
    if (p.front || p.r === 'top') { const gr = x.createLinearGradient(0, ry, 0, ry + rh); gr.addColorStop(0, 'rgba(255,255,255,.16)'); gr.addColorStop(.55, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.14)'); x.fillStyle = gr; x.fillRect(rx, ry, rw, rh); }
    if (p.front && p.hd && !p.fn && o.hand !== 'push') { const hx = (p.hd.x - b[0]) * k, hy = (b[3] - p.hd.y) * k, v = p.hd.o === 'v';
      if (o.hand === 'knopka') { x.beginPath(); x.arc(hx, hy, 15 * k, 0, Math.PI * 2); x.fillStyle = '#bdbdbd'; x.fill(); x.stroke(); }
      else if (o.hand === 'gola' || o.hand === 'jpull') { x.fillStyle = '#2b2b2b'; v ? x.fillRect(hx - 7 * k, hy - Math.min(rh * .3, 400 * k), 14 * k, Math.min(rh * .6, 800 * k)) : x.fillRect(rx + rw * .03, hy - 7 * k, rw * .94, 14 * k); }
      else { const L = (o.hand === 'teri' ? 110 : 128) * k, T_ = (o.hand === 'teri' ? 22 : 12) * k; x.fillStyle = o.hand === 'teri' ? '#5a3b28' : '#c4c4c4'; v ? x.fillRect(hx - T_ / 2, hy - L / 2, T_, L) : x.fillRect(hx - L / 2, hy - T_ / 2, L, T_); x.strokeStyle = 'rgba(0,0,0,.45)'; v ? x.strokeRect(hx - T_ / 2, hy - L / 2, T_, L) : x.strokeRect(hx - L / 2, hy - T_ / 2, L, T_); } }
  }
  return c;
}
function itemImage(it) {
  const k = JSON.stringify([it.t, it.v, it.o]);
  if (!imgCache.has(k)) { imgCache.set(k, { img: itemCanvas(it, 900), ready: true }); if (imgCache.size > 60) imgCache.delete(imgCache.keys().next().value); }
  return imgCache.get(k);
}
MS.itemCanvas = itemCanvas;
const ratioOf = it => { const b = E.bbox(E.gen(it).p); return (b[3] - b[2]) / (b[1] - b[0]); };
function defaultQuad(it, ph) { const r = ratioOf(it), wf = .42, hf = clamp(wf * r * ph.w / ph.h, .08, .8), x0 = .5 - wf / 2, yb = .9; return [[x0, yb - hf], [x0 + wf, yb - hf], [x0 + wf, yb], [x0, yb]]; }
function fixRatio(q, it, ph) { // tómengi qırdı saqlap, biyiklikti haqıyqıy proporciyaǵa keltiriw
  const [, , br, bl] = q, wpx = Math.hypot((br[0] - bl[0]) * ph.w, (br[1] - bl[1]) * ph.h), hf = wpx * ratioOf(it) / ph.h;
  return [[bl[0], bl[1] - hf], [br[0], br[1] - hf], br.slice(), bl.slice()];
}

/* --- súwretti kishireytiw --- */
async function downscale(file, max) {
  const bmp = await createImageBitmap(file).catch(() => null); if (!bmp) throw new Error('bad_image');
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .86)); const dataUrl = c.toDataURL('image/jpeg', .86);
  return { blob, dataUrl, w: c.width, h: c.height };
}
async function upload(blob) { const r = await fetch('/api/photos', { method: 'POST', headers: { authorization: 'Bearer ' + S.token, 'content-type': blob.type || 'image/jpeg' }, body: blob }); const j = await r.json(); if (!r.ok) throw new Error(j.error || 'upload'); return j.url; }

const ROOMS = ['living', 'kitchen', 'bedroom', 'kids', 'hallway', 'office', 'bathroom', 'dining', 'tv', 'wardrobe'];
route(/^\/photo$/, (el) => {
  const P = wp(); let sel = null, showBefore = false, photoImg = null, drag = null, busy = false, blobForAi = null;
  const st = store.get('ms_ph_opts', { room: 'living', style: 'contemporary', budget: 'b_mid' });
  const placed = () => P.items.filter(i => P.photo && P.photo.place[i.id] && P.photo.place[i.id].on);
  el.innerHTML = `<h1>${esc(t('ph_title'))}</h1><p class="ink2">${esc(t('ph_sub'))}</p><div id="phb" style="margin-top:12px"></div>`;

  function aiState() { if (!S.cfg.ai) return t('ph_ai_off'); if (!S.user) return t('ph_ai_login'); return ''; }
  function settingsHTML() {
    return `<label for="phroom">${esc(t('nav_catalog'))}</label><select id="phroom">${ROOMS.map(k => `<option value="${k}"${st.room === k ? ' selected' : ''}>${esc(tx((byKey('categories', k) || {}).name) || k)}</option>`).join('')}</select>
      <label>${esc(t('style'))}</label><div class="chips" id="phstyle">${chips(C('styles').map(s => [s.key, tx(s.name)]), st.style, 'data-s')}</div>
      <label>${esc(t('ph_budget'))}</label><div class="chips" id="phbud">${chips(['b_eko', 'b_mid', 'b_pre'].map(k => [k, t(k)]), st.budget, 'data-b')}</div>`;
  }
  function bindSettings() {
    $('#phroom').onchange = e => { st.room = e.target.value; store.set('ms_ph_opts', st); };
    $('#phstyle').onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; st.style = b.dataset.s; store.set('ms_ph_opts', st); $$('#phstyle .chip').forEach(z => z.setAttribute('aria-pressed', z === b)); };
    $('#phbud').onclick = e => { const b = e.target.closest('[data-b]'); if (!b) return; st.budget = b.dataset.b; store.set('ms_ph_opts', st); $$('#phbud .chip').forEach(z => z.setAttribute('aria-pressed', z === b)); };
  }
  function pickHTML() {
    return `<div class="two"><label class="card" style="display:grid;place-items:center;min-height:300px;text-align:center;cursor:pointer;border-style:dashed;margin:0;color:var(--ink)">
      <input type="file" id="phfile" accept="image/*" capture="environment" hidden><div>${MS.icon('image')}<h3 style="margin:8px 0">${esc(t('ph_pick'))}</h3><p class="note">${esc(t('ph_pick_t'))}</p></div></label>
      <div class="card">${settingsHTML()}<p class="note" style="margin-top:12px">${esc(aiState() || t('ph_note_est'))}</p></div></div>`;
  }
  async function onFile(file) {
    if (!file) return;
    try { const d = await downscale(file, 1568); blobForAi = d.blob;
      P.photo = { src: d.dataUrl, w: d.w, h: d.h, place: {}, ai: null };
      if (S.user) { try { P.photo.src = await upload(d.blob); } catch {} }
      saveWP(); draw(); if (S.cfg.ai && S.user) runAI(); } catch (e) { toast(errMsg(e)); }
  }
  async function getBlob() { if (blobForAi) return blobForAi; const r = await fetch(P.photo.src); return r.blob(); }
  async function runAI() {
    if (busy) return; const msg = aiState(); if (msg) { toast(msg); return; }
    busy = true; draw();
    try {
      const blob = await getBlob(), qs = new URLSearchParams({ room: tx((byKey('categories', st.room) || {}).name) || st.room, style: tx((byKey('styles', st.style) || {}).name) || st.style, budget: t(st.budget), lang: S.lang });
      const r = await fetch('/api/ai/analyze?' + qs, { method: 'POST', headers: { authorization: 'Bearer ' + S.token, 'content-type': blob.type || 'image/jpeg' }, body: blob });
      const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || 'ai');
      // aldınǵı AI mebellerin alıp taslaw, jańaların qosıw
      P.items = P.items.filter(i => !i.ai || !P.photo.place[i.id]); for (const k of Object.keys(P.photo.place)) if (!P.items.some(i => i.id === k)) delete P.photo.place[k];
      const preset = ((C('items').find(i => i.style === st.style && i.gen) || {}).gen || [{}])[0].o || {};
      for (const x of j.items) { const o = Object.assign({}, preset); for (const [k, v] of Object.entries(x.o || {})) if (v) o[k] = v; if (st.budget === 'b_pre') o.cls = 'pre'; if (st.budget === 'b_eko') o.cls = 'eko';
        const it = mkItem(x.type, x.v, o, {}, x.name || E.tr('g_' + x.type)); it.ai = true; it.why = x.why; P.items.push(it);
        P.photo.place[it.id] = { q: x.quad || defaultQuad(it, P.photo), on: true }; }
      P.photo.ai = { summary: j.summary, tips: j.tips, palette: j.palette, wall_mm: j.wall_mm };
      P.cur = Math.max(0, P.items.length - 1); saveWP(); haptic('medium');
    } catch (e) { toast(e.message === 'ai_daily_limit' ? t('ph_ai_limit') : e.message === 'ai_disabled' ? t('ph_ai_off') : t('ph_ai_err')); }
    busy = false; draw();
  }

  /* --- kompoziciya --- */
  function render() {
    const cv = $('#phc'); if (!cv || !photoImg) return; const ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H); ctx.drawImage(photoImg, 0, 0, W, H);
    if (showBefore) return;
    const list = placed().map(it => ({ it, q: P.photo.place[it.id].q.map(([x, y]) => [x * W, y * H]) })).sort((a, b) => Math.max(a.q[2][1], a.q[3][1]) - Math.max(b.q[2][1], b.q[3][1]));
    for (const { it, q } of list) {
      // pol kontakt kóleńkesi
      ctx.save(); const off = 20000, bl = q[3], br = q[2], dy = Math.abs(br[0] - bl[0]) * .04; ctx.shadowColor = 'rgba(0,0,0,.42)'; ctx.shadowBlur = Math.max(8, W / 90); ctx.shadowOffsetX = off; ctx.fillStyle = '#000';
      ctx.beginPath(); ctx.moveTo(bl[0] - dy - off, bl[1] - dy); ctx.lineTo(br[0] + dy - off, br[1] - dy); ctx.lineTo(br[0] + dy * 2 - off, br[1] + dy * 1.4); ctx.lineTo(bl[0] - dy * 2 - off, bl[1] + dy * 1.4); ctx.closePath(); ctx.fill(); ctx.restore();
      warp(ctx, itemImage(it).img, q, 12);
    }
    const s = list.find(x => x.it.id === sel);
    if (s) { ctx.setTransform(1, 0, 0, 1, 0, 0); const lw = Math.max(2, W / 400); ctx.lineWidth = lw; ctx.strokeStyle = '#9c7a4f'; ctx.setLineDash([lw * 4, lw * 3]); ctx.beginPath(); s.q.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
      for (const p of s.q) { ctx.beginPath(); ctx.arc(p[0], p[1], Math.max(9, W / 70), 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = lw * 1.5; ctx.stroke(); } }
  }
  function inside(q, x, y) { let c = false; for (let i = 0, j = 3; i < 4; j = i++) { const [xi, yi] = q[i], [xj, yj] = q[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
  function bindCanvas() {
    const cv = $('#phc'); const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
    cv.addEventListener('pointerdown', e => {
      if (showBefore) return; const [x, y] = pos(e), r = cv.getBoundingClientRect(), tol = 26 / r.width;
      const cur = sel && P.photo.place[sel];
      if (cur) { const k = cur.q.findIndex(p => Math.hypot((p[0] - x) * r.width / r.height, p[1] - y) < tol * 1.2 && Math.abs(p[0] - x) < tol * 1.2); if (k >= 0) { drag = { mode: 'corner', k, x, y }; cv.setPointerCapture(e.pointerId); return; } }
      const hit = placed().slice().reverse().find(it => inside(P.photo.place[it.id].q, x, y));
      if (hit) { sel = hit.id; drag = { mode: 'move', x, y }; cv.setPointerCapture(e.pointerId); e.preventDefault(); } else sel = null;
      render(); drawSide();
    });
    cv.addEventListener('pointermove', e => { if (!drag || !sel) return; const [x, y] = pos(e), q = P.photo.place[sel].q;
      if (drag.mode === 'corner') { q[drag.k] = [clamp(x, -.2, 1.2), clamp(y, -.2, 1.2)]; }
      else { const dx = x - drag.x, dy = y - drag.y; q.forEach(p => { p[0] += dx; p[1] += dy; }); drag.x = x; drag.y = y; }
      render(); });
    const end = () => { if (drag) { drag = null; saveWP(); } }; cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  }
  function drawSide() {
    const side = $('#phside'); if (!side) return; const pl = placed(), selIt = P.items.find(i => i.id === sel);
    const sp = pl.length ? E.spec(pl, P.opts || {}) : null, ai = P.photo.ai, cl = C('colors');
    side.innerHTML = `${selIt ? `<div class="card" style="margin-bottom:12px"><div class="eyebrow">${esc(E.tr('g_' + selIt.t))}</div><h3>${esc(selIt.name)}</h3>${selIt.why ? `<p class="ink2">${esc(selIt.why)}</p>` : ''}
        <label>${esc(t('ph_quick'))}</label><div class="chips">${cl.map(c => `<button class="sw" data-fd="${c.key}" aria-pressed="${selIt.o.fd === c.key}" title="${esc(tx(c.name))}" aria-label="${esc(tx(c.name))}" style="background:${esc(c.hex)}"></button>`).join('')}</div>
        <div class="row" style="margin-top:10px"><button class="sm" id="phfix">${esc(t('ph_reset'))}</button><button class="sm" id="phedit">${esc(t('ph_edit'))}</button><button class="sm" id="phrm">${esc(t('ph_remove'))}</button></div></div>` : `<p class="note">${esc(t('ph_hint'))}</p>`}
      <div class="card"><h3>${esc(t('ph_items'))}</h3>${P.items.length ? P.items.map(i => `<label class="tg-row" style="justify-content:space-between"><span class="row" style="gap:8px"><input type="checkbox" data-on="${i.id}"${P.photo.place[i.id] && P.photo.place[i.id].on ? ' checked' : ''}>${esc(i.name)}</span><small>${esc(t('ph_on_photo'))}</small></label>`).join('') : `<p class="note">${esc(t('ph_empty'))}</p>`}
        <div class="row" style="margin-top:8px"><a class="btn sm" href="#/studio">${esc(t('ph_add'))}</a></div></div>
      ${sp ? `<div class="card" style="margin-top:12px"><small>${esc(t('ph_total'))}</small><div class="big">${money(sp.total)}</div>${costBreak(sp)}<p class="note">${esc(t('prelim'))} ${esc(t('ph_note_est'))}</p><a class="btn pri" href="#/order">${esc(t('quote'))}</a></div>` : ''}
      ${ai ? `<div class="card" style="margin-top:12px"><h3>${esc(t('ph_summary'))}</h3>${ai.palette && ai.palette.length ? `<div class="pal" style="margin:8px 0">${ai.palette.map(c => `<span style="background:${esc(c)}"></span>`).join('')}</div>` : ''}<p>${esc(ai.summary || '')}</p>${(ai.tips || []).length ? `<ul>${ai.tips.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>` : ''}`;
    side.onclick = e => { const f = e.target.closest('[data-fd]'); if (f && selIt) { selIt.o.fd = f.dataset.fd; saveWP(); render(); drawSide(); } };
    side.onchange = e => { const c = e.target.closest('[data-on]'); if (!c) return; const it = P.items.find(i => i.id === c.dataset.on); if (!it) return;
      if (c.checked) { P.photo.place[it.id] = P.photo.place[it.id] || { q: defaultQuad(it, P.photo) }; P.photo.place[it.id].on = true; sel = it.id; } else { P.photo.place[it.id].on = false; if (sel === it.id) sel = null; } saveWP(); render(); drawSide(); };
    const fx = $('#phfix'); if (fx) fx.onclick = () => { const pl_ = P.photo.place[sel]; pl_.q = fixRatio(pl_.q, selIt, P.photo); saveWP(); render(); };
    const ed = $('#phedit'); if (ed) ed.onclick = () => { P.cur = P.items.indexOf(selIt); saveWP(); location.hash = '#/studio'; };
    const rm = $('#phrm'); if (rm) rm.onclick = () => { P.photo.place[sel].on = false; sel = null; saveWP(); render(); drawSide(); };
  }
  async function savePng() {
    const cv = $('#phc'); const was = sel; sel = null; render();
    const blob = await new Promise(r => cv.toBlob(r, 'image/jpeg', .9)); sel = was; render();
    if (S.user) { try { const url = await upload(blob); const full = location.origin + url; if (S.tg && S.tg.openLink) S.tg.openLink(full); else window.open(full, '_blank', 'noopener'); toast(t('ph_saved_img')); return; } catch (e) { toast(errMsg(e)); } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'mebel-dizayn.jpg'; a.click();
  }
  function draw() {
    const b = $('#phb'); if (!b) return;
    if (!P.photo || !P.photo.src) { b.innerHTML = pickHTML(); bindSettings(); $('#phfile').onchange = e => onFile(e.target.files[0]); return; }
    b.innerHTML = `<div class="row" style="margin-bottom:10px"><button class="pri" id="phai"${busy ? ' disabled' : ''}>${busy ? `${esc(t('ph_ai_busy'))}` : esc(P.photo.ai ? t('ph_ai_again') : t('ph_ai_run'))}</button>
       <button id="phba" aria-pressed="${showBefore}">${esc(showBefore ? t('ph_after') : t('ph_before'))}</button><button id="phpng">${esc(t('ph_save_png'))}</button>
       <label class="btn" style="margin:0;color:var(--ink)">${esc(t('ph_change'))}<input type="file" id="phfile" accept="image/*" capture="environment" hidden></label></div>
       ${aiState() ? `<p class="note">${esc(aiState())}</p>` : ''}
       <div class="two"><div><div style="position:relative"><canvas id="phc" width="${P.photo.w}" height="${P.photo.h}" style="width:100%;height:auto;border-radius:14px;touch-action:none;background:#ddd;display:block"></canvas>
       ${busy ? `<div style="position:absolute;inset:0;display:grid;place-items:center;background:#0005;border-radius:14px;color:#fff;font-weight:700">${esc(t('ph_ai_busy'))}</div>` : ''}</div>
       <p class="note">${esc(t('ph_hint'))} ${/^\/uploads\//.test(P.photo.src) ? esc(t('ph_privacy')) : ''}</p>
       <details class="box"><summary>${esc(t('ph_settings'))}</summary><div style="padding-bottom:12px">${settingsHTML()}</div></details></div><div id="phside"></div></div>`;
    bindSettings();
    $('#phai').onclick = runAI; $('#phba').onclick = () => { showBefore = !showBefore; draw(); }; $('#phpng').onclick = savePng; $('#phfile').onchange = e => onFile(e.target.files[0]);
    bindCanvas(); drawSide();
    if (!photoImg || photoImg.dataset.src !== P.photo.src) { photoImg = new Image(); photoImg.dataset.src = P.photo.src; photoImg.onload = render; photoImg.src = P.photo.src; } else render();
  }
  draw();
});
})(window.MS);
