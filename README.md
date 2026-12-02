# Mebel Studio — Telegram Mini App

> **Mebel Studio Pro** (2026-dekabr): `#/studio` — premium jumıs keńisligi (haqıyqıy 3D mexanizmler, detallar aǵashı, exploded, montaj, sızılma, raskroy, baha). Klassik redaktor: `#/studio-classic`. Tolıq esabat, múmkinshilikler matricası, testler hám sheklengen bólimler: [`docs/PRO_REPORT.md`](docs/PRO_REPORT.md).

Mebel dizaynı hám islep shıǵarıw platforması: katalog, interer stilleri, 3D studiya, texnikalıq sızılma, raskroy, furnitura esabı, bólmeni ólshew, baha kalkulyatorı, joybalar, buyırtpa hám admin panel. Tiller: qaraqalpaq, ózbek hám rus.

## Ne bar

| Bólim | Ne isleydi |
|---|---|
| Katalog | 12 kategoriya, 124 model. Hár modelde sızılma, quramı, texnikalıq maǵlıwmat hám shamalı baha bar. |
| Interer stilleri | 12 stil: palitrası, materialları, diywalları, jaqtılıǵı, úylesimleri. Stildi studiyada qollanıw múmkin. |
| 3D studiya | 41 parametrlik mebel túri (Three.js). Asxana túrleri: tuwrı, L, U, G, parallel, aral, yarım aral. Ólshem, korpus taxtası, fasad, reń, bet túri, tutqa, furnitura klası, stol ústi, LED hám aksessuarlar ózgertiledi. Versiyalar saqlanadı. |
| Sızılma | Sırtqı, ishki (fasadlarsız), qaptal kesimi yamasa plan hám bólshekli jıynaw sxeması. Ólshemler mm-de. |
| Raskroy | Detallar 2800×2070 listlerge jaylastırıladı. Detallar diziminde kromka da kórsetiledi. |
| Furnitura | Topsa, tartpa jónelticileri, tutqalar, ayaqlar, konfirmat, asqıshlar, kupe sisteması, lameller hám LED avtomat esaplanadı. |
| 3D planlawshı | PRO100 hám «Моя кухня» sıyaqlı: bólme diywalları, esik hám áyneklerimen 3D-de. Mebeller súyrep qoyıladı, diywalǵa (avtomat burılıp) hám bir-birine jabısadı. Perspektiva, joqarıdan hám hár diywal kórinisi bar. Kamera tárepindegi diywallar jasırınadı. 2D planda diywallarǵa shekem aralıq kórsetiledi. Ústpe-úst túsiw, bólmeden shıǵıw hám esik yamasa áynek aldına túsiw tekseriledi. Avtomat jaylastırıw, buraw, dál koordinata hám klaviatura menen basqarıw bar. Standart asxana modulları, texnika, erkin detal hám erkin modul qosıladı. |
| Foto dizayn (AI) | Bólme súwretin túsiresiz, AI onı talqılap, mebellerdi súwrettiń ózine perspektivaǵa sáykes avtomat qoyadı. Mebeldi barmaq penen jıljıtıwǵa, burıshların tartıp dúzetiwge, reńin ózgertiwge hám «Aldın / Keyin» kóriwge boladı. Nátiyje súwret bolıp saqlanadı. Usı mebellerdiń bahası, sızılması hám raskroyı tolıq esaplanadı. |
| Kamera (AR) | Android-taǵı Chrome-da tolıq AR: bólme boyınsha júrip ólshew. iPhone-da hám Telegram ishinde kamera + giroskop rejimi. Múyeshlerge noqat qoyılsa, diywal uzınlıǵı, biyiklik, maydan hám perimetr ózi shıǵadı. Mebel haqıyqıy ólshemde qoyıladı, diywalǵa sıydırıladı, sońınan bólme hám mebeller 3D planlawshıǵa ótkeriledi. Ólshemler shamalı, ruletka menen tekseriw kerek. |
| Bólmeni ólshew | Bólme planı, diywallar, esik, áynek, rozetka, suw hám gaz shıǵıwları. Mebel planǵa qoyıladı, ústpe-úst túsiw tekseriledi. |
| Baha kalkulyatorı | Baha material, furnitura, islep shıǵarıw, aksessuarlar, jetkerip beriw hám ornatıw boyınsha bólinip shıǵadı. UZS hám USD. |
| Joybalarım | Jasaw, atın ózgertiw, kóshirme alıw, óshiriw, eki joybanı salıstırıw, PDF esabat, baha soraw. |
| Admin panel | Buyırtpalar (status, eskertpe), paydalanıwshılar (roller), joybalar. Kontent hám bahalar ózgertiledi, súwret júklenedi. |

