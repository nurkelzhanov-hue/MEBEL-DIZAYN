/* Joyba esabatı (basıp shıǵarıw → PDF) */
'use strict';
(async function () {
  const E = window.ENG, $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tok = new URLSearchParams(location.search).get('t') || '';
  $('#pr').onclick = () => window.print();
  try {
    const p = await (await fetch('/api/print/' + encodeURIComponent(tok))).json();
    if (!p || !p.data) throw new Error('expired');
    const lang = ['kaa', 'uz', 'ru'].includes(p.lang) ? p.lang : 'kaa';
    const T = await (await fetch('/i18n/' + lang + '.json')).json(), t = k => T[k] ?? k;
    const content = await (await fetch('/api/content')).json(), tx = o => (o == null ? '' : typeof o === 'string' ? o : o[lang] ?? o.kaa ?? '');
    E.setLang(lang); E.setColors(content.colors); const pr = (content.settings.find(s => s.key === 'prices') || {}); E.setPrices({ pr: pr.pr || {}, hw: pr.hw || {} });
    const company = content.settings.find(s => s.key === 'company') || {};
    const money = n => Math.round(Math.round(n / 1000) * 1000).toLocaleString('ru-RU').replace(/[  ,]/g, ' ') + ' ' + t('uzs');
    const items = (p.data.items || []).filter(i => E.GEN[i.t]), sp = E.spec(items, p.data.opts || {});
    document.title = p.name; $('#hint').textContent = t('export_hint');
    const tb = (head, rows) => `<table><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
    const kr = e => [e[0] || e[1] ? `2mm: ${e[0] ? 'U' + e[0] : ''}${e[1] ? ' Q' + e[1] : ''}` : '', e[2] || e[3] ? `0.4mm: ${e[2] ? 'U' + e[2] : ''}${e[3] ? ' Q' + e[3] : ''}` : ''].filter(Boolean).join(' · ') || '—';
    let h = `<h1>${esc(p.name)}</h1><p>${esc(company.name || 'Mebel Studio')} · ${esc(company.phone || '')} · ${new Date().toLocaleDateString()}</p><p><b>${esc(t('total'))}: ${money(sp.total)}</b></p><p class="note">${esc(t('prelim'))}</p>`;
    for (const it of items) { const g = E.gen(it);
      h += `<h2 class="pb">${esc(it.name)}</h2><p>${esc(E.tr('g_' + it.t))} · ${E.GEN[it.t].p.map(q => esc(E.tr(q.l)) + ': ' + (q.t === 'b' ? (it.v[q.k] ? t('yes') : t('no')) : q.t === 's' ? esc(E.tr((q.opt.find(o => o[0] === it.v[q.k]) || [, ''])[1])) : it.v[q.k] + (q.s === 1 ? '' : ' mm'))).join(' · ')}</p>
        <p>${esc(t('board'))}: ${esc(E.tr('b_' + it.o.bm))} · ${esc(t('korpus_color'))}: ${esc(E.cname(it.o.kd))} · ${esc(t('facade'))}: ${esc(E.tr('f_' + it.o.ft))}, ${esc(E.cname(it.o.fd))} · ${esc(t('handle'))}: ${esc(t('h_' + it.o.hand))} · ${esc(t('hw_class'))}: ${esc(t('c_' + it.o.cls))}</p>
        <div class="g">${[['front', 'v_front'], ['inner', 'v_inner'], [(g.walls || []).length > 1 ? 'plan' : 'side', (g.walls || []).length > 1 ? 'v_plan' : 'v_side']].map(([v, c]) => `<figure><figcaption>${esc(t(c))}</figcaption>${E.drawSVG(g, v)}</figure>`).join('')}<figure><figcaption>${esc(t('v_exploded'))}</figcaption>${E.explodedSVG(g)}</figure></div>`; }
    h += `<h2 class="pb">${esc(t('detail'))}</h2>` + tb([t('name'), t('col_q'), t('col_price'), t('col_sum')], sp.lines.map(l => [`${esc(t('cat_' + l.cat))}: ${esc(l.n)}`, l.u === 'pct' ? '' : String(l.q).replace('.', ',') + ' ' + esc(E.tr('u_' + l.u)), l.u === 'pct' ? '' : money(l.p), money(l.s)])) + `<p><b>${esc(t('total'))}: ${money(sp.total)}</b></p>`;
    h += `<h2 class="pb">${esc(t('cut_list'))}</h2><p class="note">${esc(t('edge_note'))}</p>` + tb([t('col_no'), t('col_item'), t('col_part'), t('col_L'), t('col_W'), t('col_t'), t('col_q'), t('col_mat'), t('col_edge')], sp.cuts.map(c => [c.pos, esc(c.item), esc(E.partName(c)), c.L, c.W, c.t, c.q, esc(c.mat), kr(c.e)]));
    h += `<h2 class="pb">${esc(t('view_cut'))}</h2><p class="note">${esc(t('sheet_note'))}</p><div class="g">${sp.sheets.flatMap(g => g.r.sheets.map((s, i) => `<figure><figcaption>${esc(g.mat)} · ${i + 1}/${g.r.sheets.length} (${Math.round(s.use * 100)}%)</figcaption>${E.sheetSVG(s, g.c)}</figure>`)).join('')}</div>`;
    $('#doc').innerHTML = h;
  } catch (e) { $('#doc').innerHTML = '<p>Link expired / Siltemeniń múddeti ótken / Срок ссылки истёк.</p>'; }
})();
