# Mebel Studio — Telegram Mini App

Mebel dizaynı hám islep shıǵarıw platforması: katalog, interer stilleri, 3D studiya, texnikalıq sızılma, raskroy, furnitura esabı, bólmeni ólshew, baha kalkulyatorı, joybalar, buyırtpa hám admin panel. Tiller: qaraqalpaq, ózbek hám rus.

## Ne bar

| Bólim | Ne isleydi |
|---|---|
| Katalog | 12 kategoriya, 124 model. Hár modelde sızılma, quramı, texnikalıq maǵlıwmat hám shamalı baha bar. |
| Interer stilleri | 12 stil: palitrası, materialları, diywalları, jaqtılıǵı, úylesimleri. Stildi studiyada qollanıw múmkin. |
| 3D studiya | 41 parametrlik mebel túri (Three.js). As úy túrleri: tuwrı, L, U, G, parallel, aral, yarım aral. Ólshem, korpus taxtası, fasad, reń, bet túri, tutqa, furnitura klası, stol ústi, LED hám aksessuarlar ózgertiledi. Versiyalar saqlanadı. |
| Sızılma | Sırtqı, ishki (fasadlarsız), qaptal kesimi yamasa plan hám bólshekli jıynaw sxeması. Ólshemler mm-de. |
| Raskroy | Detallar 2800×2070 listlerge jaylastırıladı. Detallar diziminde kromka da kórsetiledi. |
| Furnitura | Topsa, tartpa jónelticileri, tutqalar, ayaqlar, konfirmat, asqıshlar, kupe sisteması, lameller hám LED avtomat esaplanadı. |
| 3D planlawshı | PRO100 hám «Моя кухня» sıyaqlı: bólme diywalları, esik hám áyneklerimen 3D-de. Mebeller súyrep qoyıladı, diywalǵa (avtomat burılıp) hám bir-birine jabısadı. Perspektiva, joqarıdan hám hár diywal kórinisi bar. Kamera tárepindegi diywallar jasırınadı. 2D planda diywallarǵa shekem aralıq kórsetiledi. Ústpe-úst túsiw, bólmeden shıǵıw hám esik yamasa áynek aldına túsiw tekseriledi. Avtomat jaylastırıw, buraw, dál koordinata hám klaviatura menen basqarıw bar. Standart as úy modulları, texnika, erkin detal hám erkin modul qosıladı. |
| Foto dizayn (AI) | Bólme súwretin túsiresiz, AI onı talqılap, mebellerdi súwrettiń ózine perspektivaǵa sáykes avtomat qoyadı. Mebeldi barmaq penen jıljıtıwǵa, burıshların tartıp dúzetiwge, reńin ózgertiwge hám «Aldın / Keyin» kóriwge boladı. Nátiyje súwret bolıp saqlanadı. Usı mebellerdiń bahası, sızılması hám raskroyı tolıq esaplanadı. |
| Bólmeni ólshew | Bólme planı, diywallar, esik, áynek, rozetka, suw hám gaz shıǵıwları. Mebel planǵa qoyıladı, ústpe-úst túsiw tekseriledi. |
| Baha kalkulyatorı | Baha material, furnitura, islep shıǵarıw, aksessuarlar, jetkerip beriw hám ornatıw boyınsha bólinip shıǵadı. UZS hám USD. |
| Joybalarım | Jasaw, atın ózgertiw, kóshirme alıw, óshiriw, eki joybanı salıstırıw, PDF esabat, baha soraw. |
| Admin panel | Buyırtpalar (status, eskertpe), paydalanıwshılar (roller), joybalar. Kontent hám bahalar ózgertiledi, súwret júklenedi. |

Bahalar hám kórsetkishler shamalı. Hámmesi admin panelde ózgertiledi: Kontent → Sazlamalar → `prices`.

## Ornatıw

Node.js **22.13 yamasa jańarıǵı** kerek. Sırtqı paket kerek emes: maǵlıwmatlar bazası Node-tıń ishki SQLite-ı.

```bash
cp .env.example .env      # BOT_TOKEN, ADMIN_TG_IDS, WEBAPP_URL hám basqaların kiritiń
npm start                 # http://localhost:3000
```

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

API: 34 test (kiriw, soxta hám eski initData, roller, joybalar, bólmeler, buyırtpalar, kontent, súwret júklew, qáwipsizlik). Brauzer: barlıq betler úsh tilde, 38 mebel túri studiyada, ólshew, kalkulyator, joybalar, salıstırıw, buyırtpa, admin kontent redaktorı, PDF beti, mobil kórinis.