Bahalar hám kórsetkishler shamalı. Hámmesi admin panelde ózgertiledi: Kontent → Sazlamalar → `prices`.

## Eki nusqanıń wazıypası

- **Server nusqası (`npm start`)** — tiykarǵı hám isenimli jumıs ornı. SQLite bazası, Telegram arqalı qáwipsiz kiriw, AI API, buyırtpalar hám admin funkciyaları serverde isleydi.
- **GitHub Pages (`dist/github/index.html`)** — brauzerdegi jeke demo. Joybalar hám sazlamalar sol qurılǵınıń `localStorage`-ında saqlanadı; basqa qurılǵı menen avtomat sinxronlanbaydı. Server API, qáwipsiz admin kiriwi hám serverdegi AI API joq. GitHub Pages nusqasın real buyırtpalar ushın server ornına qollanbań.

Eki nusqanı birge qollanıw usınısı: GitHub Pages — kórsetiw/testlew ushın, server nusqası — kúndelikli jeke jumıs hám haqıyqıy maǵlıwmatlar ushın. GitHub Pages faylı serverge qosılǵan emes, sonlıqtan onıń `localStorage` maǵlıwmatları serverge ózinen-ózi kóshpeydi.

Admin panelde **Backup júklep alıw** arqalı jeke paydalanıwshınıń joybaları, bólmeleri, buyırtpaları hám kontent sazlamaların JSON formatında saqlap alıwǵa boladı. Bul backup súwret fayllarınıń ózin emes, olardıń atların/siltemelerin saqlaydı; `uploads/` papkasın da bólek backup etiń.

## Ornatıw

Node.js **22.13 yamasa jańarıǵı** kerek. Sırtqı paket kerek emes: maǵlıwmatlar bazası Node-tıń ishki SQLite-ı.

```bash
cp .env.example .env      # BOT_TOKEN, ADMIN_TG_IDS, WEBAPP_URL hám basqaların kiritiń
npm start                 # http://localhost:3000
```

Server nginx artında islese, `.env` faylına `TRUST_PROXY=1` jazıń. Sonda sorawlar sheklewi hár paydalanıwshınıń IP-si boyınsha isleydi.

Birinshi iske túsirgende baslanǵısh kontent bazaǵa jazıladı (`data/studio.db`). `npm run reseed` kontentti baslanǵısh túrine qaytaradı. Paydalanıwshılar, joybalar hám buyırtpalar saqlanıp qaladı.

## Telegram bot

