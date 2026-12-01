'use strict';
// Baslanǵısh kontent. Admin panel arqalı ózgertiledi; `node server.js --reseed` qayta jazadı.
require('../public/js/engine.js');
const { categories, items } = require('./seed-items');
const lib = require('./seed-lib');
const L = (kaa, uz, ru) => ({ kaa, uz, ru });
const E = globalThis.ENG;

module.exports = {
  categories,
  items,
  styles: lib.styles,
  materials: lib.materials,
  colors: lib.colors,
  finishes: lib.finishes,
  hardware: lib.hardware,
  stages: lib.stages,
  guides: lib.guides.concat([{ key: 'specs', rows: lib.specs }]),
  banners: [
    { key: 'b1', title: L('Mebelińizdi ózińiz jobalań', 'Mebelingizni oʻzingiz loyihalang', 'Спроектируйте мебель сами'), text: L('3D studiyada ólshemlerdi kiritiń — sızılma, raskroy hám baha birden shıǵadı.', '3D studiyada oʻlchamlarni kiriting — chizma, raskroy va narx darhol chiqadi.', 'Введите размеры в 3D-студии — чертёж, раскрой и цена появятся сразу.'), link: '#/studio', image: '' },
    { key: 'b2', title: L('120-dan aslam model', '120 dan ortiq model', 'Более 120 моделей'), text: L('As úy, shkaf, jatın bólme, TV zona hám basqalar — 12 stilde.', 'Oshxona, shkaf, yotoqxona, TV zona va boshqalar — 12 uslubda.', 'Кухни, шкафы, спальни, ТВ-зоны и другое — в 12 стилях.'), link: '#/catalog', image: '' },
    { key: 'b3', title: L('Bólmeńizdi ólsheń', 'Xonangizni oʻlchang', 'Сделайте замер комнаты'), text: L('Esik, áynek, rozetka hám suw shıǵıwların belgilep, mebeldi planǵa qoyıń.', 'Eshik, deraza, rozetka va suv chiqishlarini belgilab, mebelni rejaga qoʻying.', 'Отметьте двери, окна, розетки и воду — и расставьте мебель на плане.'), link: '#/measure', image: '' }
  ],
  settings: [
    { key: 'prices', pr: Object.assign({}, E.PR0), hw: Object.fromEntries(Object.entries(E.HW).map(([k, v]) => [k, v[2]])), usd: 12900 },
    { key: 'company', name: 'Mebel Studio', phone: '+998 00 000 00 00', telegram: '', instagram: '', email: '',
      address: L('Mánzil admin panelde kiritiledi', 'Manzil admin panelda kiritiladi', 'Адрес указывается в админ-панели'),
      hours: L('Dúyshembi–Shembi, 9:00–19:00', 'Dushanba–Shanba, 9:00–19:00', 'Пн–Сб, 9:00–19:00'),
      about: L('Biz mebeldi ólshewden ornatıwǵa shekem islep shıǵaramız: dizayn, texnikalıq sızılma, óz ustaxanamızda islep shıǵarıw hám ornatıw.', 'Biz mebelni oʻlchashdan oʻrnatishgacha ishlab chiqaramiz: dizayn, texnik chizma, oʻz ustaxonamizda ishlab chiqarish va oʻrnatish.', 'Мы делаем мебель от замера до монтажа: дизайн, технический чертёж, производство в собственном цехе и установка.') }
  ]
};
