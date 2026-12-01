/* Mebel Studio — kórsetiw betleri: bas bet, katalog, stiller, materiallar, reńler, furnitura, islep shıǵarıw, qollanba, biz haqqımızda */
'use strict';
(function (MS) {
const { E, $, $$, esc, S, t, tx, money, unitPrice, C, byKey, setting, mkItem, visual, estimate, swatchSVG, icon, chips, stackTable, route, imgOk, wp, saveWP, toast } = MS;

const catName = k => tx((byKey('categories', k) || {}).name);
const styleName = k => tx((byKey('styles', k) || {}).name);
function priceLine(it) {
  if (it.gen && it.gen.length) { const s = estimate(it.gen); return s ? `<span class="price">${money(s.total)}</span>` : ''; }
  if (it.price) return `<span class="price">${money(it.price[0])} – ${money(it.price[1])}</span>`;
  return '';
}
function itemCard(it) {
  return `<a class="card icard" href="#/item/${encodeURIComponent(it.key)}"><div class="thumb">${visual(it, it.gen)}</div>
  <div class="eyebrow">${esc(catName(it.cat))}</div><div class="nm">${esc(tx(it.name))}</div>
  <div class="chips">${(it.tags || []).slice(0, 3).map(g => `<span class="tag">${esc(t('tag_' + g))}</span>`).join('')}</div>
  <div class="row sp"><small>${esc(t('price_from'))}</small>${priceLine(it)}</div></a>`;
}
// Katalog modelin studiyaǵa qosıw
function openInStudio(it, replace) {
  const p = wp();
  if (replace) { p.items = []; p.cur = 0; }
  (it.gen || []).forEach(g => p.items.push(MS.autoPlace(p, mkItem(g.t, g.v, g.o, g.acc, it.gen.length > 1 ? tx(it.name) + ' · ' + E.tr('g_' + g.t) : tx(it.name)))));
  p.cur = p.items.length - (it.gen || []).length; saveWP(); location.hash = '#/studio';
}
MS.openInStudio = openInStudio;

/* Bas bet */
route(/^\/$/, (el) => {
  const banners = C('banners'), it = C('items').find(x => x.key === 'kt_l') || C('items')[0];
  el.innerHTML = `<section class="hero"><div><div class="eyebrow">${esc(setting('company').name || t('app'))}</div><h1>${esc(t('hero_title'))}</h1><p class="ink2" style="font-size:17px">${esc(t('hero_sub'))}</p>
   <div class="row" style="margin-top:14px"><a class="btn pri" href="#/studio">${esc(t('cta_studio'))}</a><a class="btn" href="#/planner">${esc(t('nav_planner'))}</a><a class="btn" href="#/photo">${esc(t('nav_photo'))}</a><a class="btn" href="#/catalog">${esc(t('cta_catalog'))}</a></div></div>
   <div class="vis">${it ? visual(it, it.gen) : ''}</div></section>
  ${banners.length ? `<section class="sec"><div class="banners">${banners.map(b => `<a href="${esc(/^#\//.test(b.link || '') ? b.link : '#/')}"><div class="banner">${imgOk(b.image) ? `<img src="${esc(b.image)}" alt="">` : ''}<h3>${esc(tx(b.title))}</h3><p style="opacity:.85">${esc(tx(b.text))}</p></div></a>`).join('')}</div></section>` : ''}
  <section class="sec"><div class="row sp"><h2>${esc(t('home_cats'))}</h2><a class="btn sm" href="#/catalog">${esc(t('all'))}</a></div>
   <div class="grid">${C('categories').map(c => { const first = C('items').find(i => i.cat === c.key && i.gen); return `<a class="card icard" href="#/catalog/${c.key}"><div class="thumb">${visual(c, first && first.gen)}</div><div class="nm">${esc(tx(c.name))}</div><small>${C('items').filter(i => i.cat === c.key).length} ${esc(t('models'))}</small></a>`; }).join('')}</div></section>
  <section class="sec"><div class="row sp"><h2>${esc(t('home_styles'))}</h2><a class="btn sm" href="#/styles">${esc(t('all'))}</a></div>
   <div class="hscroll">${C('styles').map(s => `<a class="card icard" style="width:200px" href="#/style/${s.key}"><div class="pal">${(s.palette || []).map(c => `<span style="background:${esc(c)}"></span>`).join('')}</div><div class="nm">${esc(tx(s.name))}</div><small>${esc(tx(s.features))}</small></a>`).join('')}</div></section>
  <section class="sec"><h2>${esc(t('home_how'))}</h2><div class="steps">${[1, 2, 3, 4].map(i => `<div class="card"><div class="n">0${i}</div><h3>${esc(t('how' + i))}</h3><p class="ink2">${esc(t('how' + i + 't'))}</p></div>`).join('')}</div>
   <div class="row" style="margin-top:14px"><a class="btn" href="#/measure">${esc(t('nav_measure'))}</a><a class="btn" href="#/calc">${esc(t('nav_calc'))}</a><a class="btn" href="#/making">${esc(t('nav_making'))}</a></div></section>`;
});

/* Katalog */
route(/^\/catalog(?:\/([\w-]+))?$/, (el, [cat]) => {
  let q = '';
  const draw = () => {
    const list = C('items').filter(i => (!cat || i.cat === cat) && (!q || (tx(i.name) + ' ' + (i.tags || []).map(g => t('tag_' + g)).join(' ')).toLowerCase().includes(q)));
    $('#cgrid').innerHTML = list.map(itemCard).join('') || `<p class="note">—</p>`;
  };
  const c = cat && byKey('categories', cat);
  el.innerHTML = `<h1>${esc(c ? tx(c.name) : t('nav_catalog'))}</h1>${c ? `<p class="ink2">${esc(tx(c.desc))}</p>` : ''}
   <div class="hscroll" style="margin:12px 0"><a class="btn chip" aria-pressed="${!cat}" href="#/catalog">${esc(t('all'))}</a>${C('categories').map(x => `<a class="btn chip" aria-pressed="${x.key === cat}" href="#/catalog/${x.key}">${esc(tx(x.name))}</a>`).join('')}</div>
   <input id="q" type="search" placeholder="${esc(t('search'))}" aria-label="${esc(t('search'))}" style="max-width:420px;margin-bottom:14px"><div class="grid" id="cgrid"></div>`;
  $('#q').oninput = e => { q = e.target.value.trim().toLowerCase(); draw(); };
  draw();
});

/* Model beti */
route(/^\/item\/([\w-]+)$/, (el, [key]) => {
  const it = byKey('items', key); if (!it) { el.innerHTML = '<p class="note">404</p>'; return; }
  const sp = estimate(it.gen), desc = tx(it.desc) || t('desc_tpl', { name: tx(it.name), cat: catName(it.cat).toLowerCase(), style: styleName(it.style) });
  const gens = it.gen || [];
  const comp = gens.map(g => { const x = mkItem(g.t, g.v, g.o, g.acc), b = E.bbox(E.gen(x).p); return [esc(E.tr('g_' + g.t)), `${Math.round(b[1] - b[0])}×${Math.round(b[3])}×${Math.round(b[5] - b[4])}`, esc(E.cname(x.o.fd))]; });
  el.innerHTML = `<a class="btn sm ghost" href="#/catalog/${it.cat}">← ${esc(catName(it.cat))}</a>
  <div class="two" style="margin-top:12px"><div>
    <div class="card"><div class="thumb" style="aspect-ratio:16/10">${visual(it, it.gen)}</div>${imgOk(it.image) ? '' : `<p class="note" style="margin-top:8px">${esc(t('no_photo'))}</p>`}</div>
    ${gens.length ? `<div class="dwg" style="margin-top:12px">${gens.map(g => `<figure><figcaption>${esc(E.tr('g_' + g.t))}</figcaption>${E.drawSVG(E.gen(mkItem(g.t, g.v, g.o, g.acc)), 'front')}</figure>`).join('')}</div>` : ''}
  </div><div>
    <div class="eyebrow">${esc(catName(it.cat))} · ${esc(styleName(it.style))}</div><h1 style="margin:6px 0">${esc(tx(it.name))}</h1><p class="ink2">${esc(desc)}</p>
    <div class="chips" style="margin:8px 0">${(it.tags || []).map(g => `<span class="tag">${esc(t('tag_' + g))}</span>`).join('')}</div>
    <div class="card" style="margin-top:12px"><small>${esc(gens.length ? t('price_from') : t('price_on_request'))}</small><div class="big">${sp ? money(sp.total) : it.price ? money(it.price[0]) + ' – ' + money(it.price[1]) : '—'}</div><p class="note">${esc(t('prelim'))}</p>
     <div class="row">${gens.length ? `<button class="pri" id="toStudio">${esc(t('open_studio'))}</button><button id="addProj">${esc(t('add_to_project'))}</button>` : ''}<a class="btn" href="#/order?item=${encodeURIComponent(it.key)}">${esc(t('quote'))}</a></div></div>
    ${sp ? `<div class="card" style="margin-top:12px"><h3>${esc(t('specs'))}</h3>${stackTable([[t('composition')], [t('dims'), 1], [t('facade_color')]], comp)}
      <dl class="kv"><dt>${esc(t('sheets'))}</dt><dd>${sp.nSheets}</dd><dt>${esc(t('parts'))}</dt><dd>${sp.parts}</dd><dt>${esc(t('edge'))}</dt><dd>${Math.round(sp.km)} m</dd><dt>${esc(t('hw_count'))}</dt><dd>${sp.hw.filter(h => h.u !== 'm').reduce((a, h) => a + h.q, 0)} ${esc(t('pcs'))}</dd></dl></div>
     <div class="card" style="margin-top:12px"><h3>${esc(t('options'))}</h3><p class="ink2">${esc(t('options_t'))}</p></div>` : ''}
  </div></div>`;
  const ts = $('#toStudio'); if (ts) ts.onclick = () => openInStudio(it, false);
  const ap = $('#addProj'); if (ap) ap.onclick = () => { openInStudio(it, false); toast(t('added')); };
});

/* Stiller */
route(/^\/styles$/, (el) => {
  el.innerHTML = `<h1>${esc(t('nav_styles'))}</h1><div class="grid wide" style="margin-top:14px">${C('styles').map(s => `<a class="card icard" href="#/style/${s.key}">${imgOk(s.image) ? `<div class="thumb"><img src="${esc(s.image)}" alt=""></div>` : `<div class="pal" style="height:90px">${(s.palette || []).map(c => `<span style="background:${esc(c)}"></span>`).join('')}</div>`}<h3>${esc(tx(s.name))}</h3><p class="ink2">${esc(tx(s.features))}</p></a>`).join('')}</div>`;
});
route(/^\/style\/([\w-]+)$/, (el, [key]) => {
  const s = byKey('styles', key); if (!s) { el.innerHTML = '404'; return; }
  const ex = C('items').filter(i => i.style === key).slice(0, 8);
  const row = (k, v) => `<dt>${esc(t(k))}</dt><dd>${esc(tx(v))}</dd>`;
  el.innerHTML = `<a class="btn sm ghost" href="#/styles">← ${esc(t('nav_styles'))}</a><div class="two" style="margin-top:12px"><div>
   ${imgOk(s.image) ? `<div class="card"><img src="${esc(s.image)}" alt="" style="width:100%;border-radius:10px"></div>` : `<div class="card"><div class="pal" style="height:140px">${(s.palette || []).map(c => `<span style="background:${esc(c)}"></span>`).join('')}</div><p class="note">${esc(t('no_photo'))}</p></div>`}
   <div class="grid" style="margin-top:12px">${(s.palette || []).map(c => `<div class="card" style="padding:8px"><div class="swatch">${swatchSVG(c, 'plain', c)}</div><small>${esc(c)}</small></div>`).join('')}</div></div>
   <div><h1>${esc(tx(s.name))}</h1><p class="ink2" style="font-size:17px">${esc(tx(s.features))}</p><dl class="kv">${row('mats', s.materials)}${row('examples', s.furniture)}${row('walls', s.walls)}${row('lighting', s.light)}${row('combos', s.combos)}</dl><button class="pri" id="applyStyle">${esc(t('style_preset'))}</button></div></div>
   ${ex.length ? `<section class="sec"><h2>${esc(t('examples'))}</h2><div class="grid">${ex.map(itemCard).join('')}</div></section>` : ''}`;
  $('#applyStyle').onclick = () => { const p = wp(), it = p.items[p.cur]; const preset = (C('items').find(i => i.style === key && i.gen) || {}).gen; if (it && preset) { const o = preset[0].o; ['kd', 'ft', 'fd', 'hand', 'tt', 'td', 'fin', 'cls'].forEach(k => { if (o[k]) it.o[k] = o[k]; }); saveWP(); location.hash = '#/studio'; } else location.hash = '#/catalog'; };
});

/* Materiallar */
const MKIND = m => (m.group === 'upholstery' ? 'textile' : m.group === 'metal' ? 'metal' : m.group === 'glass' ? (m.key === 'gl_mirror' ? 'metal' : 'glass') : /wood|oak|walnut|ash|veneer|fanera/.test(m.key) ? 'wood' : /marble|granite|quartz|porcelain|artstone|acryl/.test(m.key) && m.group === 'top' ? 'stone' : 'plain');
MS.MKIND = MKIND;
const meter = n => `<span class="meter" aria-label="${n}/5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
route(/^\/materials$/, (el) => {
  const groups = ['board', 'facade', 'top', 'glass', 'metal', 'upholstery'];
  let g = 'board';
  const draw = () => {
    $('#mg').innerHTML = chips(groups.map(x => [x, t('mat_' + x)]), g, 'data-g');
    $('#ml').innerHTML = C('materials').filter(m => m.group === g).map(m => `<details class="card" style="padding:12px"><summary style="list-style:none;cursor:pointer;display:grid;grid-template-columns:72px minmax(0,1fr);gap:12px;align-items:center">
      <div class="swatch">${imgOk(m.image) ? `<img src="${esc(m.image)}" alt="" style="width:100%;height:100%;object-fit:cover">` : swatchSVG(m.hex || '#ddd', MKIND(m), m.key)}</div><div><b>${esc(tx(m.name))}</b><br><small>${esc(tx(m.desc))}</small></div></summary>
      <dl class="kv"><dt>${esc(t('pros'))}</dt><dd>${esc(tx(m.pros))}</dd><dt>${esc(t('cons'))}</dt><dd>${esc(tx(m.cons))}</dd><dt>${esc(t('durability'))}</dt><dd>${meter(m.dur)}</dd><dt>${esc(t('moisture'))}</dt><dd>${meter(m.moist)}</dd>
      <dt>${esc(t('care'))}</dt><dd>${esc(tx(m.care))}</dd><dt>${esc(t('use'))}</dt><dd>${esc(tx(m.use))}</dd><dt>${esc(t('est_price'))}</dt><dd>${esc(tx(m.price))}</dd>${m.thick ? `<dt>${esc(t('thick'))}</dt><dd>${esc(m.thick)}</dd>` : ''}</dl></details>`).join('');
  };
  el.innerHTML = `<h1>${esc(t('nav_materials'))}</h1><p class="note">${esc(t('est_note'))}</p><div class="chips" id="mg" style="margin:12px 0"></div><div class="grid wide" id="ml"></div>`;
  $('#mg').onclick = e => { const b = e.target.closest('[data-g]'); if (b) { g = b.dataset.g; draw(); } };
  draw();
});

/* Reńler hám bet túrleri */
function comboSVG(k, f, tp) {
  const K = E.col(k).hex, F = E.col(f).hex, Tp = E.col(tp).hex;
  return `<svg viewBox="0 0 400 260" role="img"><rect width="400" height="260" fill="#efe9e1"/><rect y="215" width="400" height="45" fill="#cdbca6"/>
  ${[0, 1, 2, 3].map(i => `<rect x="${30 + i * 85}" y="30" width="84" height="70" fill="${F}" stroke="#0002"/><rect x="${66 + i * 85}" y="88" width="14" height="3" fill="#555"/>`).join('')}
  <rect x="30" y="134" width="340" height="10" fill="${Tp}" stroke="#0002"/><rect x="30" y="144" width="340" height="64" fill="${K}"/>
  ${[0, 1, 2, 3].map(i => `<rect x="${32 + i * 85}" y="146" width="81" height="60" fill="${F}" stroke="#0002"/><rect x="${66 + i * 85}" y="152" width="14" height="3" fill="#555"/>`).join('')}
  <rect x="30" y="208" width="340" height="7" fill="#555"/></svg>`;
}
route(/^\/colors$/, (el) => {
  const cl = C('colors'); let k = 'aq', f = 'antracit', tp = 'mramor_aq';
  const sws = (grp, cur, attr) => cl.filter(c => !grp || c.group === grp).map(c => `<button class="sw" ${attr}="${c.key}" aria-pressed="${c.key === cur}" title="${esc(tx(c.name))}" aria-label="${esc(tx(c.name))}" style="background:${esc(c.hex)}"></button>`).join('');
  const group = (g, title) => `<section class="sec"><h2>${esc(t(title))}</h2><div class="grid">${cl.filter(c => c.group === g).map(c => `<div class="card" style="padding:10px"><div class="swatch">${swatchSVG(c.hex, c.wood ? 'wood' : g === 'stone' ? 'stone' : 'plain', c.key)}</div><b style="font-size:14px">${esc(tx(c.name))}</b><br><small>${esc(c.hex)}</small></div>`).join('')}</div></section>`;
  el.innerHTML = `<h1>${esc(t('nav_colors'))}</h1>
   <section class="sec"><h2>${esc(t('combo'))}</h2><p class="ink2">${esc(t('combo_t'))}</p><div class="two"><div class="card" id="cprev"></div><div class="card">
    <label>${esc(t('korpus_color'))}</label><div class="chips" id="ck">${sws('', k, 'data-k')}</div><label>${esc(t('facade_color'))}</label><div class="chips" id="cf">${sws('', f, 'data-f')}</div>
    <label>${esc(t('top_color'))}</label><div class="chips" id="ct">${sws('', tp, 'data-t')}</div><p style="margin-top:12px"><button class="pri" id="capply">${esc(t('apply_studio'))}</button></p></div></div></section>
   ${group('wood', 'col_wood')}${group('solid', 'col_solid')}${group('stone', 'col_stone')}
   <section class="sec"><h2>${esc(t('finishes'))}</h2><div class="grid">${C('finishes').map(x => `<div class="card" style="padding:10px"><div class="swatch"><svg viewBox="0 0 100 100"><defs><radialGradient id="fg${x.key}" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fff" stop-opacity="${(1 - x.rough).toFixed(2)}"/><stop offset=".6" stop-color="#8e8478" stop-opacity="0"/></radialGradient></defs><rect width="100" height="100" fill="${x.metal ? '#a9a39a' : '#bfb4a6'}"/><rect width="100" height="100" fill="url(#fg${x.key})"/></svg></div><b style="font-size:14px">${esc(tx(x.name))}</b><br><small>${esc(t('gloss_f'))}: ${Math.round((1 - x.rough) * 100)}%</small></div>`).join('')}</div></section>`;
  const upd = () => { $('#cprev').innerHTML = comboSVG(k, f, tp); };
  const bind = (id, attr, set) => { $(id).onclick = e => { const b = e.target.closest('[' + attr + ']'); if (!b) return; set(b.getAttribute(attr)); $$(id + ' .sw').forEach(x => x.setAttribute('aria-pressed', x === b)); upd(); }; };
  bind('#ck', 'data-k', v => (k = v)); bind('#cf', 'data-f', v => (f = v)); bind('#ct', 'data-t', v => (tp = v)); upd();
  $('#capply').onclick = () => { const p = wp(), it = p.items[p.cur]; if (it) { it.o.kd = k; it.o.fd = f; it.o.td = tp; saveWP(); } location.hash = '#/studio'; };
});

/* Furnitura */
route(/^\/hardware$/, (el) => {
  const groups = ['hinge', 'drawer', 'lift', 'handle', 'acc'], P = E.prices.hw;
  el.innerHTML = `<h1>${esc(t('nav_hardware'))}</h1>` + groups.map(g => `<section class="sec"><h2>${esc(t('hw_' + g))}</h2><div class="grid wide">${C('hardware').filter(h => h.group === g).map(h => `<div class="card"><div class="row" style="align-items:flex-start;flex-wrap:nowrap">
    <div class="thumb" style="width:72px;flex:none;aspect-ratio:1;color:var(--bronze)">${imgOk(h.image) ? `<img src="${esc(h.image)}" alt="">` : icon(g)}</div><div><b>${esc(tx(h.name))}</b><p class="ink2" style="margin:4px 0">${esc(tx(h.desc))}</p></div></div>
    <dl class="kv"><dt>${esc(t('use'))}</dt><dd>${esc(tx(h.use))}</dd><dt>${esc(t('compat'))}</dt><dd>${esc(tx(h.compat))}</dd>${h.hw && E.HW[h.hw] ? `<dt>${esc(t('base_price'))}</dt><dd>${unitPrice(P[h.hw] ?? E.HW[h.hw][2])} / ${esc(E.tr('u_' + E.HW[h.hw][0]))}</dd>` : ''}</dl></div>`).join('')}</div></section>`).join('') + `<p class="note">${esc(t('est_note'))}</p>`;
});

/* Islep shıǵarıw */
function demo(tk, v, o) { return E.gen(mkItem(tk, v, o)); }
function stageFig(fig) {
  try {
    if (fig === 'cut' || fig === 'cnc') { const sp = E.spec([mkItem('asuy_set', {}, { kd: 'emen_t' })]); const g = sp.sheets.find(x => !/HDF|ХДФ/.test(x.mat)) || sp.sheets[0]; return E.sheetSVG(g.r.sheets[fig === 'cnc' && g.r.sheets[1] ? 1 : 0], g.c); }
    if (fig === 'drawing') return E.drawSVG(demo('shkaf', { W: 1600 }), 'front');
    if (fig === 'design') return E.explodedSVG(demo('asuy_tom', { typ: 'tartpa' }), 0);
    if (fig === 'assembly') return E.explodedSVG(demo('asuy_tom', { typ: 'esik', top: false }), .6);
    if (fig === 'facade') return E.drawSVG(demo('asuy_joq', { W: 800 }), 'front');
    if (fig === 'hardware') return E.drawSVG(demo('asuy_tom', { typ: 'tartpa', top: false }), 'inner');
    if (fig === 'room') return MS.roomSVG ? MS.roomSVG({ L: 4200, W: 3400, H: 2700, open: [{ type: 'door', wall: 'C', pos: 400, w: 900, h: 2100, elev: 0 }, { type: 'window', wall: 'A', pos: 1600, w: 1400, h: 1400, elev: 900 }, { type: 'socket', wall: 'B', pos: 600, w: 80, h: 80, elev: 300 }] }, []) : '';
    if (fig === 'edge') return `<svg viewBox="0 0 400 200" role="img"><rect x="40" y="60" width="300" height="80" fill="#efe7da" stroke="#222" stroke-width="2"/><rect x="40" y="140" width="300" height="8" fill="#9c7a4f"/><path d="M350 144h30" stroke="#9c7a4f" stroke-width="2"/><text x="352" y="134" font-size="16" font-family="Arial" fill="#9c7a4f">2 mm</text><rect x="40" y="52" width="300" height="3" fill="#c7b9a6"/><text x="350" y="60" font-size="14" font-family="Arial" fill="#777">0.4 mm</text></svg>`;
    if (fig === 'drill') { let s = `<svg viewBox="0 0 420 220" role="img"><rect x="20" y="30" width="380" height="160" fill="#fff" stroke="#222" stroke-width="2"/>`; for (let i = 0; i < 10; i++) s += `<circle cx="${60 + i * 32}" cy="70" r="3" fill="none" stroke="#222"/><circle cx="${60 + i * 32}" cy="150" r="3" fill="none" stroke="#222"/>`; s += `<circle cx="60" cy="110" r="17.5" fill="none" stroke="#9c7a4f" stroke-width="2"/><text x="85" y="115" font-size="14" font-family="Arial" fill="#9c7a4f">Ø35</text><text x="60" y="58" font-size="13" font-family="Arial" fill="#555">32 mm</text></svg>`; return s; }
  } catch (e) { console.error(e); }
  return '';
}
route(/^\/making$/, (el) => {
  el.innerHTML = `<h1>${esc(t('nav_making'))}</h1><p class="ink2">${esc(t('making_intro'))}</p><div class="tl" style="margin-top:16px">${C('stages').map(s => {
    const fig = imgOk(s.image) ? `<img src="${esc(s.image)}" alt="">` : stageFig(s.fig);
    return `<div class="card stg"><div><div class="eyebrow">${esc(t('stage'))} ${s.n}</div><h3>${esc(tx(s.name))}</h3><p class="ink2">${esc(tx(s.text))}</p><dl class="kv"><dt>${esc(t('equip'))}</dt><dd>${esc(tx(s.equip))}</dd><dt>${esc(t('mats'))}</dt><dd>${esc(tx(s.mats))}</dd><dt>${esc(t('qc'))}</dt><dd>${esc(tx(s.qc))}</dd></dl></div>
     <div class="fig">${fig || `<div class="ph"><span style="font:600 44px 'Cormorant Garamond',serif;color:var(--bronze)">${s.n}</span>${esc(t('no_photo'))}</div>`}</div></div>`; }).join('')}</div>`;
});

/* Konstrukciya qollanbası */
route(/^\/guide$/, (el) => {
  const specs = (byKey('guides', 'specs') || {}).rows || [];
  el.innerHTML = `<h1>${esc(t('nav_guide'))}</h1><div class="card" style="margin-top:12px"><h2>${esc(t('specs_title'))}</h2><p class="note">${esc(t('specs_note'))}</p>${stackTable([[t('name')], [t('mm_u'), 1]], specs.map(r => [esc(tx(r[0])), esc(r[1])]))}</div>` +
   C('guides').filter(g => g.demo).map(g => { const x = mkItem(g.demo.t, g.demo.v, { kd: 'aq', fd: 'sut' }), G = E.gen(x);
     return `<section class="sec"><h2>${esc(tx(g.name))}</h2><p class="ink2">${esc(tx(g.text))}</p><div class="dwg">${[['front', 'v_front'], ['inner', 'v_inner'], ['side', 'v_side'], ['plan', 'v_plan']].map(([v, c]) => `<figure><figcaption>${esc(t(c))}</figcaption>${E.drawSVG(G, v)}</figure>`).join('')}<figure><figcaption>${esc(t('v_exploded'))}</figcaption>${E.explodedSVG(G)}</figure></div><p class="note">${esc(t('dims_note'))} ${esc(t('specs_note'))}</p></section>`; }).join('');
});

/* Biz haqqımızda / Baylanıs */
function contactRows(c) {
  const r = [];
  if (c.phone) r.push([t('phone'), `<a href="tel:${esc(c.phone.replace(/[^+\d]/g, ''))}">${esc(c.phone)}</a>`]);
  if (c.telegram) r.push([t('telegram'), `<a href="https://t.me/${esc(c.telegram.replace(/^@/, ''))}" target="_blank" rel="noopener">${esc(c.telegram)}</a>`]);
  if (c.instagram) r.push([t('instagram'), `<a href="https://instagram.com/${esc(c.instagram.replace(/^@/, ''))}" target="_blank" rel="noopener">${esc(c.instagram)}</a>`]);
  if (c.email) r.push([t('email'), esc(c.email)]);
  r.push([t('address'), esc(tx(c.address))], [t('hours'), esc(tx(c.hours))]);
  return `<dl class="kv">${r.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${b}</dd>`).join('')}</dl>`;
}
route(/^\/about$/, (el) => { const c = setting('company'); el.innerHTML = `<h1>${esc(t('nav_about'))}</h1><div class="two" style="margin-top:12px"><div class="card"><p style="font-size:17px">${esc(tx(c.about))}</p>${imgOk(c.image) ? `<img src="${esc(c.image)}" alt="" style="width:100%;border-radius:12px;margin-top:10px">` : ''}</div><div class="card"><h3>${esc(t('nav_contact'))}</h3>${contactRows(c)}</div></div><section class="sec"><h2>${esc(t('nav_making'))}</h2><a class="btn" href="#/making">${esc(t('more'))}</a></section>`; });
route(/^\/contact$/, (el) => { const c = setting('company'); el.innerHTML = `<h1>${esc(t('nav_contact'))}</h1><div class="card" style="margin-top:12px;max-width:640px">${contactRows(c)}<a class="btn pri" href="#/order">${esc(t('nav_order'))}</a></div>`; });

MS.itemCard = itemCard;
})(window.MS);