1. @BotFather → `/newbot` → tokendi `.env` faylındaǵı `BOT_TOKEN`-ǵa jazıń.
2. Serverdi HTTPS mánzilge shıǵarıń (VPS + nginx + Let's Encrypt, yamasa Render, Railway). Mánzildi `WEBAPP_URL`-ǵa jazıń.
3. @BotFather → `/mybots` → Bot Settings → Menu Button → `WEBAPP_URL`.
4. (Qálesińiz) `/start` basılǵanda Mini App túymesi shıqsın desińiz, webhook ornatıń:
   ```bash
   curl "https://api.telegram.org/bot<TOKEN>/setWebhook?url=<WEBAPP_URL>/api/bot/webhook&secret_token=<WEBHOOK_SECRET>"
   ```
5. Óz Telegram ID-ińizdi (@userinfobot bildiredi) `ADMIN_TG_IDS`-ǵa jazıń. Kirgenińizde admin bolasız. Menejerlerdi admin paneldegi «Paydalanıwshılar» bóliminde tayınlaysız.
6. Jańa buyırtpa xabarları kelsin desińiz, `ADMIN_CHAT_ID`-ǵa ID jazıń.

Kiriw qáwipsizligi: Telegram `initData` serverde HMAC-SHA256 penen tekseriledi, 24 saattan eski maǵlıwmat qabıl etilmeydi. Sessiya tokeni 30 kún jaramlı.

## AI (foto dizayn)

1. https://console.anthropic.com saytında API gilt alıń hám `.env` faylındaǵı `ANTHROPIC_API_KEY`-ǵa jazıń.
2. Serverdi qayta iske túsiriń. «Foto dizayn» betinde súwret tańlanǵanda AI avtomat isleydi.
3. AI tek Telegram arqalı kirgen paydalanıwshılarǵa isleydi. Bir klient bir kúnde `AI_DAILY_LIMIT` ret soraw jiberiwi múmkin (baslanǵısh mánisi 20). Bir súwretti talqılaw shama menen bir neshe cent turadı, bahası Anthropic tarifine baylanıslı.
4. Gilt bolmasa, foto dizayn qolda isleydi: mebeldi studiyadan qosıp, súwretke qoyıp dúzetiwge boladı.

AI ólshem hám orındı súwretten shama menen anıqlaydı. Mebeldiń súwrettegi ornın qolda dúzetiw múmkin. Buyırtpadan aldın ólshew kerek. Súwretler `uploads/p/` papkasında tosınnan qoyılǵan atlar menen saqlanadı: onı tek siltemesi barlar kóre aladı.

## Roller

- **customer** — joybalar, bólmeler, buyırtpalar (tek óziniki).
- **manager** — buyırtpalar, paydalanıwshılar dizimi hám joybalar.
- **admin** — hámmesi: kontent, bahalar, súwret júklew, roller.

## Dúzilis

```
server.js            HTTP server, API, qáwipsizlik, statik fayllar
lib/db.js            SQLite sxeması hám baslanǵısh kontent
lib/telegram.js      initData tekseriwi, bot xabarları
content/             baslanǵısh kontent (kategoriyalar, modeller, materiallar, stiller…)
public/js/engine.js  parametrlik mebel motorı (detallar, furnitura, sızılma, raskroy, baha)
public/js/*.js       interfeys betleri
public/i18n/*.json   interfeys tekstleri (kaa / uz / ru) — derek: tools/i18n_src.py
```

## Súwretler haqqında

Katalog kartochkalarında hám modellerde motor sızǵan haqıyqıy sızılmalar kórsetiledi. Real foto joq. Material úlgileri prosedura menen sızılǵan. Real foto qosıw ushın: Admin panel → Kontent → kerekli bólim → «Súwret júklew» (JPG, PNG, WebP, 6 MB-ǵa shekem). Júklengen súwret sızılmanıń ornına kórinedi.

## Tekseriw

Qáwipsizlik smoke-testlerin iske túsiriw:

```bash
npm test
```

Server hám frontend JavaScript sintaksisin tekseriw:

```bash
node --check server.js
for f in lib/*.js public/js/*.js tools/*.js content/*.js; do node --check "$f"; done
```

GitHub Pages hám demo faylların qayta jıynaw:

```bash
node tools/build-demo.js
```

API: 34 test (kiriw, soxta hám eski initData, roller, joybalar, bólmeler, buyırtpalar, kontent, súwret júklew, qáwipsizlik). Brauzer: barlıq betler úsh tilde, 38 mebel túri studiyada, ólshew, kalkulyator, joybalar, salıstırıw, buyırtpa, admin kontent redaktorı, PDF beti, mobil kórinis.


## 2026-12-02 jańartıwı

- Telegram `initData` tekseriwine keleshektegi waqıt belgisi ushın sheklew qosıldı.
- Statik fayl jolın tekseriw `path.relative` arqalı qáwipsizlestirildi.
- Rate-limit ushın klient jiberetuǵın `X-Forwarded-For` baslığına isenim alıp taslandı.
- Admin panelge jeke maǵlıwmatlar ushın JSON backup júklew qosıldı.
- Telegram kiriw qáwipsizligi ushın 5 avtomat test qosıldı.
- `dist/github/index.html` hám demo faylı qayta jıynaldı.


## Premium 3D design update — 2026-12-02

- Reworked the Studio 3D renderer with ACES filmic tone mapping, sRGB output, softer multi-source studio lighting, improved shadow settings and a warmer architectural showroom backdrop.
- Replaced flat wood shading with procedural grain and micro-surface textures; added physically based finish response for painted fronts, stone/worktops, glass and metal.
- Softened technical edge outlines to reduce the toy/block-model appearance.
- Upgraded the SVG product thumbnails with material gradients, glass/metal finishes, softer outlines and a subtle shadow treatment.
- Refined the Studio workspace, material editor, catalog cards, navigation tabs and responsive controls with a restrained premium furniture-showroom visual system.
- Rebuilt both the single-file demo and GitHub Pages distribution after the changes.

The 3D scene remains a real-time parametric preview based on the existing furniture geometry. Photorealistic final renders, exact manufacturer-specific hardware models, physically measured room scans and CNC post-processors remain separate future engineering stages; the preview must not be treated as a manufacturing approval drawing.
