/* Mebel Studio — admin panel: buyırtpalar, paydalanıwshılar, joybalar, kontent (rolge qarap) */
'use strict';
(function (MS) {
const { E, $, $$, esc, S, t, tx, money, C, toast, api, errMsg, route, imgOk, stackTable, modal, costBreak } = MS;
const COLLS = ['categories', 'items', 'styles', 'materials', 'colors', 'finishes', 'hardware', 'stages', 'guides', 'banners', 'settings'];
const STATUSES = ['new', 'seen', 'measure', 'production', 'delivered', 'cancelled'];
const isI18n = v => v && typeof v === 'object' && !Array.isArray(v) && 'kaa' in v && 'uz' in v && 'ru' in v;
const dt = s => new Date(String(s).replace(' ', 'T') + 'Z').toLocaleString();

async function reloadContent() { const r = await fetch('/api/content', { cache: 'reload' }); S.content = await r.json(); MS.applyContent(); MS.specCache.clear(); }

// Ulıwma kontent redaktorı: kóp tilli maydanlar 3 kiritiwde, súwret júklew, reń, qalǵanı JSON
function editForm(coll, entry, isNew) {
  const data = JSON.parse(JSON.stringify(entry || {})); const sort = data._sort ?? 1000; delete data._sort; const key = data.key || ''; delete data.key;
  const simple = [], rest = {};
  for (const [k, v] of Object.entries(data)) { if (isI18n(v) || k === 'image' || k === 'hex' || typeof v === 'string' || typeof v === 'number') simple.push([k, v]); else rest[k] = v; }
  if (!('image' in data) && ['categories', 'items', 'styles', 'materials', 'hardware', 'stages', 'banners'].includes(coll)) simple.push(['image', '']);
  const field = ([k, v]) => {
    if (isI18n(v)) { const long = (v.kaa || '').length > 60; return `<label>${esc(k)}</label><div class="i18n3">${['kaa', 'uz', 'ru'].map(l => `<div><span>${l.toUpperCase()}</span>${long ? `<textarea data-i="${esc(k)}" data-l="${l}">${esc(v[l])}</textarea>` : `<input data-i="${esc(k)}" data-l="${l}" value="${esc(v[l])}">`}</div>`).join('')}</div>`; }
    if (k === 'image') return `<label>${esc(t('f_image'))}</label><div class="row"><div class="thumb" style="width:90px;aspect-ratio:1" id="imgPrev">${imgOk(v) ? `<img src="${esc(v)}" alt="">` : ''}</div><input data-s="image" value="${esc(v)}" style="flex:1" placeholder="/uploads/…"><label class="btn sm" style="margin:0;color:var(--ink)">${esc(t('a_upload'))}<input type="file" id="upl" accept="image/jpeg,image/png,image/webp" hidden></label></div>`;
    if (k === 'hex') return `<label>${esc(t('f_hex'))}</label><div class="row"><input type="color" data-s="hex" value="${esc(v)}" style="width:70px"><span>${esc(v)}</span></div>`;
    return `<label>${esc(k)}</label><input data-s="${esc(k)}" data-num="${typeof v === 'number' ? 1 : ''}" value="${esc(v)}">`;
  };
  return modal(`<div class="row sp"><h2>${esc(t('cl_' + coll))}</h2><button class="sm" data-close>${esc(t('close'))}</button></div>
   <div class="prm"><div><label>${esc(t('a_key'))}</label><input id="ekey" value="${esc(key)}" ${isNew ? '' : 'readonly'} pattern="[a-zA-Z0-9_-]{1,60}"></div><div><label>${esc(t('a_sort'))}</label><input id="esort" type="number" value="${sort}"></div></div>
   ${coll === 'settings' && key === 'prices' ? `<p class="note">${esc(t('a_prices_hint'))}</p>` : ''}
   ${simple.map(field).join('')}<label>${esc(t('a_json'))}</label><textarea id="erest" style="min-height:160px;font-family:monospace;font-size:13px">${esc(Object.keys(rest).length ? JSON.stringify(rest, null, 1) : '{}')}</textarea>
   <p class="err" id="eerr"></p><div class="row"><button class="pri" id="esave">${esc(t('save'))}</button><button data-close>${esc(t('cancel'))}</button></div>`, (card, close) => {
    const up = card.querySelector('#upl');
    if (up) up.onchange = async () => { const f = up.files[0]; if (!f) return; if (f.size > 6 * 1024 * 1024) { toast('> 6 MB'); return; }
      try { const r = await fetch('/api/admin/upload', { method: 'POST', headers: { authorization: 'Bearer ' + S.token, 'content-type': f.type }, body: f }); const j = await r.json(); if (!r.ok) throw new Error(j.error); card.querySelector('[data-s=image]').value = j.url; card.querySelector('#imgPrev').innerHTML = `<img src="${esc(j.url)}" alt="">`; toast(t('a_uploaded')); } catch (e) { toast(errMsg(e)); } };
    card.querySelector('#esave').onclick = async () => {
      const k = card.querySelector('#ekey').value.trim(); if (!/^[a-zA-Z0-9_-]{1,60}$/.test(k)) { card.querySelector('#eerr').textContent = t('a_key'); return; }
      let out; try { out = JSON.parse(card.querySelector('#erest').value || '{}'); if (!out || typeof out !== 'object' || Array.isArray(out)) throw 0; } catch { card.querySelector('#eerr').textContent = t('a_bad_json'); return; }
      card.querySelectorAll('[data-i]').forEach(i => { (out[i.dataset.i] = out[i.dataset.i] || {})[i.dataset.l] = i.value; });
      card.querySelectorAll('[data-s]').forEach(i => { out[i.dataset.s] = i.dataset.num ? +i.value : i.value; });
      try { await api('PUT', '/api/admin/content/' + coll + '/' + encodeURIComponent(k), { data: out, sort: +card.querySelector('#esort').value || 1000 }); await reloadContent(); close(); toast(t('saved')); MS.render(); } catch (e) { card.querySelector('#eerr').textContent = errMsg(e); }
    };
  });
}

route(/^\/admin(?:\/(\w+))?$/, async (el, [tab]) => {
  const role = S.user && S.user.role; if (!role || role === 'customer') { el.innerHTML = `<div class="card"><h2>${esc(t('a_forbidden'))}</h2></div>`; return; }
  const isAdmin = role === 'admin', tabs = ['orders', 'users', 'projects'].concat(isAdmin ? ['content'] : []);
  tab = tabs.includes(tab) ? tab : 'orders';
  let stats = {}; try { stats = await api('GET', '/api/admin/stats'); } catch {}
  el.innerHTML = `<h1>${esc(t('a_title'))}</h1><div class="stats">${[['a_users', stats.users], ['a_projects', stats.projects], ['a_orders', stats.orders], ['a_new_orders', stats.newOrders]].map(([k, v]) => `<div class="st"><small>${esc(t(k))}</small><b>${v ?? '—'}</b></div>`).join('')}</div>
   <div class="vtabs" style="margin-top:14px">${tabs.map(x => `<a class="btn" role="tab" aria-selected="${x === tab}" href="#/admin/${x}">${esc(t(x === 'content' ? 'a_content' : 'a_' + x))}</a>`).join('')}</div><div id="ab"></div>`;
  const ab = $('#ab');
  try {
    if (tab === 'orders') {
      const list = await api('GET', '/api/admin/orders');
      ab.innerHTML = list.length ? list.map(o => `<details class="box"><summary><span style="flex:1">#${o.id} · ${esc(o.name)} · ${esc(o.phone)}</span><span class="tag">${esc(t('st_' + o.status))}</span></summary>
        <dl class="kv"><dt>${esc(t('a_date'))}</dt><dd>${esc(dt(o.created_at))}</dd><dt>${esc(t('a_client'))}</dt><dd>${esc(o.user_name)} ${o.username ? '@' + esc(o.username) : ''} (tg ${esc(o.tg_id)})</dd><dt>${esc(t('o_estimate'))}</dt><dd>${money(o.total)}</dd>
        ${o.snapshot && o.snapshot.project ? `<dt>${esc(t('o_project'))}</dt><dd>${esc(o.snapshot.project.name)}: ${(o.snapshot.project.data.items || []).map(i => esc(i.name)).join(', ')}</dd>` : ''}${o.snapshot && o.snapshot.estimate && o.snapshot.estimate.item ? `<dt>${esc(t('col_item'))}</dt><dd>${esc(tx((MS.byKey('items', o.snapshot.estimate.item) || {}).name) || o.snapshot.estimate.item)}</dd>` : ''}<dt>${esc(t('o_comment'))}</dt><dd>${esc(o.comment) || '—'}</dd></dl>
        <div class="prm"><div><label>${esc(t('a_status'))}</label><select data-st="${o.id}">${STATUSES.map(s => `<option value="${s}"${s === o.status ? ' selected' : ''}>${esc(t('st_' + s))}</option>`).join('')}</select></div></div>
        <label>${esc(t('a_note'))}</label><textarea data-note="${o.id}">${esc(o.admin_note)}</textarea><div class="row" style="margin:8px 0 12px"><button class="pri sm" data-save="${o.id}">${esc(t('save'))}</button>${o.snapshot && o.snapshot.project ? `<button class="sm" data-open="${o.id}">${esc(t('open_studio'))}</button>` : ''}</div></details>`).join('') : `<p class="note">—</p>`;
      ab.onclick = async e => { const s = e.target.closest('[data-save]'), op = e.target.closest('[data-open]');
        if (s) { const id = s.dataset.save; try { await api('PATCH', '/api/admin/orders/' + id, { status: ab.querySelector(`[data-st="${id}"]`).value, admin_note: ab.querySelector(`[data-note="${id}"]`).value }); toast(t('saved')); } catch (er) { toast(errMsg(er)); } }
        if (op) { const o = list.find(x => String(x.id) === op.dataset.open); MS.loadIntoStudio({ id: null, name: '#' + o.id + ' ' + o.snapshot.project.name, data: o.snapshot.project.data }); } };
    } else if (tab === 'users') {
      const list = await api('GET', '/api/admin/users');
      ab.innerHTML = stackTable([['ID'], [t('name')], ['Telegram'], [t('a_projects'), 1], [t('a_role')]], list.map(u => [u.id, esc(u.name) + (u.username ? ' @' + esc(u.username) : ''), esc(u.tg_id), u.projects,
        isAdmin ? `<select data-role="${u.id}">${['customer', 'manager', 'admin'].map(r => `<option value="${r}"${u.role === r ? ' selected' : ''}>${esc(t('r_' + r))}</option>`).join('')}</select>` : esc(t('r_' + u.role))]));
      ab.onchange = async e => { const s = e.target.closest('[data-role]'); if (!s) return; try { await api('PATCH', '/api/admin/users/' + s.dataset.role, { role: s.value }); toast(t('saved')); } catch (er) { toast(errMsg(er)); } };
    } else if (tab === 'projects') {
      const list = await api('GET', '/api/admin/projects');
      ab.innerHTML = stackTable([[t('name')], [t('a_client')], [t('items'), 1], [t('total'), 1], ['']], list.map(p => [esc(p.name), esc(p.user_name) + (p.username ? ' @' + esc(p.username) : ''), (p.data.items || []).length, money(MS.projTotal(p.data)), `<button class="sm" data-open="${p.id}">${esc(t('open_studio'))}</button>`]));
      ab.onclick = e => { const b = e.target.closest('[data-open]'); if (b) { const p = list.find(x => String(x.id) === b.dataset.open); MS.loadIntoStudio({ id: null, name: p.name + ' (' + p.user_name + ')', data: p.data }); } };
    } else {
      let coll = MS.store.get('ms_acoll', 'items');
      const draw = () => {
        const list = C(coll);
        ab.innerHTML = `<div class="row"><select id="acoll" style="max-width:340px">${COLLS.map(c => `<option value="${c}"${c === coll ? ' selected' : ''}>${esc(t('cl_' + c))}</option>`).join('')}</select><button class="pri" id="aadd">${esc(t('a_add'))}</button></div>
          <div style="margin-top:10px">${list.map(x => `<div class="admin-row"><div class="row" style="flex-wrap:nowrap">${x.hex ? `<span class="sw" style="background:${esc(x.hex)};flex:none"></span>` : imgOk(x.image) ? `<img src="${esc(x.image)}" alt="" style="width:44px;height:44px;object-fit:cover;border-radius:8px">` : ''}<div><b>${esc(tx(x.name || x.title) || x.key)}</b><br><small>${esc(x.key)}${x.cat ? ' · ' + esc(x.cat) : ''}${x.group ? ' · ' + esc(x.group) : ''}</small></div></div>
           <div class="row"><button class="sm" data-ed="${esc(x.key)}">${esc(t('edit'))}</button><button class="sm" data-rm="${esc(x.key)}" aria-label="${esc(t('delete'))}">✕</button></div></div>`).join('')}</div>`;
        $('#acoll').onchange = e => { coll = e.target.value; MS.store.set('ms_acoll', coll); draw(); };
        $('#aadd').onclick = () => { const tmpl = C(coll)[0] || {}; const blank = JSON.parse(JSON.stringify(tmpl, (k, v) => (typeof v === 'string' && k !== 'key' ? '' : v))); delete blank.key; editForm(coll, blank, true); };
      };
      ab.onclick = async e => { const ed = e.target.closest('[data-ed]'), rm = e.target.closest('[data-rm]');
        if (ed) editForm(coll, C(coll).find(x => x.key === ed.dataset.ed), false);
        if (rm) { if (rm.dataset.c !== '1') { rm.dataset.c = '1'; rm.textContent = t('confirm_delete'); return; } try { await api('DELETE', '/api/admin/content/' + coll + '/' + encodeURIComponent(rm.dataset.rm)); await reloadContent(); draw(); } catch (er) { toast(errMsg(er)); } } };
      draw();
    }
  } catch (e) { ab.innerHTML = `<p class="err">${esc(errMsg(e))}</p>`; }
});
})(window.MS);
