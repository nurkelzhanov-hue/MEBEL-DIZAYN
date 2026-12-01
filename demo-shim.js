/* DEMO: server ornına brauzer ishindegi API (fetch shim). Tek Claude artifact demo jıynaǵı ushın. */
(function () {
  const CONTENT0 = window.__DEMO_CONTENT, I18N = window.__DEMO_I18N, AI = window.__DEMO_AI;
  const LS = { get(k, d) { try { const v = localStorage.getItem('demo_' + k); return v ? JSON.parse(v) : d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('demo_' + k, JSON.stringify(v)); } catch {} } };
  const db = LS.get('db', null) || { seq: 1, users: [{ id: 1, tg_id: 'demo', name: 'Demo admin', username: 'demo', lang: 'kaa', role: 'admin', created_at: now(), last_seen: now() }], rooms: [], projects: [], orders: [], edits: {} };
  function now() { return new Date().toISOString().slice(0, 19).replace('T', ' '); }
  const save = () => LS.set('db', db);
  const id = () => ++db.seq;
  function content() {
    const c = JSON.parse(JSON.stringify(CONTENT0));
    for (const [k, v] of Object.entries(db.edits)) { const [coll, key] = k.split('|'); const list = c[coll]; if (!list) continue; const i = list.findIndex(x => x.key === key);
      if (v === null) { if (i >= 0) list.splice(i, 1); } else { const d = Object.assign({}, v.data, { key, _sort: v.sort }); if (i >= 0) list[i] = d; else list.push(d); } }
    for (const l of Object.values(c)) l.sort((a, b) => (a._sort || 0) - (b._sort || 0));
    return c;
  }
  const ok = b => new Response(JSON.stringify(b), { status: 200, headers: { 'content-type': 'application/json' } });
  const err = (s, e) => new Response(JSON.stringify({ error: e }), { status: s, headers: { 'content-type': 'application/json' } });
  const me = () => db.users[0];
  const blobToDataURL = b => new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); });
  async function aiAnalyze(blob, q) {
    const use = window.claude && window.claude.use ? await window.claude.use('sample').catch(() => null) : null;
    if (!use) return err(503, 'ai_disabled');
    const lim = use.limits ? await use.limits().catch(() => null) : null; if (lim && !lim.images) return err(503, 'ai_disabled');
    const c = content(), prompt = AI.buildPrompt({ room: q.get('room'), style: q.get('style'), budget: q.get('budget'), lang: q.get('lang') }, c.colors.map(x => x.key));
    try { const r = await use(prompt, { images: [blob], modelTier: 'default' }); const m = r.text.match(/\{[\s\S]*\}/); if (!m) return err(502, 'ai_bad_reply');
      return ok(AI.sanitize(JSON.parse(m[0]), c.colors.map(x => x.key))); }
    catch (e) { return err(e && e.code === 'rate_limited' ? 429 : 502, e && e.code === 'rate_limited' ? 'ai_daily_limit' : 'ai_upstream'); }
  }
  async function handle(method, path, q, body, raw) {
    let m;
    if (path === '/api/config') return ok({ telegram: false, devLogin: false, ai: true, demo: true });
    if (path === '/api/content') return ok(content());
    if (path === '/api/me') { if (method === 'PATCH' && body.lang) { me().lang = body.lang; save(); } return ok(me()); }
    if (path === '/api/logout') return ok({ ok: true });
    for (const coll of ['rooms', 'projects']) {
      if (path === '/api/' + coll) { if (method === 'GET') return ok(db[coll].slice().sort((a, b) => b.updated_at.localeCompare(a.updated_at)));
        const r = { id: id(), user_id: 1, name: String(body.name || '').slice(0, 80), data: body.data || {}, created_at: now(), updated_at: now() }; db[coll].unshift(r); save(); return ok(r); }
      if ((m = path.match(new RegExp('^/api/' + coll + '/(\\d+)$')))) { const r = db[coll].find(x => x.id === +m[1]); if (!r) return err(404, 'not_found');
        if (method === 'GET') return ok(r); if (method === 'DELETE') { db[coll] = db[coll].filter(x => x !== r); save(); return ok({ ok: true }); }
        Object.assign(r, { name: String(body.name || r.name).slice(0, 80), data: body.data, updated_at: now() }); save(); return ok(r); }
    }
    if ((m = path.match(/^\/api\/projects\/(\d+)\/duplicate$/))) { const p = db.projects.find(x => x.id === +m[1]); const r = Object.assign(JSON.parse(JSON.stringify(p)), { id: id(), name: p.name + ' (kóshirme)', updated_at: now() }); db.projects.unshift(r); save(); return ok(r); }
    if (/^\/api\/projects\/\d+\/print-link$/.test(path)) return err(400, 'demo');
    if (path === '/api/orders') { if (method === 'GET') return ok(db.orders.map(o => ({ id: o.id, total: o.total, status: o.status, created_at: o.created_at })));
      if (!/^\+?[0-9 ()-]{7,20}$/.test(body.phone || '')) return err(400, 'bad_phone');
      const p = body.project_id && db.projects.find(x => x.id === +body.project_id);
      const o = { id: id(), user_id: 1, project_id: p ? p.id : null, name: body.name, phone: body.phone, comment: body.comment || '', snapshot: { estimate: body.estimate, project: p ? { name: p.name, data: p.data } : undefined }, total: Math.round((body.estimate && body.estimate.total) || 0), status: 'new', admin_note: '', created_at: now(), updated_at: now() };
      db.orders.unshift(o); save(); return ok({ id: o.id, status: 'new' }); }
    if (path === '/api/admin/stats') return ok({ users: db.users.length, projects: db.projects.length, orders: db.orders.length, newOrders: db.orders.filter(o => o.status === 'new').length });
    if (path === '/api/admin/orders') return ok(db.orders.map(o => Object.assign({}, o, { user_name: me().name, username: me().username, tg_id: me().tg_id })));
    if ((m = path.match(/^\/api\/admin\/orders\/(\d+)$/))) { const o = db.orders.find(x => x.id === +m[1]); if (body.status) o.status = body.status; if (body.admin_note !== undefined) o.admin_note = body.admin_note; save(); return ok({ ok: true }); }
    if (path === '/api/admin/users') return ok(db.users.map(u => Object.assign({}, u, { projects: db.projects.length })));
    if (/^\/api\/admin\/users\/\d+$/.test(path)) return err(400, 'cannot_demote_self');
    if (path === '/api/admin/projects') return ok(db.projects.map(p => Object.assign({}, p, { user_name: me().name, username: me().username })));
    if ((m = path.match(/^\/api\/admin\/content\/(\w+)\/(.+)$/))) { const k = m[1] + '|' + decodeURIComponent(m[2]); db.edits[k] = method === 'DELETE' ? null : { data: body.data, sort: body.sort }; save(); return ok({ ok: true }); }
    if (path === '/api/admin/upload' || path === '/api/photos') return ok({ url: await blobToDataURL(raw) });
    if (path.startsWith('/api/photos/')) return ok({ ok: true });
    if (path === '/api/ai/analyze') return aiAnalyze(raw, q);
    return err(404, 'not_found');
  }
  const realFetch = window.fetch.bind(window);
  window.fetch = async function (input, init) {
    const url = new URL(typeof input === 'string' ? input : input.url, 'https://demo.local'); init = init || {};
    if (url.pathname.startsWith('/i18n/')) { const l = url.pathname.match(/(kaa|uz|ru)/); return ok(I18N[l ? l[1] : 'kaa']); }
    if (!url.pathname.startsWith('/api/')) { if (/^data:/.test(String(input))) return realFetch(input, init); return realFetch(input, init); }
    const method = (init.method || 'GET').toUpperCase(); let body = {}, raw = null;
    if (init.body instanceof Blob) raw = init.body; else if (typeof init.body === 'string') { try { body = JSON.parse(init.body); } catch {} }
    try { return await handle(method, url.pathname, url.searchParams, body, raw); } catch (e) { console.error(e); return err(500, 'server_error'); }
  };
})();
