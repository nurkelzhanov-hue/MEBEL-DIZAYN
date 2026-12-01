'use strict';
// Telegram WebApp initData tekseriwi (https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app)
const crypto = require('node:crypto');

function validateInitData(initData, botToken, maxAgeSec) {
  if (!initData || typeof initData !== 'string' || !botToken) return { ok: false, error: 'no_data' };
  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash || !/^[a-f0-9]{64}$/.test(hash)) return { ok: false, error: 'no_hash' };
  params.delete('hash');
  const dcs = [...params.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([k, v]) => `${k}=${v}`).join('\n');
  const secret = crypto.createHmac('sha256', 'WebAppData').update(botToken).digest();
  const calc = crypto.createHmac('sha256', secret).update(dcs).digest('hex');
  if (!crypto.timingSafeEqual(Buffer.from(calc, 'hex'), Buffer.from(hash, 'hex'))) return { ok: false, error: 'bad_hash' };
  const authDate = Number(params.get('auth_date') || 0);
  if (!authDate || Date.now() / 1000 - authDate > (maxAgeSec || 86400)) return { ok: false, error: 'expired' };
  let user = null;
  try { user = JSON.parse(params.get('user') || 'null'); } catch { return { ok: false, error: 'bad_user' }; }
  if (!user || !user.id) return { ok: false, error: 'no_user' };
  return { ok: true, user };
}

// Testler ushın: durıs initData jasaw
function signInitData(fields, botToken) {
  const params = new URLSearchParams(fields);
  const dcs = [...params.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, v]) => `${k}=${v}`).join('\n');
  const secret = crypto.createHmac('sha256', 'WebAppData').update(botToken).digest();
  params.set('hash', crypto.createHmac('sha256', secret).update(dcs).digest('hex'));
  return params.toString();
}

async function sendMessage(botToken, chatId, text, extra) {
  if (!botToken || !chatId) return false;
  try {
    const r = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify(Object.assign({ chat_id: chatId, text, parse_mode: 'HTML', disable_web_page_preview: true }, extra || {})),
      signal: AbortSignal.timeout(8000)
    });
    return r.ok;
  } catch { return false; }
}

module.exports = { validateInitData, signInitData, sendMessage };
