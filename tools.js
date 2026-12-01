/* Mebel Studio — joybalarım, salıstırıw, PDF esabat, buyırtpa */
'use strict';
(function (MS) {
const { E, $, $$, esc, S, t, tx, money, C, byKey, mkItem, wp, saveWP, setWP, toast, api, errMsg, route, store, haptic, projectData, needLogin, costBreak, linesTable } = MS;

const projTotal = data => { try { return E.spec((data.items || []).filter(i => E.GEN[i.t]), data.opts || {}).total; } catch { return 0; } };
function loadIntoStudio(p) { setWP({ id: p.id, name: p.name, items: (p.data.items || []).filter(i => E.GEN[i.t]), versions: p.data.versions || [], roomId: p.data.roomId || null, opts: p.data.opts || { delivery: true, km: 10, install: true }, photo: p.data.photo || null, cur: 0 }); location.hash = '#/studio'; }
async function openPrint(id) {
  try { const r = await api('POST', '/api/projects/' + id + '/print-link'); const url = location.origin + r.url;
    if (S.tg && S.tg.openLink) S.tg.openLink(url); else window.open(url, '_blank', 'noopener'); toast(t('export_hint')); } catch (e) { toast(errMsg(e)); }
}
function compareView(a, b) {
  const sa = E.spec(a.items, a.opts || {}), sb = E.spec(b.items, b.opts || {}), cats = ['mat', 'edge', 'hw', 'acc', 'prod', 'del', 'ins'];
  const row = (l, x, y, m) => `<tr><td>${esc(l)}</td><td class="r">${m ? money(x) : x}</td><td class="r">${m ? money(y) : y}</td><td class="r">${m ? (y - x >= 0 ? '+' : '−') + money(Math.abs(y - x)) : (y - x)}</td></tr>`;
  const fr = p => p.items.slice(0, 3).map(i => `<figure><figcaption>${esc(i.name)}</figcaption>${E.drawSVG(E.gen(i), 'front', { dims: false })}</figure>`).join('');
  return `<div class="scroll"><table><thead><tr><th></th><th class="r">${esc(a.name)}</th><th class="r">${esc(b.name)}</th><th class="r">${esc(t('diff'))}</th></tr></thead><tbody>
   ${row(t('items'), a.items.length, b.items.length)}${row(t('sheets'), sa.nSheets, sb.nSheets)}${row(t('parts'), sa.parts, sb.parts)}${cats.filter(c => sa.by[c] || sb.by[c]).map(c => row(t('cat_' + c), sa.by[c] || 0, sb.by[c] || 0, 1)).join('')}
   <tr class="cg"><td>${esc(t('total'))}</td><td class="r">${money(sa.total)}</td><td class="r">${money(sb.total)}</td><td class="r">${(sb.total - sa.total >= 0 ? '+' : '−') + money(Math.abs(sb.total - sa.total))}</td></tr></tbody></table></div>
   <div class="two" style="margin-top:12px"><div><h3>${esc(a.name)}</h3><div class="dwg">${fr(a)}</div></div><div><h3>${esc(b.name)}</h3><div class="dwg">${fr(b)}</div></div></div>`;
}

route(/^\/projects$/, async (el) => {
  const W = wp();
  el.innerHTML = `<div class="row sp"><h1>${esc(t('p_title'))}</h1><button class="pri" id="pnew">${esc(t('p_new'))}</button></div>
   <div class="card" style="margin-top:12px"><div class="row sp"><div><div class="eyebrow">${esc(t('current'))}</div><b>${esc(W.name)}</b> · ${W.items.length} ${esc(t('p_items'))} · ${money(projTotal(projectData(W)))}</div><a class="btn" href="#/studio">${esc(t('open'))}</a></div></div>
   <div id="plist" style="margin-top:12px"></div><section class="sec"><h2>${esc(t('compare'))}</h2><p class="note">${esc(t('compare_t'))}</p><div class="row"><select id="ca" style="max-width:320px"></select><select id="cb" style="max-width:320px"></select><button id="cgo">${esc(t('compare'))}</button></div><div id="cres" style="margin-top:12px"></div></section>
   <section class="sec"><h2>${esc(t('my_orders'))}</h2><div id="olist"></div></section>`;
  $('#pnew').onclick = () => { setWP(MS.blankProject()); location.hash = '#/studio'; };
  let list = [];
  if (!S.user) { $('#plist').innerHTML = `<p class="note">${esc(t('need_login'))}</p>`; $('#olist').innerHTML = ''; }
  else {
    try { list = await api('GET', '/api/projects'); } catch (e) { $('#plist').innerHTML = `<p class="err">${esc(errMsg(e))}</p>`; }
    const draw = () => {
      $('#plist').innerHTML = list.length ? `<div class="grid wide">${list.map(p => { const it0 = (p.data.items || []).find(i => E.GEN[i.t]); return `<div class="card"><div class="thumb">${it0 ? E.drawSVG(E.gen(it0), 'front', { dims: false }) : ''}</div>
        <h3 style="margin-top:8px" data-name="${p.id}">${esc(p.name)}</h3><small>${(p.data.items || []).length} ${esc(t('p_items'))} · ${esc(t('p_updated'))}: ${esc(new Date(p.updated_at.replace(' ', 'T') + 'Z').toLocaleDateString())}</small><div class="price" style="margin:6px 0">${money(projTotal(p.data))}</div>
        <div class="row"><button class="pri sm" data-open="${p.id}">${esc(t('open'))}</button><button class="sm" data-ren="${p.id}">${esc(t('rename'))}</button><button class="sm" data-dup="${p.id}">${esc(t('duplicate'))}</button><button class="sm" data-pdf="${p.id}">${esc(t('export_pdf'))}</button><a class="btn sm" href="#/order?project=${p.id}">${esc(t('quote'))}</a><button class="sm" data-del="${p.id}">${esc(t('delete'))}</button></div></div>`; }).join('')}</div>` : `<p class="note">${esc(t('p_empty'))}</p>`;
      const opts = list.map(p => [`p${p.id}`, p.name]).concat((W.versions || []).map((v, i) => [`v${i}`, W.name + ' · ' + v.name])).concat([['cur', t('current') + ': ' + W.name]]);
      $('#ca').innerHTML = opts.map(([v, l], i) => `<option value="${esc(v)}"${i === 0 ? ' selected' : ''}>${esc(l)}</option>`).join(''); $('#cb').innerHTML = opts.map(([v, l], i) => `<option value="${esc(v)}"${i === 1 ? ' selected' : ''}>${esc(l)}</option>`).join('');
    };
    draw();
    const find = v => v === 'cur' ? projectData(W) && { name: W.name, items: W.items, opts: W.opts } : v[0] === 'p' ? (p => p && { name: p.name, items: (p.data.items || []).filter(i => E.GEN[i.t]), opts: p.data.opts })(list.find(p => 'p' + p.id === v)) : (x => x && { name: W.name + ' · ' + x.name, items: x.items, opts: W.opts })((W.versions || [])[+v.slice(1)]);
    $('#cgo').onclick = () => { const a = find($('#ca').value), b = find($('#cb').value); $('#cres').innerHTML = a && b ? compareView(a, b) : ''; };
    $('#plist').onclick = async e => {
      const g = a => e.target.closest('[' + a + ']'), id = b => +b.getAttribute(b.getAttributeNames().find(n => n.startsWith('data-')));
      let b;
      if ((b = g('data-open'))) loadIntoStudio(list.find(p => p.id === id(b)));
      else if ((b = g('data-dup'))) { try { const r = await api('POST', '/api/projects/' + id(b) + '/duplicate'); list.unshift(r); draw(); } catch (er) { toast(errMsg(er)); } }
      else if ((b = g('data-pdf'))) openPrint(id(b));
      else if ((b = g('data-ren'))) { const p = list.find(x => x.id === id(b)), h = $(`[data-name="${p.id}"]`); h.innerHTML = `<input type="text" maxlength="80" value="${esc(p.name)}"><button class="sm pri">${esc(t('save'))}</button>`; h.querySelector('button').onclick = async () => { const nm = h.querySelector('input').value.trim() || p.name; try { const r = await api('PUT', '/api/projects/' + p.id, { name: nm, data: p.data }); Object.assign(p, r); if (W.id === p.id) { W.name = nm; saveWP(); } draw(); } catch (er) { toast(errMsg(er)); } }; }
      else if ((b = g('data-del'))) { if (b.dataset.c !== '1') { b.dataset.c = '1'; b.textContent = t('confirm_delete'); return; } try { await api('DELETE', '/api/projects/' + id(b)); list = list.filter(p => p.id !== id(b)); if (W.id === id(b)) { W.id = null; saveWP(); } draw(); } catch (er) { toast(errMsg(er)); } }
    };
    try { const orders = await api('GET', '/api/orders'); $('#olist').innerHTML = orders.length ? MS.stackTable([['#'], [t('a_date')], [t('o_estimate'), 1], [t('a_status')]], orders.map(o => ['#' + o.id, esc(new Date(o.created_at.replace(' ', 'T') + 'Z').toLocaleDateString()), money(o.total), `<span class="tag">${esc(t('st_' + o.status))}</span>`])) : `<p class="note">—</p>`; } catch {}
  }
  if (!S.user) { $('#ca').innerHTML = (W.versions || []).map((v, i) => `<option value="v${i}">${esc(v.name)}</option>`).join('') + `<option value="cur">${esc(t('current'))}</option>`; $('#cb').innerHTML = $('#ca').innerHTML; $('#cgo').onclick = () => { const f = v => v === 'cur' ? { name: W.name, items: W.items, opts: W.opts } : (x => x && { name: x.name, items: x.items, opts: W.opts })(W.versions[+v.slice(1)]); const a = f($('#ca').value), b = f($('#cb').value); $('#cres').innerHTML = a && b ? compareView(a, b) : ''; }; }
});

/* Buyırtpa */
route(/^\/order(?:\?(.*))?$/, async (el, [qs]) => {
  const q = new URLSearchParams(qs || ''), W = wp();
  if (!S.user) { el.innerHTML = `<h1>${esc(t('o_title'))}</h1>`; const d = document.createElement('div'); el.appendChild(d); needLogin(d); return; }
  let projects = []; try { projects = await api('GET', '/api/projects'); } catch {}
  const item = q.get('item') && byKey('items', q.get('item'));
  let sel = q.get('project') || (W.id ? String(W.id) : (projects[0] ? String(projects[0].id) : ''));
  const est = () => { if (item) { if (item.gen) { const s = MS.estimate(item.gen); return { total: s.total, by: s.by, item: item.key }; } return { total: item.price ? item.price[0] : 0, item: item.key }; }
    const p = projects.find(x => String(x.id) === sel); if (!p) return null; const s = E.spec((p.data.items || []).filter(i => E.GEN[i.t]), p.data.opts || {}); return { total: s.total, by: s.by, items: (p.data.items || []).map(i => i.name) }; };
  el.innerHTML = `<h1>${esc(t('o_title'))}</h1><div class="two" style="margin-top:12px"><form class="card" id="of" novalidate>
   ${item ? `<p><b>${esc(tx(item.name))}</b></p>` : `<label for="opr">${esc(t('o_project'))}</label><select id="opr"><option value="">${esc(t('o_none'))}</option>${projects.map(p => `<option value="${p.id}"${String(p.id) === sel ? ' selected' : ''}>${esc(p.name)}</option>`).join('')}</select>`}
   <label for="on">${esc(t('o_name'))} *</label><input id="on" required maxlength="80" autocomplete="name" value="${esc(S.user.name || '')}">
   <label for="op">${esc(t('o_phone'))} *</label><input id="op" required type="tel" inputmode="tel" maxlength="32" autocomplete="tel" placeholder="+998 __ ___ __ __">
   <label for="oc">${esc(t('o_comment'))}</label><textarea id="oc" maxlength="1000"></textarea>
   <p class="err" id="oerr" role="alert"></p><button class="pri" type="submit" id="osub">${esc(t('o_submit'))}</button></form><div class="card" id="oest"></div></div>`;
  const drawEst = () => { const e = est(); $('#oest').innerHTML = e ? `<small>${esc(t('o_estimate'))}</small><div class="big">${money(e.total)}</div>${e.by ? costBreak({ by: e.by, total: e.total }) : ''}<p class="note">${esc(t('prelim'))}</p>` : `<p class="note">${esc(t('o_none'))}</p>`; };
  drawEst(); const opr = $('#opr'); if (opr) opr.onchange = e => { sel = e.target.value; drawEst(); };
  if (!projects.length && W.items.length && !item) $('#oest').insertAdjacentHTML('beforeend', `<p class="note">${esc(t('unsaved'))}</p>`);
  $('#of').onsubmit = async e => { e.preventDefault(); const name = $('#on').value.trim(), phone = $('#op').value.trim();
    if (!name || !phone) { $('#oerr').textContent = t('o_required'); return; } if (!/^\+?[0-9 ()-]{7,20}$/.test(phone)) { $('#oerr').textContent = t('o_bad_phone'); return; }
    $('#osub').disabled = true;
    try { const r = await api('POST', '/api/orders', { name, phone, comment: $('#oc').value.trim(), project_id: !item && sel ? +sel : undefined, estimate: est() });
      haptic('medium'); el.innerHTML = `<div class="card" style="max-width:560px;margin:30px auto;text-align:center"><h1>${esc(t('o_sent'))}</h1><p class="ink2">#${r.id} · ${esc(t('o_sent_t'))}</p><a class="btn pri" href="#/projects">${esc(t('my_orders'))}</a></div>`; }
    catch (er) { $('#oerr').textContent = errMsg(er); $('#osub').disabled = false; } };
});
MS.loadIntoStudio = loadIntoStudio; MS.compareView = compareView; MS.projTotal = projTotal;
})(window.MS);
