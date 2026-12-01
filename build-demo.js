// Claude artifact ushın bir fayllı DEMO jıynaw: node tools/build-demo.js → dist/demo.html
const fs = require('fs'), path = require('path'), R = p => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');
require('../public/js/engine.js');
const seed = require('../content/seed');
const content = {}; for (const [c, list] of Object.entries(seed)) content[c] = list.map((x, i) => Object.assign({}, x, { _sort: (i + 1) * 10 }));
const i18n = {}; for (const l of ['kaa', 'uz', 'ru']) i18n[l] = JSON.parse(R('public/i18n/' + l + '.json'));
const aiSrc = `(function(){const module={exports:{}};${R('lib/ai.js').replace("'use strict';", '')};window.__DEMO_AI=module.exports;})();`;
let core = R('public/js/core.js')
  .replace("token: store.get('ms_token', null)", "token: 'demo'")
  .replace("const imgOk = u => typeof u === 'string' && (", "const imgOk = u => typeof u === 'string' && (/^data:image\\/(png|jpe?g|webp);base64,/.test(u) || ");
const js = [R('public/js/engine.js'),
  'window.__DEMO_CONTENT=' + JSON.stringify(content).replace(/</g, '\\u003c') + ';window.__DEMO_I18N=' + JSON.stringify(i18n).replace(/</g, '\\u003c') + ';',
  aiSrc, R('tools/demo-shim.js'), core, R('public/js/pages.js'), R('public/js/studio.js'), R('public/js/tools.js'), R('public/js/photo.js'), R('public/js/planner.js'), R('public/js/admin.js'), R('public/js/boot.js')];
let html = R('public/index.html')
  .replace('<script src="https://telegram.org/js/telegram-web-app.js"></script>\n', '')
  .replace('<link rel="stylesheet" href="/css/app.css">', () => '<style>' + R('public/css/app.css') + '</style>')
  .replace(/<script src="\/js\/[^"]+"><\/script>\n?/g, '');
html = html.replace('</body>', () => js.map(s => '<script>' + s.replace(/<\/script/gi, '<\\/script') + '</script>').join('\n') + '\n</body>');
fs.mkdirSync(path.join(__dirname, '..', 'dist'), { recursive: true });
fs.writeFileSync(path.join(__dirname, '..', 'dist', 'demo.html'), html);
console.log('dist/demo.html', (html.length / 1024).toFixed(0), 'KB');
