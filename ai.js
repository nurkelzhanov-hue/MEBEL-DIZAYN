'use strict';
// AI bólme talqılawı: súwretti Claude (vision) ge jiberip, mebel usınısların hám olardıń súwrettegi ornın (perspektiva tórtmúyeshi) aladı.
const E = globalThis.ENG;

const LANGN = { kaa: 'Karakalpak (Latin script, pure Karakalpak words; furniture trade terms like LDSP, MDF, fasad are fine)', uz: 'Uzbek (Latin script)', ru: 'Russian' };

function typeList() {
  return Object.entries(E.GEN).map(([k, g]) => {
    const dims = g.p.filter(p => p.t === 'n' && /^(W|W1|W2|W3|H|D|L)$/.test(p.k)).map(p => `${p.k} ${p.min}-${p.max} (default ${p.d})`).join(', ');
    return `${k}: ${E.D['g_' + k][2]} [${dims}]`;
  }).join('\n');
}

function buildPrompt(o, colors) {
  return `You are a senior interior and furniture designer working for a furniture factory. Look at the attached photo of a room.
Room type: ${o.room || 'unknown'}. Desired style: ${o.style || 'modern'}. Budget: ${o.budget || 'medium'}.
Task: propose built/cabinet furniture for THIS room and show exactly where each piece goes ON THE PHOTO.

Rules:
- Use only these furniture types (key: description [parameters in mm]):
${typeList()}
- Estimate real sizes from cues in the photo (standard door ≈ 2000–2100 mm high and 800–900 mm wide, ceiling ≈ 2500–2800 mm, socket ≈ 300 mm above floor). Furniture must fit the wall it stands against and must not block doors or windows.
- Choose 2–5 items that a factory can build and that suit the room. Prefer items standing against a visible wall.
- For each item give "quad": the FRONT FACE of the finished furniture as it would appear in this photo, four points [x, y] as fractions of image width and height (0..1), in order top-left, top-right, bottom-right, bottom-left. Bottom points lie on the floor where the furniture stands (for wall-hung items, at their real height). Keep vertical edges vertical, respect perspective (farther = smaller), and keep the quad's proportions consistent with W×H.
- Colours: pick from these keys only: ${colors.join(', ')}. Facade material (ft) from: ${E.FACADES.join(', ')}. Handle from: ${E.HANDLES.join(', ')}.

Reply with JSON ONLY, no markdown, in this shape:
{"summary":"2–3 sentences about the room and the design idea","wall_mm":estimated width in mm of the main wall or null,"palette":["#hex",...4],
 "items":[{"type":"key","name":"short name","W":mm,"H":mm,"D":mm,"kd":"colour key for carcass","fd":"colour key for fronts","ft":"facade key","hand":"handle key","td":"colour key for worktop or stone","why":"one sentence: why here","quad":[[x,y],[x,y],[x,y],[x,y]]}],
 "tips":["2–4 short practical tips"]}
Write summary, name, why and tips in ${LANGN[o.lang] || LANGN.kaa}.`;
}

const num = (v, a, b, d) => { const n = Number(v); return Number.isFinite(n) ? Math.max(a, Math.min(b, n)) : d; };
const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');

function sanitize(raw, colorKeys) {
  const out = { summary: str(raw.summary, 600), wall_mm: raw.wall_mm ? Math.round(num(raw.wall_mm, 500, 20000, 0)) : null,
    palette: (Array.isArray(raw.palette) ? raw.palette : []).filter(c => /^#[0-9a-f]{3,8}$/i.test(c)).slice(0, 6),
    tips: (Array.isArray(raw.tips) ? raw.tips : []).map(x => str(x, 200)).filter(Boolean).slice(0, 5), items: [] };
  const okc = k => (colorKeys.includes(k) ? k : undefined);
  for (const it of (Array.isArray(raw.items) ? raw.items : []).slice(0, 6)) {
    const G = E.GEN[it && it.type]; if (!G) continue;
    const v = {}; for (const p of G.p) if (p.t === 'n') { const src = it[p.k] ?? (p.k === 'W1' ? it.W : p.k === 'L' ? it.D : undefined); if (src !== undefined) v[p.k] = Math.round(num(src, p.min, p.max, p.d)); }
    const q = Array.isArray(it.quad) && it.quad.length === 4 && it.quad.every(pt => Array.isArray(pt) && pt.length === 2 && pt.every(Number.isFinite)) ? it.quad.map(([x, y]) => [num(x, -0.2, 1.2, 0), num(y, -0.2, 1.2, 0)]) : null;
    out.items.push({ type: it.type, name: str(it.name, 60), why: str(it.why, 240), v,
      o: { kd: okc(it.kd), fd: okc(it.fd), td: okc(it.td), ft: E.FACADES.includes(it.ft) ? it.ft : undefined, hand: E.HANDLES.includes(it.hand) ? it.hand : undefined }, quad: q });
  }
  return out;
}

async function analyze(cfg, buf, mime, opts, colorKeys) {
  const body = { model: cfg.model, max_tokens: 2500, messages: [{ role: 'user', content: [
    { type: 'image', source: { type: 'base64', media_type: mime, data: buf.toString('base64') } },
    { type: 'text', text: buildPrompt(opts, colorKeys) }] }] };
  const r = await fetch(cfg.url, { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': cfg.key, 'anthropic-version': '2023-06-01' }, body: JSON.stringify(body), signal: AbortSignal.timeout(90000) });
  const j = await r.json().catch(() => null);
  if (!r.ok || !j) { const e = new Error('ai_upstream'); e.detail = j && j.error ? j.error.type : r.status; throw e; }
  const text = (j.content || []).filter(c => c.type === 'text').map(c => c.text).join('');
  const m = text.match(/\{[\s\S]*\}/); if (!m) throw new Error('ai_bad_reply');
  let raw; try { raw = JSON.parse(m[0]); } catch { throw new Error('ai_bad_reply'); }
  return sanitize(raw, colorKeys);
}

module.exports = { analyze, sanitize, buildPrompt };
