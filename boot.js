/* Mebel Studio — iske túsiriw: Telegram, kiriw, til, kontent */
'use strict';
(async function (MS) {
  const { S, store, api, loadLang, applyContent, render, $, $$ } = MS;
  const tg = S.tg;
  if (tg) { try { tg.ready(); tg.expand(); document.documentElement.classList.add(tg.colorScheme === 'dark' ? 'tg-dark' : 'tg-light'); tg.BackButton.onClick(() => history.back()); tg.onEvent('themeChanged', () => { document.documentElement.classList.remove('tg-dark', 'tg-light'); document.documentElement.classList.add(tg.colorScheme === 'dark' ? 'tg-dark' : 'tg-light'); }); } catch {} }
  try { S.cfg = await (await fetch('/api/config')).json(); } catch { S.cfg = {}; }
  // Kiriw: Telegram initData → server tekseredi; bolmasa saqlanǵan sessiya
  if (tg && tg.initData) { try { const r = await api('POST', '/api/auth/telegram', { initData: tg.initData }); S.token = r.token; S.user = r.user; store.set('ms_token', r.token); } catch (e) { console.warn('telegram auth', e.message); } }
  else if (S.token) { try { S.user = await api('GET', '/api/me'); } catch { S.token = null; store.set('ms_token', null); } }
  const tgLang = tg && tg.initDataUnsafe && tg.initDataUnsafe.user && tg.initDataUnsafe.user.language_code;
  const lang = (S.user && S.user.lang) || store.get('ms_lang', null) || (/^uz/.test(tgLang || navigator.language || '') ? 'uz' : /^ru/.test(tgLang || navigator.language || '') ? 'ru' : 'kaa');
  await loadLang(lang);
  try { const r = await fetch('/api/content'); S.content = await r.json(); applyContent(); } catch { $('#main').innerHTML = '<p class="err">' + MS.t('err_net') + '</p>'; return; }
  $('#langs').onclick = async e => { const b = e.target.closest('[data-l]'); if (!b) return; await loadLang(b.dataset.l); MS.specCache.clear(); if (S.user) { try { await api('PATCH', '/api/me', { lang: b.dataset.l }); } catch {} } render(); };
  $('#menuBtn').onclick = () => $('#drawer').classList.add('open');
  $('#drawer').onclick = e => { if (e.target.id === 'drawer' || e.target.closest('a')) MS.closeDrawer(); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { MS.closeDrawer(); $$('.modal').forEach(m => m.remove()); } });
  window.addEventListener('hashchange', render);
  render();
})(window.MS);
