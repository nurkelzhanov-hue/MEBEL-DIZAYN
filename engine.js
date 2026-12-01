/* Mebel Studio — parametrlik mebel motorı: detallar, furnitura, sızılma, raskroy, baha.
   Bir model → 3D, sızılma, detallar dizimi, raskroy hám baha. Ólshemler mm-de. */
(function (root) {
'use strict';
let T = 16; const TB = 3, TT = 38;
let LI = 0; // 0 kaa, 1 uz, 2 ru
const D = {
 // detallar
 qaptal:['Qaptal','Yon devor','Боковина'],usti:['Ústi (qapqaq)','Ustki qopqoq','Крышка'],tubi:['Túbi','Tag','Дно'],arqa:['Arqa (HDF)','Orqa devor (HDF)','Задняя стенка (ХДФ)'],
 bolgish:['Ara bólgish','Oraliq devor','Перегородка'],polka:['Polka','Polka','Полка'],polka_b:['Polka (bekitilgen)','Polka (mahkamlangan)','Полка (неподвижная)'],
 esik:['Esik (fasad)','Eshik (fasad)','Дверь (фасад)'],t_fasad:['Tartpa fasadı','Tortma fasadi','Фасад ящика'],t_qaptal:['Tartpa qaptalı','Tortma yon devori','Боковина ящика'],
 t_aa:['Tartpa aldı/artı','Tortma old/orqa devori','Стенка ящика'],t_tubi:['Tartpa túbi (HDF)','Tortma tagi (HDF)','Дно ящика (ХДФ)'],cokol:['Cokol planka','Sokol planka','Цокольная планка'],
 burish_p:['Burısh jabıq paneli','Burchak yopiq paneli','Глухая угловая панель'],stol_usti:['Stol ústi','Stoleshnitsa','Столешница'],kupe_panel:['Kupe esik paneli','Kupe eshik paneli','Панель двери-купе'],
 kupe_ayna:['Kupe esik aynası','Kupe eshik oynasi','Зеркало двери-купе'],bas:['Bas tárep (spinka)','Bosh tomoni (spinka)','Изголовье'],ayaq_t:['Ayaq tárep','Oyoq tomoni','Изножье'],
 tsarga:['Qaptal (tsarga)','Yon (sarga)','Царга'],orta:['Orta tirew','Oʻrta tayanch','Средняя опора'],yashik:['Yashik túbi','Quti tagi','Дно бельевого ящика'],tomengi_p:['Tómengi polka','Pastki polka','Нижняя полка'],
 ayaq_panel:['Qaptal tirew paneli','Yon tayanch panel','Боковая опора'],arqa_panel:['Arqa panel','Orqa panel','Задняя панель'],tumba_q:['Tumba qaptalı','Tumba yon devori','Боковина тумбы'],tumba_t:['Tumba túbi','Tumba tagi','Дно тумбы'],
 ilgish_p:['Ilgish paneli','Ilgich paneli','Панель для крючков'],shlyapa:['Joqarǵı polka','Yuqori polka','Верхняя полка'],ayna:['Ayna','Oyna','Зеркало'],panel:['Diywal paneli','Devor paneli','Стеновая панель'],
 reyka:['Reyka','Reyka','Рейка'],oturgish:['Otırǵısh qapqaǵı','Oʻtirgich qopqogʻi','Крышка сиденья'],bar_usti:['Bar ústi','Bar usti','Барная столешница'],narvon:['Basqısh paneli','Narvon paneli','Панель лестницы'],
 tirew:['Tirew','Tayanch','Стойка'],bort:['Qorǵaw bortı','Himoya bortigi','Защитный бортик'],shiyshe:['Shiyshe esik','Shisha eshik','Стеклянная дверь'],qaplama:['Jumsaq bas tárep','Yumshoq bosh tomoni','Мягкое изголовье'],
 tirkew:['Tirkew taxtası','Tirgak taxtasi','Опорная доска'],tv_panel:['TV artı paneli','TV orqa paneli','Панель за ТВ'],kera:['Keramogranit plita','Keramogranit plita','Керамогранитная плита'],
 mez:['Antresol','Antresol','Антресоль'],bur:['Burısh','Burchak','Угловой'],
 // furnitura
 h_topsa:['Topsa (petlya)','Petlya','Петля'],h_naprav:['Tartpa jónelticisi','Tortma yoʻnaltiruvchisi','Направляющие ящика'],h_gaz:['Gaz lift','Gaz lift','Газлифт'],
 h_t_skoba:['Tutqa skoba 128 mm','Dasta skoba 128 mm','Ручка-скоба 128 мм'],h_t_knopka:['Tutqa knopka','Dasta knopka','Ручка-кнопка'],h_t_gola:['Gola profili','Gola profili','Профиль Gola'],
 h_t_jpull:['J-profil tutqa','J-profil dasta','J-профиль'],h_t_push:['Push-to-open mexanizmi','Push-to-open mexanizmi','Механизм Push-to-open'],h_t_teri:['Teri tutqa','Charm dasta','Кожаная ручка'],
 h_ayaq_k:['Kuxnya ayaǵı 100 mm','Oshxona oyogʻi 100 mm','Кухонная ножка 100 мм'],h_cokol:['Cokol (plintus)','Sokol (plintus)','Цоколь (плинтус)'],h_cokol_k:['Cokol klipsı','Sokol klipsi','Клипса цоколя'],
 h_ayaq_d:['Dekor ayaq','Dekor oyoq','Декоративная ножка'],h_opora:['Opora (regulirovka)','Opora (rostlagich)','Опора регулируемая'],h_konf:['Konfirmat 7×50','Konfirmat 7×50','Конфирмат 7×50'],
 h_polka_u:['Polka ustaǵısh','Polka ushlagich','Полкодержатель'],h_mix:['Shurup 3.5×16','Shurup 3.5×16','Саморез 3.5×16'],h_shtanga:['Shtanga (ilgish truba)','Shtanga (ilgich quvur)','Штанга'],
 h_flanes:['Shtanga flanesi','Shtanga flanesi','Фланец штанги'],h_naves:['Asqısh (naves)','Osma (naves)','Навес'],h_kupe_rel:['Kupe relsi (joqarǵı+tómengi)','Kupe relsi (yuqori+pastki)','Рельсы купе (верх+низ)'],
 h_kupe_rol:['Kupe rolik komplekti','Kupe rolik toʻplami','Комплект роликов купе'],h_kupe_vert:['Kupe vertikal profili','Kupe vertikal profili','Вертикальный профиль купе'],h_stopor:['Kupe stopor','Kupe stopor','Стопор купе'],
 h_planka:['Stol ústi planka','Stoleshnitsa plankasi','Планка столешницы'],h_lamel:['Lamel 53 mm','Lamel 53 mm','Ламель 53 мм'],h_lamel_u:['Lamel ustaǵısh','Lamel ushlagich','Латодержатель'],
 h_brus:['Lamel brusı','Lamel brusi','Брус под ламели'],h_pod:['Kóteriw mexanizmi (jup)','Koʻtarish mexanizmi (juft)','Подъёмный механизм (пара)'],h_styaj:['Krovat styajkası','Krovat styajkasi','Кроватная стяжка'],
 h_stol_ayaq:['Metall stol ayaǵı','Metall stol oyogʻi','Металлическая ножка стола'],h_j_ayaq:['Jurnal stol ayaǵı','Jurnal stol oyogʻi','Ножка журнального стола'],h_ilgish_k:['Kiyim ilgish (kryuchok)','Kiyim ilgichi (ilmoq)','Крючок для одежды'],
 h_led:['LED lenta','LED lenta','LED-лента'],h_led_b:['LED tok blokı','LED quvvat bloki','Блок питания LED'],h_razd:['Stol uzaytıw mexanizmi','Stol uzaytirish mexanizmi','Механизм раздвижения стола'],
 h_kronsh:['Jasırın kronshteyn','Yashirin kronshteyn','Скрытый кронштейн'],h_kamin:['Elektr kamin','Elektr kamin','Электрокамин'],h_tutqish:['Basqısh tutqası','Narvon tutqichi','Поручень лестницы'],
 h_sensor:['Hárekket datchigi','Harakat datchigi','Датчик движения'],h_kargo:['Kargo (shıǵatuǵın sebet)','Kargo (tortma savat)','Карго (выдвижная корзина)'],h_magic:['Magic corner','Magic corner','Magic corner (угловой механизм)'],
 h_butilka:['Butılka ustaǵısh','Butilka ushlagich','Бутылочница'],h_qasiq:['Qasıq-pıshaq organayzeri','Qoshiq-pichoq organayzeri','Органайзер для столовых приборов'],h_shim:['Shalbar ilgishi','Shim ilgichi','Брючница'],
 h_obuv_o:['Ayaq kiyim organayzeri','Poyabzal organayzeri','Органайзер для обуви'],h_kir:['Kir sebeti','Kir savati','Корзина для белья'],h_kabel:['Kabel kanalı','Kabel kanali','Кабель-канал'],
 cls_eko:['ápiwayı','oddiy','стандартные'],cls_std:['dovodchikli','dovodchikli','с доводчиком'],cls_pre:['Blum, dovodchikli','Blum, dovodchikli','Blum, с доводчиком'],
 u_dana:['dana','dona','шт'],u_jup:['jup','juft','пар'],u_m:['m','m','м'],u_m2:['m²','m²','м²'],u_list:['list','list','лист'],u_komplekt:['komplekt','toʻplam','компл.'],u_pct:['%','%','%'],
 // materiallar
 b_ldsp16:['LDSP 16 mm','LDSP 16 mm','ЛДСП 16 мм'],b_ldsp18:['LDSP 18 mm','LDSP 18 mm','ЛДСП 18 мм'],b_mdf18:['MDF 18 mm (laminatlanǵan)','MDF 18 mm (laminatlangan)','МДФ 18 мм (ламинированный)'],b_fanera18:['Fanera 18 mm','Fanera 18 mm','Фанера 18 мм'],
 f_ldsp:['LDSP (korpus taxtası)','LDSP (korpus taxtasi)','ЛДСП (как корпус)'],f_mdf_p:['MDF plenka','MDF plyonka','МДФ плёнка'],f_mdf_e:['MDF emal (boyalǵan)','MDF emal (boʻyalgan)','МДФ эмаль (крашеный)'],
 f_akril:['Akril','Akril','Акрил'],f_pet:['PET','PET','ПЭТ'],f_shpon:['Tábiyiy shpon','Tabiiy shpon','Натуральный шпон'],f_shiyshe:['Shiyshe, alyuminiy ramka','Shisha, alyuminiy rom','Стекло в алюминиевой рамке'],f_frez:['Frezerlengen (reykalı)','Frezerlangan (reykali)','Фрезерованный (рифлёный)'],
 top_post:['Postforming (LDSP 38)','Postforming (LDSP 38)','Постформинг (ЛДСП 38)'],top_hpl:['Kompakt HPL 12 mm','Kompakt HPL 12 mm','Компакт-плита HPL 12 мм'],top_akr:['Akril tas','Akril tosh','Акриловый камень'],
 top_kvars:['Kvarc agglomerat','Kvars aglomerat','Кварцевый агломерат'],top_mramor:['Tábiyiy mramor','Tabiiy marmar','Натуральный мрамор'],top_granit:['Granit','Granit','Гранит'],top_kera:['Keramogranit','Keramogranit','Керамогранит'],top_agash:['Massiv aǵash','Massiv yogʻoch','Массив дерева'],
 m_hdf:['HDF 3 mm','HDF 3 mm','ХДФ 3 мм'],m_ayna:['Ayna 4 mm','Oyna 4 mm','Зеркало 4 мм'],m_shiyshe:['Shiyshe 4 mm (tóbelengen)','Shisha 4 mm (toblangan)','Стекло 4 мм (закалённое)'],m_yumsaq:['Jumsaq qaplama (gezleme)','Yumshoq qoplama (mato)','Мягкая обивка (ткань)'],m_kera:['Keramogranit plita','Keramogranit plita','Керамогранитная плита'],
 k2:['Kromka PVX 2 mm','Kromka PVX 2 mm','Кромка ПВХ 2 мм'],k04:['Kromka PVX 0.4 mm','Kromka PVX 0.4 mm','Кромка ПВХ 0,4 мм'],
 pr_raspil:['Raspil (list kesiw)','Raspil (list kesish)','Распил листа'],pr_kpri:['Kromka jabıstırıw','Kromka yopishtirish','Кромкооблицовка'],pr_cnc:['CNC teshiw (prisadka), detal','CNC teshish (prisadka), detal','Присадка ЧПУ, деталь'],
 pr_jiy:['Ustaxanada jıynaw','Ustaxonada yigʻish','Сборка в цехе'],pr_dost:['Jetkerip beriw','Yetkazib berish','Доставка'],pr_ust:['Ornatıw (montaj)','Oʻrnatish (montaj)','Монтаж'],
 cat_mat:['Materiallar','Materiallar','Материалы'],cat_edge:['Kromka','Kromka','Кромка'],cat_hw:['Furnitura','Furnitura','Фурнитура'],cat_acc:['Aksessuarlar','Aksessuarlar','Аксессуары'],cat_prod:['Islep shıǵarıw','Ishlab chiqarish','Производство'],cat_del:['Jetkerip beriw','Yetkazib berish','Доставка'],cat_ins:['Ornatıw','Oʻrnatish','Монтаж'],
 // generatorlar
 g_asuy_set:['Tuwrı as úy','Toʻgʻri oshxona','Прямая кухня'],g_asuy_L:['L tárizli as úy','L shaklidagi oshxona','Угловая (Г-образная) кухня'],g_asuy_U:['U tárizli as úy','U shaklidagi oshxona','П-образная кухня'],
 g_asuy_G:['G tárizli as úy','G shaklidagi oshxona','G-образная кухня'],g_asuy_par:['Parallel as úy','Parallel oshxona','Параллельная кухня'],g_asuy_ada:['Aral (ostrov) as úy','Orolli oshxona','Кухня с островом'],
 g_asuy_yar:['Yarım aral as úy','Yarim orolli oshxona','Кухня с полуостровом'],g_asuy_tom:['As úy tómengi modulı','Oshxona pastki moduli','Нижний модуль кухни'],g_asuy_joq:['As úy joqarǵı modulı','Oshxona yuqori moduli','Верхний модуль кухни'],
 g_asuy_qalam:['Qalam (biyik) modul','Qalam (baland) modul','Пенал (высокий модуль)'],g_shkaf:['Shkaf (esikli)','Shkaf (eshikli)','Шкаф распашной'],g_kupe:['Shkaf-kupe','Shkaf-kupe','Шкаф-купе'],
 g_shkaf_bur:['Múyesh shkaf','Burchak shkaf','Угловой шкаф'],g_garderob:['Garderob (ashıq sistema)','Garderob (ochiq tizim)','Гардеробная (открытая система)'],g_komod:['Komod','Komod','Комод'],
 g_tumba_kar:['Krovat janı tumba','Krovat yoni tumbasi','Прикроватная тумба'],g_krovat:['Krovat','Krovat','Кровать'],g_eki_qabat:['Eki qabatlı krovat','Ikki qavatli krovat','Двухъярусная кровать'],
 g_cherdak:['Joqarı krovat (stol menen)','Baland krovat (stol bilan)','Кровать-чердак (со столом)'],g_tumba_tv:['TV tumba','TV tumba','ТВ-тумба'],g_tv_wall:['TV diywal','TV devor','ТВ-стена'],
 g_stellaj:['Kitap stellajı','Kitob stellaji','Книжный стеллаж'],g_jurnal:['Jurnal stolı','Jurnal stoli','Журнальный стол'],g_stol_as:['As stolı','Ovqat stoli','Обеденный стол'],
 g_stol_jumis:['Jumıs stolı','Ish stoli','Письменный стол'],g_stol_bur:['Múyesh stol','Burchak stol','Угловой стол'],g_stol_asq:['Asılǵan stol','Osma stol','Подвесной стол'],
 g_prixojka:['Dáliz mebeli','Dahliz mebeli','Прихожая'],g_obuv:['Ayaq kiyim shkafı','Poyabzal shkafi','Обувница'],g_ilgish:['Ashıq ilgish (otırǵıshlı)','Ochiq ilgich (oʻtirgichli)','Открытая вешалка с банкеткой'],
 g_vanna:['Vanna tumbası','Vanna tumbasi','Тумба для ванной'],g_vanna_qalam:['Vanna qalam shkafı','Vanna qalam shkafi','Пенал для ванной'],g_ayna_shkaf:['Aynalı shkafsha','Oynali shkafcha','Зеркальный шкафчик'],
 g_vitrina:['Vitrina','Vitrina','Витрина'],g_skameyka:['Saqlaw orınlı skameyka','Saqlash joyli skameyka','Скамья с ящиком'],g_panel:['Diywal panelleri','Devor panellari','Стеновые панели'],
 g_polka_asq:['Asılǵan polkalar','Osma polkalar','Навесные полки'],g_bar:['Bar stoykası','Bar stoykasi','Барная стойка'],
 // parametrler
 p_eni:['Eni','Eni','Ширина'],p_uzin:['Uzınlıǵı','Uzunligi','Длина'],p_biyik:['Biyikligi','Balandligi','Высота'],p_teren:['Tereńligi','Chuqurligi','Глубина'],p_bolim:['Bólimler','Boʻlimlar','Секции'],
 p_tartpa:['Tartpalar','Tortmalar','Ящики'],p_mez:['Antresol','Antresol','Антресоль'],p_mezh:['Antresol biyikligi','Antresol balandligi','Высота антресоли'],p_ishki:['Ishki toltırıw','Ichki toʻldirish','Наполнение'],
 p_tiyek:['Tiyek','Tayanch','Основание'],p_esikler:['Esikler','Eshiklar','Двери'],p_toltir:['Esik toltırıw','Eshik toʻldirish','Заполнение дверей'],p_qatar:['Tartpa qatarı','Tortma qatori','Рядов ящиков'],
 p_bagana:['Baǵanalar','Ustunlar','Колонки'],p_mat_e:['Matras eni','Matras eni','Ширина матраса'],p_mat_u:['Matras uzınlıǵı','Matras uzunligi','Длина матраса'],p_bas_h:['Bas tárep biyikligi','Bosh tomoni balandligi','Высота изголовья'],
 p_qap_h:['Qaptal biyikligi','Yon balandligi','Высота царги'],p_pod:['Kóteriw mexanizmi + yashik','Koʻtarish mexanizmi + quti','Подъёмный механизм + ящик'],p_ornat:['Ornatıw','Oʻrnatish','Установка'],
 p_polka_n:['Polka sanı','Polkalar soni','Количество полок'],p_tom_esik:['Tómengi esikler','Pastki eshiklar','Нижние двери'],p_ayna:['Esikte ayna','Eshikda oyna','Зеркало на двери'],p_turi:['Túri','Turi','Тип'],
 p_jusi:['Joqarǵı modul ústi','Yuqori modul usti','Верх верхних модулей'],p_joq:['Joqarǵı modullar','Yuqori modullar','Верхние модули'],p_qalam:['Qalam modulı','Qalam moduli','Пенал'],
 p_w1:['Tiykarǵı diywal','Asosiy devor','Основная стена'],p_w2:['Shep diywal','Chap devor','Левая стена'],p_w3:['Oń diywal','Oʻng devor','Правая стена'],p_arali:['Ótiw aralıǵı','Oʻtish oraligʻi','Проход'],
 p_ada:['Aral uzınlıǵı','Orol uzunligi','Длина острова'],p_ikinshi:['Ekinshi qatar uzınlıǵı','Ikkinchi qator uzunligi','Длина второго ряда'],p_yar:['Yarım aral uzınlıǵı','Yarim orol uzunligi','Длина полуострова'],
 p_dux:['Duxovka orını','Duxovka joyi','Ниша под духовку'],p_mikro:['Mikrotolqın orını','Mikrotoʻlqinli pech joyi','Ниша под СВЧ'],p_bas_t:['Bas tárep túri','Bosh tomoni turi','Тип изголовья'],
 p_paneli:['Panel túri','Panel turi','Тип панели'],p_kamin:['Elektr kamin','Elektr kamin','Электрокамин'],p_qaptal_st:['Qaptal stellajlar','Yon stellajlar','Боковые стеллажи'],p_rakovina:['Rakovina sanı','Rakovina soni','Количество раковин'],
 p_forma:['Forma','Shakl','Форма'],p_uzay:['Uzaytılatuǵın','Uzaytiriladigan','Раздвижной'],p_aralik:['Polkalar aralıǵı','Polkalar oraligʻi','Шаг полок'],p_minibar:['Mini bar polkaları','Mini bar polkalari','Полки мини-бара'],
 p_tumba:['Tartpalı tumba','Tortmali tumba','Тумба с ящиками'],p_polka_ust:['Ústinde polka','Ustida polka','Полка сверху'],p_qalin:['Qalıńlıǵı','Qalinligi','Толщина'],
 o_aralas:['Aralas','Aralash','Смешанное'],o_polka:['Tek polka','Faqat polka','Только полки'],o_ilgish:['Tek ilgish','Faqat ilgich','Только штанга'],o_cokol:['Cokol','Sokol','Цоколь'],o_opora:['Opora','Opora','Опоры'],o_ayaq:['Dekor ayaq','Dekor oyoq','Декоративные ножки'],
 o_ldsp:['Fasad materialı','Fasad materiali','Материал фасада'],o_ayna:['Ayna','Oyna','Зеркало'],o_ayaqta:['Ayaqta','Oyoqda','На ножках'],o_asqish:['Diywalǵa asılǵan','Devorga osilgan','Подвесной'],
 o_esik:['Esikli','Eshikli','С дверями'],o_tartpa:['Tartpalı','Tortmali','С ящиками'],o_t3:['3 tartpa','3 tortma','3 ящика'],o_moyka:['Moyka astı','Moyka osti','Под мойку'],o_dux:['Duxovka astı','Duxovka osti','Под духовку'],o_burish:['Burısh (1000)','Burchak (1000)','Угловой (1000)'],
 o_gaz:['Kóteriletuǵın (gaz lift)','Koʻtariladigan (gaz lift)','Подъёмный (газлифт)'],o_vyt:['Vytyazhka ústi','Vytyajka usti','Над вытяжкой'],o_ldsp_b:['LDSP','LDSP','ЛДСП'],o_yumsaq:['Jumsaq (qaplamalı)','Yumshoq (qoplamali)','Мягкое'],
 o_reyka:['Reykalar','Reykalar','Рейки'],o_tegis:['Tegis panel','Tekis panel','Гладкие панели'],o_mramor:['Keramogranit (mramor kórinisi)','Keramogranit (marmar koʻrinishi)','Керамогранит под мрамор'],
 o_tort:['Tórtmúyesh','Toʻrtburchak','Прямоугольный'],o_dom:['Dóńgelek','Dumaloq','Круглый'],o_1:['1','1','1'],o_2:['2','2','2'],
 note_cyl:['Dóńgelek detal CNC menen kesiledi','Dumaloq detal CNC bilan kesiladi','Круглая деталь режется на ЧПУ'],
 g_detal:['Erkin detal (panel)','Erkin detal (panel)','Свободная деталь (панель)'],g_quti:['Erkin modul (qutı)','Erkin modul (quti)','Свободный модуль (короб)'],g_texnika:['Texnika','Texnika','Бытовая техника'],
 p_orient:['Jaylasıwı','Joylashuvi','Ориентация'],o_tik:['Tik (aldınǵa qaraǵan)','Tik (oldga qaragan)','Вертикально (фронтально)'],o_gor:['Gorizontal (polka)','Gorizontal (polka)','Горизонтально (полка)'],o_yan:['Qaptal (tereńlikke)','Yon (chuqurlikka)','Боковина (в глубину)'],
 o_0:['Joq','Yoʻq','Нет'],o_none:['Joq (polda)','Yoʻq (polda)','Без основания'],o_muz:['Muzlatqısh','Muzlatgich','Холодильник'],o_kir:['Kir juwıw mashinası','Kir yuvish mashinasi','Стиральная машина'],o_idis:['Idıs juwıw mashinası','Idish yuvish mashinasi','Посудомоечная машина'],o_plita:['Gaz plita','Gaz plita','Газовая плита'],
 tex:['(texnika esapqa kirmeydi)','(texnika hisobga kirmaydi)','(техника не входит в расчёт)']
};
const tr = k => (D[k] ? D[k][LI] : k);

/* --- katalog maǵlıwmatları (kontentten jańalanadı) --- */
const DEF_COLORS = [
 {key:'aq',hex:'#f2f1ec',name:{kaa:'Taza aq',uz:'Toza oq',ru:'Чисто-белый'}},{key:'sur',hex:'#a7a49e',name:{kaa:'Sur',uz:'Kulrang',ru:'Серый'}},
 {key:'grafit',hex:'#3d3d40',name:{kaa:'Antracit',uz:'Antratsit',ru:'Антрацит'}},{key:'qara',hex:'#1f1f21',name:{kaa:'Qara',uz:'Qora',ru:'Чёрный'}},
 {key:'sonoma',hex:'#cfa87a',wood:1,name:{kaa:'Tábiyiy emen',uz:'Tabiiy eman',ru:'Натуральный дуб'}},{key:'yongoq',hex:'#6b4630',wood:1,name:{kaa:'Jańǵaq',uz:'Yongʻoq',ru:'Орех'}},
 {key:'mramor',hex:'#e9e6e1',stone:1,name:{kaa:'Aq mramor',uz:'Oq marmar',ru:'Белый мрамор'}}];
let COLORS = DEF_COLORS;
const BOARDS = {ldsp16:16, ldsp18:18, mdf18:18, fanera18:18};
const FACADES = ['ldsp','mdf_p','mdf_e','akril','pet','shpon','shiyshe','frez'];
const TOPS = ['top_post','top_hpl','top_akr','top_kvars','top_mramor','top_granit','top_kera','top_agash'];
const HANDLES = ['skoba','knopka','gola','jpull','push','teri'];
const CLASSES = ['eko','std','pre'];
const CLM = {eko:.6, std:1, pre:2.8};
// furnitura: [birlik, klas kóbeytiwshi, baha swm, aksessuar]
const HW = {topsa:['dana',1,18000],naprav:['jup',1,45000],gaz:['dana',1,35000],t_skoba:['dana',0,25000],t_knopka:['dana',0,15000],t_gola:['m',0,90000],t_jpull:['m',0,70000],t_push:['dana',1,30000],t_teri:['dana',0,35000],
 ayaq_k:['dana',0,6000],cokol:['m',0,45000],cokol_k:['dana',0,1500],ayaq_d:['dana',0,30000],opora:['dana',0,3000],konf:['dana',0,300],polka_u:['dana',0,250],mix:['dana',0,50],shtanga:['m',0,35000],flanes:['dana',0,5000],
 naves:['dana',0,12000],kupe_rel:['m',0,120000],kupe_rol:['komplekt',0,90000],kupe_vert:['dana',0,85000],stopor:['dana',0,8000],planka:['dana',0,15000],lamel:['dana',0,18000],lamel_u:['dana',0,1500],brus:['m',0,25000],
 pod:['jup',0,650000],styaj:['dana',0,12000],stol_ayaq:['dana',0,120000],j_ayaq:['dana',0,60000],ilgish_k:['dana',0,8000],led:['m',0,35000],led_b:['dana',0,120000],razd:['komplekt',0,450000],kronsh:['dana',0,45000],
 kamin:['dana',0,3500000],tutqish:['dana',0,60000],
 sensor:['dana',0,85000,1],kargo:['dana',1,650000,1],magic:['komplekt',1,2400000,1],butilka:['dana',1,550000,1],qasiq:['dana',0,120000,1],shim:['dana',1,380000,1],obuv_o:['dana',0,220000,1],kir:['dana',1,420000,1],kabel:['m',0,25000,1]};
const PR0 = {ldsp16:520000,ldsp18:560000,mdf18:780000,fanera18:950000,hdf:140000,mdf_p:650000,mdf_e:950000,akril:1150000,pet:900000,shpon:1400000,shiyshe:850000,frez:1250000,
 ayna:220000,m_shiyshe:180000,yumsaq:350000,kera:900000,top_post:450000,top_hpl:1100000,top_akr:1800000,top_kvars:2600000,top_mramor:3500000,top_granit:2800000,top_kera:2200000,top_agash:1600000,
 k2:7000,k04:2500,raspil:70000,kpri:3000,cnc:4000,jiy:12,dost_base:150000,dost_km:5000,ust:10};
const UNIT = {ldsp16:'list',ldsp18:'list',mdf18:'list',fanera18:'list',hdf:'list',top:'m',k:'m'};
let PRICES = {pr:Object.assign({},PR0), hw:{}};

/* --- tiykarǵı jasaw qurallari --- */
const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
function P(g,n,r,x,y,z,sx,sy,sz,ex){g.p.push(Object.assign({n,r,x,y,z,sx,sy,sz},ex||{}))}
function V(g,n,x,y,z,sx,sy,sz,col,metal,ex){P(g,n,'v',x,y,z,sx,sy,sz,Object.assign({col,metal},ex||{}))}
function H(g,k,q){const b=/^naprav\d+$/.test(k)?'naprav':k;if(HW[b]&&HW[b][1])k+='|'+g.o.cls;g.hw[k]=(g.hw[k]||0)+q}
const hingeN = h => h<=900?2:h<=1600?3:h<=2000?4:5;
function hnd(g,len){const t=g.o.hand;if(t==='gola'||t==='jpull')H(g,'t_'+t,len/1000);else H(g,'t_'+t,1)}
function led(g,x,y,z,len){if(!g.o.led||len<100)return;V(g,'LED',x,y,z,len,6,12,'#fff3c4',0,{led:1});H(g,'led',len/1000);g.ledM=(g.ledM||0)+len/1000}
function carc(g,x,y,z,W,Hh,D,n,gk,noLed){n=n||1;const ex={e:[1,0,0,0],gk};
 P(g,'qaptal','k',x,y,z,T,Hh,D,ex);P(g,'qaptal','k',x+W-T,y,z,T,Hh,D,ex);
 P(g,'usti','k',x+T,y+Hh-T,z,W-2*T,T,D,ex);P(g,'tubi','k',x+T,y,z,W-2*T,T,D,ex);
 P(g,'arqa','b',x+1,y+1,z-TB,W-2,Hh-2,TB,{gk});H(g,'konf',8);H(g,'mix',Math.round(2*(W+Hh)/120));
 const iw=(W-2*T-(n-1)*T)/n,xs=[];
 for(let i=0;i<n;i++){xs.push(x+T+i*(iw+T));if(i>0){P(g,'bolgish','k',x+T+i*(iw+T)-T,y+T,z,T,Hh-2*T,D-2,ex);H(g,'konf',4)}}
 if(!noLed)led(g,x+T,y+Hh-T-8,z+D-50,W-2*T);
 return {xs,iw,y0:y+T,ih:Hh-2*T,z,D,x,y,W,H:Hh,n};
}
function fz(c,i){return [i?c.xs[i]-T/2:c.x,i<c.n-1?c.xs[i]+c.iw+T/2:c.x+c.W]}
function shelf(g,x,y,w,z,D,fixed){P(g,fixed?'polka_b':'polka','k',x+(fixed?0:1),y,z+2,w-(fixed?0:2),T,D-22,{e:[1,0,0,0]});H(g,fixed?'konf':'polka_u',4)}
function rod(g,x,y,w,z,D){V(g,'rod',x+5,y,z+D/2-12,w-10,25,25,'#c9c9c9',1);H(g,'shtanga',w/1000);H(g,'flanes',2)}
const fasT = g => g.o.ft==='ldsp'?T:g.o.ft==='shiyshe'?20:18;
const fasE = g => g.o.ft==='ldsp'?[2,2,0,0]:[0,0,0,0];
function doors(g,x,y,w,h,zf,cnt,hp,role){role=role||'f';const dw=w/cnt,th=role==='k'?T:role==='m'?4:fasT(g),e=role==='k'?[2,2,0,0]:role==='f'?fasE(g):[0,0,0,0];
 for(let i=0;i<cnt;i++){const fx=x+i*dw+1.5,fw=dw-3,fy=y+1.5,fh=h-3,right=cnt===1||i===0,o=hp==='mid'?'v':'h';
  const hx=o==='h'?(cnt===1?fx+fw/2:right?fx+fw-90:fx+90):(right?fx+fw-40:fx+40);
  const hy=hp==='top'?fy+fh-50:hp==='bot'?fy+50:clamp(1000,fy+150,fy+fh-150);
  P(g,role==='m'?'ayna':'esik',role,fx,fy,zf,fw,fh,th,{front:1,e,hd:{x:hx,y:hy,o}});
  H(g,'topsa',hingeN(fh));hnd(g,o==='h'?fw:Math.min(fh,800))}}
function drawers(g,fx,fy,fw,fh,n,zf,ix,iw,D,role){role=role||'f';const th=role==='k'?T:fasT(g),e=role==='k'?[2,2,0,0]:fasE(g),h=fh/n;
 const L=clamp(Math.floor((D-40)/50)*50,250,600),bw=iw-26,bx=ix+13;
 for(let i=0;i<n;i++){const y=fy+i*h;
  P(g,'t_fasad',role,fx+1.5,y+1.5,zf,fw-3,h-3,th,{front:1,e,hd:{x:fx+fw/2,y:(g.o.hand==='gola'||g.o.hand==='jpull')?y+h-12:y+h/2,o:'h'}});
  const bh=clamp(h-70,70,250),by=y+28,zb=zf-L-2;
  P(g,'t_qaptal','d',bx,by,zb,T,bh,L,{e:[0,0,1,0]});P(g,'t_qaptal','d',bx+bw-T,by,zb,T,bh,L,{e:[0,0,1,0]});
  P(g,'t_aa','d',bx+T,by,zb,bw-2*T,bh-10,T,{e:[0,0,1,0]});P(g,'t_aa','d',bx+T,by,zb+L-T,bw-2*T,bh-10,T,{e:[0,0,1,0]});
  P(g,'t_tubi','b',bx,by-TB,zb,bw,TB,L);
  H(g,'naprav'+L,1);H(g,'konf',4);H(g,'mix',8);hnd(g,fw)}}
function base(g,type,x,z,W,D,h){
 if(type==='cokol'){P(g,'cokol','k',x+T,0,z+D-60,W-2*T,h,T,{e:[1,0,0,0]});P(g,'cokol','k',x+T,0,z+20,W-2*T,h,T);H(g,'konf',8);H(g,'opora',4)}
 else if(type==='ayaq'){for(const lx of[x+30,x+W-70])for(const lz of[z+30,z+D-70])V(g,'leg',lx,0,lz,40,h,40,'#2a2a2a',1);H(g,'ayaq_d',4)}
 else if(type==='kux'){for(const lx of[x+40,x+W-80])for(const lz of[z+40,z+D-110])V(g,'leg',lx,0,lz,40,h,40,'#555',1);V(g,'plinth',x,0,z+D-60,W,h,16,'#8d8d8d',1);H(g,'ayaq_k',4);H(g,'cokol',W/1000);H(g,'cokol_k',2)}
 else if(type==='none'){}
 else{const k=W>1200?6:4,cols=k/2;for(let i=0;i<cols;i++)for(const lz of[z+30,z+D-60])V(g,'opora',x+20+i*(W-60)/(cols-1),0,lz,30,h,30,'#555',1);H(g,'opora',k)}}
function section(g,c,i,mode,bot,top){const x=c.xs[i],w=c.iw;
 if(mode==='ilgish'&&top-bot>900){shelf(g,x,top-320,w,c.z,c.D,1);rod(g,x,top-390,w,c.z,c.D)}
 else for(let y=bot+350;y<top-150;y+=350)shelf(g,x,y,w,c.z,c.D,0)}

/* --- as úy --- */
function lowerMod(g,x,w,typ,D){D=D||560;base(g,'kux',x,0,w,D,100);const c=carc(g,x,100,0,w,720,D,1,typ==='burish'?'bur':undefined,1);
 if(typ==='esik'||typ==='moyka'){if(typ==='esik')shelf(g,c.xs[0],c.y0+c.ih/2,c.iw,0,D,0);doors(g,x,100,w,720,D,w>500?2:1,'top')}
 else if(typ==='tartpa')drawers(g,x,100,w,720,3,D,c.xs[0],c.iw,D);
 else if(typ==='duxovka'){drawers(g,x,100,w,170,1,D,c.xs[0],c.iw,D);shelf(g,c.xs[0],270,c.iw,0,D,1);V(g,'oven',x+4,290,D-550,w-8,590,550,'#1b1b1d')}
 else if(typ==='burish'){P(g,'burish_p','f',x+1.5,101.5,D,w-453,717,fasT(g),{front:1,e:fasE(g)});H(g,'konf',2);shelf(g,c.xs[0],c.y0+c.ih/2,c.iw,0,D,0);doors(g,x+w-450,100,450,720,D,1,'top')}}
function upperMod(g,x,w,typ,yTop,D){D=D||300;const h=typ==='vytyazhka'?360:720,y=yTop-h,c=carc(g,x,y,0,w,h,D,1,undefined,1);H(g,'naves',2);
 if(typ!=='vytyazhka')shelf(g,c.xs[0],c.y0+c.ih/2,c.iw,0,D,0);
 doors(g,x,y,w,h,D,typ==='gaz'||typ==='vytyazhka'||w<=500?1:2,'bot');if(typ==='gaz')H(g,'gaz',w>600?2:1);
 if(typ==='vytyazhka')V(g,'hood',x+20,y-30,0,w-40,30,D+60,'#9b9b9b',1);
 led(g,x+20,y-8,D-60,w-40)}
function tallMod(g,x,w,Ht,D,oven,micro){base(g,'kux',x,0,w,D,100);const c=carc(g,x,100,0,w,Ht-100,D,1,undefined,1);let y=100;
 drawers(g,x,y,w,380,2,D,c.xs[0],c.iw,D);y+=380;shelf(g,c.xs[0],y,c.iw,0,D,1);
 if(oven){V(g,'oven',x+4,y+T+2,D-550,w-8,590,550,'#1b1b1d');y+=610;shelf(g,c.xs[0],y,c.iw,0,D,1)}
 if(micro){V(g,'micro',x+4,y+T+2,D-400,w-8,380,400,'#2a2a2c');y+=400;shelf(g,c.xs[0],y,c.iw,0,D,1)}
 for(let yy=y+350;yy<Ht-150;yy+=350)shelf(g,c.xs[0],yy,c.iw,0,D,0);
 doors(g,x,y,w,Ht-y,D,w>500?2:1,y>1200?'bot':'mid')}
function worktop(g,x,z,len,dep){P(g,'stol_usti','top',x,820,z,len,TT,dep||600);H(g,'planka',1)}
const sinkV=(g,x,w)=>{V(g,'sink',x+w/2-240,857,90,480,4,420,'#bdbdbd',1);V(g,'tap',x+w/2-15,858,30,30,260,30,'#c4c4c4',1)};
const hobV=(g,x,w)=>V(g,'hob',x+w/2-290,858,60,580,6,510,'#151515');
function split(rem){if(rem<150)return[];const n=Math.max(1,Math.ceil(rem/600)),b=Math.floor(rem/n),a=Array(n).fill(b);a[n-1]+=rem-b*n;return a}
function run(g,x0,ws,types,top){let x=x0;ws.forEach((w,i)=>{lowerMod(g,x,w,types[i]);if(top&&types[i]==='moyka')sinkV(g,x,w);if(top&&types[i]==='duxovka')hobV(g,x,w);x+=w})}
function uppers(g,x0,len,yTop,hobX){let x=x0;split(len).forEach(w=>{upperMod(g,x,w,hobX!=null&&hobX>=x&&hobX<x+w?'vytyazhka':'esik',yTop);x+=w})}
const sub = g => ({p:[],hw:g.hw,o:g.o,ledM:0});
function xf(g,g2,f){for(const p of g2.p){const q=Object.assign({},p,f.box(p));if(p.hd)q.hd=f.hd(p.hd);q.fn=f.fn;g.p.push(q)}g.ledM=(g.ledM||0)+(g2.ledM||0)}
const turnL=(z0)=>({fn:'x',box:p=>({x:p.z,sx:p.sz,z:z0+p.x,sz:p.sx}),hd:h=>({z:z0+h.x,y:h.y,o:h.o})});
const turnR=(z0,X)=>({fn:'xn',box:p=>({x:X-p.z-p.sz,sx:p.sz,z:z0+p.x,sz:p.sx}),hd:h=>({z:z0+h.x,y:h.y,o:h.o})});
const flipZ=(Z,dx)=>({fn:'zn',box:p=>({x:dx+p.x,z:Z-p.z-p.sz}),hd:h=>({x:dx+h.x,y:h.y,o:h.o})});
function armRun(g2,len,withTop){const ws=split(len);run(g2,0,ws,ws.map((_,i)=>i%2?'tartpa':'esik'),withTop);if(len>=150)worktop(g2,0,0,len);return ws}
function kitchen(g,v,lay){
 const hasL=['L','U','G'].includes(lay),hasR=['U','G','yar'].includes(lay),tw=v.tall&&!hasR?600:0,W1=v.W1;
 let x0=hasL?1000:0,x1=W1-tw-(hasR?1000:0);
 if(hasL)lowerMod(g,0,1000,'burish');if(hasR)lowerMod(g,W1-1000,1000,'burish');
 const ws=split(x1-x0),n=ws.length,ty=ws.map(()=>'esik');if(n){ty[0]='moyka';if(n>=2)ty[n-1]='duxovka';if(n>=4)ty[n-2]='tartpa'}
 run(g,x0,ws,ty,1);worktop(g,0,0,W1-tw);
 const hobX=n>=2?x1-ws[n-1]/2:null;
 if(v.up)uppers(g,0,W1-tw,v.H,hobX);
 if(tw)tallMod(g,W1-600,600,v.H,560,1,1);
 if(hasL){const g2=sub(g);armRun(g2,v.W2-600,1);if(v.up)uppers(g2,0,v.W2-300,v.H);xf(g,g2,turnL(0))}
 if(hasR){const g3=sub(g),L3=(lay==='yar'?v.W3:v.W3)-600;armRun(g3,L3,1);if(lay!=='yar'&&v.up)uppers(g3,0,v.W3-300,v.H);
  if(lay==='yar'){P(g3,'bar_usti','top',0,820,560,L3,TT,340)}xf(g,g3,turnR(0,W1));}
 if(lay==='G'){P(g,'bar_usti','top',W1-1600-600,1050,v.W3-400,1600,TT,400);P(g,'tirew','k',W1-1600-600,0,v.W3-400+20,T,1050,360,{e:[1,2,0,0]})}
 if(lay==='par'){const g2=sub(g),L2=v.W2;armRun(g2,L2,1);if(v.up)uppers(g2,0,L2,v.H);xf(g,g2,flipZ(600+v.gap+600,0))}
 if(lay==='ada'){const g2=sub(g),L2=v.W2,dx=Math.max(0,(W1-L2)/2),Z=600+v.gap+600;const w2=split(L2);run(g2,0,w2,w2.map((_,i)=>i%2?'tartpa':'esik'),0);xf(g,g2,flipZ(Z,dx));P(g,'stol_usti','top',dx,820,Z-620,L2,TT,920);H(g,'planka',2)}
 g.walls=['back'].concat(hasL?['left']:[],hasR&&lay!=='yar'?['right']:[]);
}

/* --- param járdemshileri --- */
const N=(k,l,d,min,max,s)=>({k,l,t:'n',d,min,max,s:s||10}),B=(k,l,d)=>({k,l,t:'b',d}),S=(k,l,d,opt)=>({k,l,t:'s',d,opt});
const BASES=[['cokol','o_cokol'],['opora','o_opora'],['ayaq','o_ayaq']];
const KIT=[N('H','p_jusi',2200,1900,2600),B('up','p_joq',true)];

const GEN = {
asuy_set:{c:'kitchen',top:1,p:[N('W1','p_uzin',3000,1200,6000),...KIT,B('tall','p_qalam',true)],f(g,v){kitchen(g,v,'I')}},
asuy_L:{c:'kitchen',top:1,p:[N('W1','p_w1',2800,1800,5000),N('W2','p_w2',1800,1200,4000),...KIT,B('tall','p_qalam',false)],f(g,v){kitchen(g,v,'L')}},
asuy_U:{c:'kitchen',top:1,p:[N('W1','p_w1',2800,2200,5000),N('W2','p_w2',1800,1200,4000),N('W3','p_w3',1800,1200,4000),...KIT],f(g,v){kitchen(g,v,'U')}},
asuy_G:{c:'kitchen',top:1,p:[N('W1','p_w1',3200,2600,5000),N('W2','p_w2',2000,1200,4000),N('W3','p_w3',2400,1800,4000),...KIT],f(g,v){kitchen(g,v,'G')}},
asuy_par:{c:'kitchen',top:1,p:[N('W1','p_uzin',2800,1200,5000),N('W2','p_ikinshi',2400,600,5000),N('gap','p_arali',1200,900,2000),...KIT,B('tall','p_qalam',true)],f(g,v){kitchen(g,v,'par')}},
asuy_ada:{c:'kitchen',top:1,p:[N('W1','p_uzin',3600,1800,6000),N('W2','p_ada',2000,1200,3000),N('gap','p_arali',1100,900,1600),...KIT,B('tall','p_qalam',true)],f(g,v){kitchen(g,v,'ada')}},
asuy_yar:{c:'kitchen',top:1,p:[N('W1','p_w1',3000,1800,5000),N('W3','p_yar',1800,1200,3000),...KIT],f(g,v){kitchen(g,v,'yar')}},
asuy_tom:{c:'kitchen',top:1,p:[N('W','p_eni',600,300,1000),N('D','p_teren',560,450,600),S('typ','p_turi','esik',[['esik','o_esik'],['tartpa','o_t3'],['moyka','o_moyka'],['duxovka','o_dux'],['burish','o_burish']]),B('top','stol_usti',true)],
 f(g,v){const w=v.typ==='burish'?Math.max(900,v.W):v.W;lowerMod(g,0,w,v.typ,v.D);if(v.top){worktop(g,0,0,w);if(v.typ==='moyka')sinkV(g,0,w);if(v.typ==='duxovka')hobV(g,0,w)}}},
asuy_joq:{c:'kitchen',p:[N('W','p_eni',600,300,1000),N('D','p_teren',300,250,350),S('typ','p_turi','esik',[['esik','o_esik'],['gaz','o_gaz'],['vytyazhka','o_vyt']])],f(g,v){upperMod(g,0,v.W,v.typ,2200,v.D)}},
asuy_qalam:{c:'kitchen',p:[N('W','p_eni',600,400,800),N('H','p_biyik',2100,1800,2600),N('D','p_teren',560,450,600),B('ov','p_dux',true),B('mk','p_mikro',true)],f(g,v){tallMod(g,0,v.W,v.H,v.D,v.ov,v.mk)}},
shkaf:{c:'wardrobe',p:[N('W','p_eni',1600,600,2700),N('H','p_biyik',2400,1600,2800),N('D','p_teren',580,350,700),N('n','p_bolim',3,1,6,1),N('dr','p_tartpa',2,0,3,1),B('mez','p_mez',true),N('mh','p_mezh',450,300,700),S('int','p_ishki','aralas',[['aralas','o_aralas'],['polka','o_polka'],['ilgish','o_ilgish']]),S('base','p_tiyek','cokol',BASES.slice(0,2))],
 f(g,v){const b=80,mh=v.mez?v.mh:0,bh=v.H-b-mh;base(g,v.base,0,0,v.W,v.D,b);const c=carc(g,0,b,0,v.W,bh,v.D,v.n),drH=v.dr*170;
  for(let i=0;i<v.n;i++){const[f0,f1]=fz(c,i),cnt=f1-f0>620?2:1;let bot=c.y0;
   if(drH){shelf(g,c.xs[i],c.y0+drH,c.iw,0,v.D,1);drawers(g,f0,b,f1-f0,drH+T,v.dr,v.D,c.xs[i],c.iw,v.D);bot=c.y0+drH+T}
   section(g,c,i,v.int==='aralas'?(i%2?'polka':'ilgish'):v.int,bot,c.y0+c.ih);doors(g,f0,b+(drH?drH+T:0),f1-f0,bh-(drH?drH+T:0),v.D,cnt,'mid')}
  if(mh){const c2=carc(g,0,b+bh,0,v.W,mh,v.D,v.n,'mez',1);for(let i=0;i<v.n;i++){const[f0,f1]=fz(c2,i);doors(g,f0,b+bh,f1-f0,mh,v.D,f1-f0>620?2:1,'bot')}}}},
kupe:{c:'wardrobe',p:[N('W','p_eni',2400,1200,2700),N('H','p_biyik',2500,2000,2800),N('D','p_teren',620,450,750),N('n','p_bolim',3,2,6,1),N('nd','p_esikler',2,2,4,1),N('dr','p_tartpa',2,0,3,1),S('fill','p_toltir','aralas',[['ldsp','o_ldsp'],['ayna','o_ayna'],['aralas','o_aralas']])],
 f(g,v){const b=80,cD=v.D-100;base(g,'cokol',0,0,v.W,cD,b);const c=carc(g,0,b,0,v.W,v.H-b,cD,v.n),drH=v.dr*170;
  for(let i=0;i<v.n;i++){let bot=c.y0;if(drH){drawers(g,c.xs[i],c.y0,c.iw,drH,v.dr,cD-T-30,c.xs[i],c.iw,cD-50,'k');shelf(g,c.xs[i],c.y0+drH,c.iw,0,cD,1);bot=c.y0+drH+T}section(g,c,i,i%2?'polka':'ilgish',bot,c.y0+c.ih)}
  const ov=30,dw=(v.W+(v.nd-1)*ov)/v.nd,dh=v.H-30;
  for(let i=0;i<v.nd;i++){const x=i*(dw-ov),z=cD+12+(i%2?0:45),m=v.fill==='ayna'||(v.fill==='aralas'&&i%2===1);
   P(g,m?'kupe_ayna':'kupe_panel',m?'m':'f',x+22,40,z+10,dw-44,dh-60,m?4:fasT(g),{front:1,e:[0,0,0,0]});
   V(g,'prof',x,10,z,22,dh,40,'#b7b7b7',1,{front:1});V(g,'prof',x+dw-22,10,z,22,dh,40,'#b7b7b7',1,{front:1});V(g,'prof',x+22,10,z,dw-44,30,30,'#b7b7b7',1,{front:1});V(g,'prof',x+22,dh-20,z,dw-44,30,30,'#b7b7b7',1,{front:1})}
  V(g,'rail',0,v.H-20,cD,v.W,20,100,'#b7b7b7',1);H(g,'kupe_rel',v.W/1000*2);H(g,'kupe_rol',v.nd);H(g,'kupe_vert',v.nd*2);H(g,'stopor',2)}},
shkaf_bur:{c:'wardrobe',p:[N('W1','p_w1',1800,1000,2700),N('W2','p_w2',1400,900,2400),N('H','p_biyik',2400,1800,2800),N('D','p_teren',580,450,650)],
 f(g,v){const base_v={H:v.H,D:v.D,dr:1,mez:false,mh:450,int:'aralas',base:'cokol'};GEN.shkaf.f(g,Object.assign({},base_v,{W:v.W1,n:Math.max(1,Math.round(v.W1/600))}));
  const g2=sub(g);GEN.shkaf.f(g2,Object.assign({},base_v,{W:v.W2-v.D,n:Math.max(1,Math.round((v.W2-v.D)/600))}));xf(g,g2,turnL(v.D));g.walls=['back','left']}},
garderob:{c:'wardrobe',p:[N('W','p_eni',2400,1000,4000),N('H','p_biyik',2400,1800,2800),N('D','p_teren',550,400,650),N('n','p_bolim',4,2,8,1),N('dr','p_tartpa',3,0,4,1)],
 f(g,v){base(g,'cokol',0,0,v.W,v.D,80);const c=carc(g,0,80,0,v.W,v.H-80,v.D,v.n);
  for(let i=0;i<v.n;i++){const k=i%3;if(k===1&&v.dr){drawers(g,c.xs[i],c.y0,c.iw,v.dr*170,v.dr,v.D,c.xs[i],c.iw,v.D);shelf(g,c.xs[i],c.y0+v.dr*170,c.iw,0,v.D,1);section(g,c,i,'polka',c.y0+v.dr*170+T,c.y0+c.ih)}
   else if(k===0){shelf(g,c.xs[i],c.y0+c.ih-320,c.iw,0,v.D,1);rod(g,c.xs[i],c.y0+c.ih-390,c.iw,0,v.D);shelf(g,c.xs[i],c.y0+c.ih/2-80,c.iw,0,v.D,1);rod(g,c.xs[i],c.y0+c.ih/2-150,c.iw,0,v.D)}
   else section(g,c,i,'polka',c.y0,c.y0+c.ih)}}},
komod:{c:'bedroom',p:[N('W','p_eni',1000,400,1800),N('H','p_biyik',900,500,1300),N('D','p_teren',450,350,600),N('r','p_qatar',4,2,7,1),N('cols','p_bagana',1,1,3,1),S('base','p_tiyek','ayaq',BASES)],
 f(g,v){const y0=v.base==='ayaq'?120:80;base(g,v.base,0,0,v.W,v.D,y0);const c=carc(g,0,y0,0,v.W,v.H-y0,v.D,v.cols,undefined,1);
  for(let i=0;i<v.cols;i++){const[f0,f1]=fz(c,i);drawers(g,f0,y0,f1-f0,v.H-y0,v.r,v.D,c.xs[i],c.iw,v.D)}}},
tumba_kar:{c:'bedroom',p:[N('W','p_eni',450,350,700),N('H','p_biyik',520,400,700),N('D','p_teren',400,300,500),N('dr','p_tartpa',2,1,3,1),S('base','p_tiyek','ayaq',BASES)],
 f(g,v){const y0=v.base==='ayaq'?140:80;base(g,v.base,0,0,v.W,v.D,y0);const c=carc(g,0,y0,0,v.W,v.H-y0,v.D,1,undefined,1);drawers(g,0,y0,v.W,v.H-y0,v.dr,v.D,c.xs[0],c.iw,v.D)}},
krovat:{c:'bedroom',p:[N('W','p_mat_e',1600,800,2000),N('L','p_mat_u',2000,1900,2200),N('hb','p_bas_h',1000,700,1400),N('sh','p_qap_h',380,250,500),B('pod','p_pod',true),S('hbt','p_bas_t','ldsp',[['ldsp','o_ldsp_b'],['yumsaq','o_yumsaq']])],
 f(g,v){const X=v.W+2*T,two=v.W>1200;P(g,'bas','k',0,0,0,X,v.hb,T,{e:[2,2,0,0]});if(v.hbt==='yumsaq'){P(g,'qaplama','u',T,v.sh,T,X-2*T,v.hb-v.sh-40,60)}
  P(g,'ayaq_t','k',0,0,T+v.L,X,v.sh,T,{e:[2,2,0,0]});P(g,'tsarga','k',0,0,T,T,v.sh,v.L,{e:[1,2,0,0]});P(g,'tsarga','k',X-T,0,T,T,v.sh,v.L,{e:[1,2,0,0]});
  if(two)P(g,'orta','k',X/2-T/2,40,T,T,v.sh-90,v.L);if(v.pod){P(g,'yashik','k',T,40,T,X-2*T,T,v.L);H(g,'pod',1)}
  const cnt=Math.floor(v.L/130),rows=two?2:1;for(let i=0;i<cnt;i++)V(g,'lamel',T,v.sh-50,T+20+i*(v.L-60)/(cnt-1),X-2*T,10,53,'#d9b98c');
  V(g,'matras',T,v.sh-40,T,X-2*T,200,v.L,'#f3f1ec');led(g,T,30,T+v.L-10,X-2*T);
  H(g,'lamel',cnt*rows);H(g,'lamel_u',cnt*rows*2);H(g,'brus',(two?4:2)*v.L/1000);H(g,'styaj',4);H(g,'konf',8);H(g,'opora',two?6:4)}},
eki_qabat:{c:'kids',p:[N('W','p_mat_e',900,800,1200),N('L','p_mat_u',2000,1900,2000),N('H','p_biyik',1800,1600,2000)],
 f(g,v){const X=v.W+2*T,Z=v.L+2*T;for(const z of[0,Z-T])P(g,'tirew','k',0,0,z,X,v.H,T,{e:[2,2,0,0]});
  for(const y of[250,1250]){P(g,'tsarga','k',0,y,T,T,200,v.L,{e:[1,2,0,0]});P(g,'tsarga','k',X-T,y,T,T,200,v.L,{e:[1,2,0,0]});const cnt=Math.floor(v.L/130);for(let i=0;i<cnt;i++)V(g,'lamel',T,y+150,T+20+i*(v.L-60)/(cnt-1),X-2*T,10,53,'#d9b98c');V(g,'matras',T,y+160,T,X-2*T,160,v.L,'#f3f1ec');H(g,'lamel',cnt);H(g,'lamel_u',cnt*2)}
  P(g,'bort','k',X-T,1450,T,T,300,v.L-500,{e:[2,2,0,0]});P(g,'narvon','k',X,0,T+v.L-500,T,v.H-200,450,{e:[2,2,0,0]});for(let y=300;y<1400;y+=280)V(g,'step',X+T,y,T+v.L-500,40,30,450,'#c9a27a');
  H(g,'brus',v.L/1000*4);H(g,'styaj',8);H(g,'konf',12);H(g,'tutqish',1)}},
cherdak:{c:'kids',p:[N('W','p_mat_e',900,800,1200),N('L','p_mat_u',2000,1900,2000),N('H','p_biyik',1800,1600,2000),B('tb','p_tumba',true)],
 f(g,v){const X=v.W+2*T,Z=v.L+2*T;for(const z of[0,Z-T])P(g,'tirew','k',0,0,z,X,v.H,T,{e:[2,2,0,0]});
  P(g,'tsarga','k',0,1250,T,T,200,v.L,{e:[1,2,0,0]});P(g,'tsarga','k',X-T,1250,T,T,200,v.L,{e:[1,2,0,0]});const cnt=Math.floor(v.L/130);for(let i=0;i<cnt;i++)V(g,'lamel',T,1400,T+20+i*(v.L-60)/(cnt-1),X-2*T,10,53,'#d9b98c');
  V(g,'matras',T,1410,T,X-2*T,160,v.L,'#f3f1ec');P(g,'bort','k',X-T,1450,T,T,300,v.L-500,{e:[2,2,0,0]});P(g,'narvon','k',X,0,T+v.L-500,T,v.H-200,450,{e:[2,2,0,0]});
  P(g,'stol_usti','k',T,740,T,X-2*T,T,Math.min(1200,v.L-400),{e:[1,0,0,0]});if(v.tb){const c=carc(g,T,0,Z-T-450,X-2*T,740,450,1,undefined,1);drawers(g,T,0,X-2*T,740,3,Z-T,c.xs[0],c.iw,450)}
  H(g,'lamel',cnt);H(g,'lamel_u',cnt*2);H(g,'brus',v.L/1000*2);H(g,'styaj',8);H(g,'konf',10);H(g,'tutqish',1)}},
tumba_tv:{c:'tv',p:[N('W','p_eni',1800,800,3000),N('H','p_biyik',450,300,700),N('D','p_teren',420,300,550),N('n','p_bolim',3,2,6,1),S('m','p_ornat','ayaq',[['ayaq','o_ayaqta'],['asqish','o_asqish']])],
 f(g,v){const y0=v.m==='ayaq'?120:400;if(v.m==='ayaq')base(g,'ayaq',0,0,v.W,v.D,y0);else H(g,'naves',v.W>1500?3:2);const c=carc(g,0,y0,0,v.W,v.H,v.D,v.n,undefined,1);
  for(let i=0;i<v.n;i++){const[f0,f1]=fz(c,i),k=i%3;if(k===0)drawers(g,f0,y0,f1-f0,v.H,v.H>420?2:1,v.D,c.xs[i],c.iw,v.D);else if(k===1)shelf(g,c.xs[i],y0+v.H/2,c.iw,0,v.D,0);else doors(g,f0,y0,f1-f0,v.H,v.D,1,'top')}
  led(g,0,y0-6,v.D-60,v.W)}},
tv_wall:{c:'tv',p:[N('W','p_eni',3000,1800,5000),N('H','p_biyik',2700,2200,3200),S('pt','p_paneli','reyka',[['reyka','o_reyka'],['tegis','o_tegis'],['mramor','o_mramor']]),B('sh','p_qaptal_st',true),B('kamin','p_kamin',false)],
 f(g,v){const pw=v.sh?Math.min(2000,v.W-1000):v.W,px=(v.W-pw)/2;
  if(v.pt==='reyka'){P(g,'panel','k',px,0,0,pw,v.H,T);const n=Math.floor(pw/60);for(let i=0;i<n;i++)P(g,'reyka','f',px+i*60+10,0,T,40,v.H,20)}
  else if(v.pt==='tegis'){const k=Math.ceil(pw/1200);for(let i=0;i<k;i++)P(g,'panel','f',px+i*pw/k+1,0,0,pw/k-2,v.H,fasT(g))}
  else{const k=Math.ceil(pw/1200);for(let i=0;i<k;i++)P(g,'kera','kr',px+i*pw/k+1,0,0,pw/k-2,v.H,12)}
  H(g,'mix',Math.round(pw/100));const tw=Math.min(1800,pw-200),tx=(v.W-tw)/2;V(g,'tv',(v.W-1450)/2,1000,40,1450,830,40,'#0d0d0f');
  const c=carc(g,tx,300,40,tw,400,400,3,undefined,1);H(g,'naves',3);drawers(g,tx,300,tw/3,400,1,440,c.xs[0],c.iw,400);
  if(v.kamin){V(g,'fire',tx+tw/3+30,330,300,tw/3-60,200,120,'#ff7a2a',0,{led:1});H(g,'kamin',1)}else doors(g,tx+tw/3,300,tw/3,400,440,1,'top');
  doors(g,tx+2*tw/3,300,tw/3,400,440,1,'top');led(g,tx,294,400,tw);
  if(v.sh){for(const x of[0,v.W-500]){const c2=carc(g,x,0,0,500,v.H-200,350,1);for(let y=c2.y0+380;y<c2.y0+c2.ih-100;y+=380)shelf(g,c2.xs[0],y,c2.iw,0,350,1);doors(g,x,0,500,700,350,1,'top')}}}},
stellaj:{c:'living',p:[N('W','p_eni',800,400,3000),N('H','p_biyik',2000,800,2800),N('D','p_teren',320,250,450),N('n','p_bagana',2,1,8,1),N('sh','p_polka_n',5,1,10,1),B('dz','p_tom_esik',true)],
 f(g,v){base(g,'opora',0,0,v.W,v.D,60);const c=carc(g,0,60,0,v.W,v.H-60,v.D,v.n),dz=v.dz?700:0;
  for(let i=0;i<v.n;i++){const[f0,f1]=fz(c,i),bot=c.y0+dz,step=(c.y0+c.ih-bot)/(v.sh+(dz?0:1));
   if(dz){shelf(g,c.xs[i],c.y0+dz-T,c.iw,0,v.D,1);doors(g,f0,60,f1-f0,dz+T,v.D,f1-f0>620?2:1,'top')}
   for(let k=1;k<=v.sh-(dz?1:0);k++)shelf(g,c.xs[i],bot+k*step,c.iw,0,v.D,1)}}},
vitrina:{c:'dining',p:[N('W','p_eni',1000,500,2000),N('H','p_biyik',2000,1200,2400),N('D','p_teren',400,300,500),N('sh','p_polka_n',4,1,6,1)],
 f(g,v){base(g,'cokol',0,0,v.W,v.D,60);const c=carc(g,0,60,0,v.W,v.H-60,v.D,1),bz=700,step=(c.ih-bz)/(v.sh+1);
  shelf(g,c.xs[0],c.y0+bz-T,c.iw,0,v.D,1);doors(g,0,60,v.W,bz+T,v.D,v.W>600?2:1,'top');
  for(let k=1;k<=v.sh;k++)P(g,'polka','g',c.xs[0]+1,c.y0+bz+k*step,4,c.iw-2,6,v.D-30);H(g,'polka_u',4*v.sh);
  doors(g,0,60+bz+T,v.W,v.H-60-bz-T,v.D,v.W>600?2:1,'mid','g')}},
jurnal:{c:'living',p:[N('W','p_uzin',1000,500,1600),N('D','p_eni',600,400,900),N('H','p_biyik',450,350,550)],
 f(g,v){P(g,'stol_usti','k',0,v.H-T,0,v.W,T,v.D,{e:[2,2,0,0]});P(g,'tomengi_p','k',40,130,40,v.W-80,T,v.D-80,{e:[2,2,0,0]});
  for(const x of[30,v.W-70])for(const z of[30,v.D-70])V(g,'leg',x,0,z,40,v.H-T,40,'#222',1);H(g,'j_ayaq',4);H(g,'mix',24)}},
stol_as:{c:'dining',p:[N('W','p_uzin',1400,800,3000),N('D','p_eni',800,600,1200),N('H','p_biyik',750,700,1100),S('sh','p_forma','tort',[['tort','o_tort'],['dom','o_dom']]),B('ext','p_uzay',false)],
 f(g,v){const round=v.sh==='dom',W=round?Math.max(v.W,v.D):v.W,Dd=round?W:v.D;P(g,'stol_usti','k',0,v.H-T,0,W,T,Dd,round?{e:[0,0,0,0],cyl:1,note:'note_cyl'}:{e:[2,2,0,0]});
  if(round){P(g,'tirew','k',W/2-200,0,W/2-T/2,400,v.H-T,T,{e:[2,2,0,0]});P(g,'tirew','k',W/2-T/2,0,W/2-200,T,v.H-T,400,{e:[2,2,0,0]});H(g,'konf',8)}
  else{P(g,'tsarga','k',60,v.H-T-100,60,W-120,100,T,{e:[1,0,0,0]});P(g,'tsarga','k',60,v.H-T-100,Dd-60-T,W-120,100,T,{e:[1,0,0,0]});
   P(g,'tsarga','k',60,v.H-T-100,60+T,T,100,Dd-120-2*T,{e:[1,0,0,0]});P(g,'tsarga','k',W-60-T,v.H-T-100,60+T,T,100,Dd-120-2*T,{e:[1,0,0,0]});
   for(const x of[40,W-90])for(const z of[40,Dd-90])V(g,'leg',x,0,z,50,v.H-T,50,'#222',1);H(g,'stol_ayaq',4);H(g,'konf',8)}
  if(v.ext)H(g,'razd',1);H(g,'mix',32)}},
stol_jumis:{c:'office',p:[N('W','p_eni',1200,800,2400),N('D','p_teren',600,500,900),N('H','p_biyik',750,700,780),B('tb','p_tumba',true)],
 f(g,v){P(g,'stol_usti','k',0,v.H-T,0,v.W,T,v.D,{e:[2,2,0,0]});P(g,'ayaq_panel','k',0,0,0,T,v.H-T,v.D,{e:[1,2,0,0]});P(g,'ayaq_panel','k',v.W-T,0,0,T,v.H-T,v.D,{e:[1,2,0,0]});
  P(g,'arqa_panel','k',T,v.H-T-350,40,v.W-2*T,350,T,{e:[1,0,0,0]});H(g,'konf',12);H(g,'opora',4);
  if(v.tb){const x=v.W-T-400-T;P(g,'tumba_q','k',x,60,0,T,v.H-T-60,v.D,{e:[1,0,0,0]});P(g,'tumba_t','k',x+T,60,0,400,T,v.D,{e:[1,0,0,0]});H(g,'konf',8);drawers(g,x+T,60+T,400,v.H-2*T-60-T,3,v.D,x+T,400,v.D)}
  led(g,T,v.H-T-8,v.D-40,v.W-2*T)}},
stol_bur:{c:'office',p:[N('W1','p_w1',1600,1000,2400),N('W2','p_w2',1400,900,2000),N('D','p_teren',650,500,800),N('H','p_biyik',750,700,780)],
 f(g,v){P(g,'stol_usti','k',0,v.H-T,0,v.W1,T,v.D,{e:[1,1,0,0]});P(g,'stol_usti','k',0,v.H-T,v.D,v.D,T,v.W2-v.D,{e:[1,1,0,0]});
  P(g,'ayaq_panel','k',v.W1-T,0,0,T,v.H-T,v.D,{e:[1,2,0,0]});P(g,'ayaq_panel','k',0,0,v.W2-T,v.D,v.H-T,T,{e:[1,2,0,0]});P(g,'ayaq_panel','k',v.D-T,0,v.D,T,v.H-T,T*3,{e:[1,2,0,0]});
  P(g,'arqa_panel','k',T,v.H-T-350,20,v.W1-2*T,350,T,{e:[1,0,0,0]});H(g,'konf',16);H(g,'opora',4);H(g,'kabel',1)}},
stol_asq:{c:'office',p:[N('W','p_eni',1000,600,2000),N('D','p_teren',450,350,600),N('H','p_biyik',750,700,800),B('top','p_polka_ust',true)],
 f(g,v){P(g,'stol_usti','k',0,v.H-T,0,v.W,T,v.D,{e:[2,2,0,0]});H(g,'kronsh',v.W>1200?3:2);const c=carc(g,0,v.H-T-160,0,v.W,160,v.D-20,1,undefined,1);drawers(g,0,v.H-T-160,v.W,160,1,v.D-20,c.xs[0],c.iw,v.D-20);H(g,'naves',2);
  if(v.top){P(g,'polka_b','k',0,v.H+450,0,v.W,T,250,{e:[1,2,0,0]});H(g,'kronsh',2);led(g,20,v.H+440,200,v.W-40)}}},
prixojka:{c:'hallway',p:[N('W','p_eni',1200,900,2000),N('H','p_biyik',2100,1800,2500),N('D','p_teren',400,300,550),B('ayna','p_ayna',true)],
 f(g,v){base(g,'cokol',0,0,500,v.D,60);const c=carc(g,0,60,0,500,v.H-60,v.D,1);shelf(g,c.xs[0],v.H-400,c.iw,0,v.D,1);rod(g,c.xs[0],v.H-470,c.iw,0,v.D);shelf(g,c.xs[0],400,c.iw,0,v.D,0);
  doors(g,0,60,500,v.H-60,v.D,1,'mid');if(v.ayna)P(g,'ayna','m',70,700,v.D+fasT(g),360,1200,4,{front:1});
  const rw=v.W-500;base(g,'cokol',500,0,rw,v.D,60);const c2=carc(g,500,60,0,rw,500,v.D,1,undefined,1);shelf(g,c2.xs[0],310,c2.iw,0,v.D,0);doors(g,500,60,rw,500,v.D,rw>620?2:1,'top');
  P(g,'qaptal','k',v.W-T,560,0,T,v.H-560,v.D,{e:[1,0,0,0]});P(g,'ilgish_p','k',500,1300,0,rw-T,500,T,{e:[2,0,0,0]});
  P(g,'shlyapa','k',500,v.H-T,0,rw-T,T,v.D,{e:[1,1,0,0]});led(g,520,v.H-T-8,v.D-50,rw-40);H(g,'konf',8);const hk=Math.floor((rw-T)/150);for(let i=0;i<hk;i++)V(g,'hook',530+i*150,1550,T,20,60,40,'#999',1);H(g,'ilgish_k',hk)}},
obuv:{c:'hallway',p:[N('W','p_eni',800,400,1600),N('H','p_biyik',1000,600,1400),N('D','p_teren',320,250,400),N('n','p_bolim',2,1,4,1),S('base','p_tiyek','opora',BASES)],
 f(g,v){const y0=v.base==='ayaq'?120:60;base(g,v.base,0,0,v.W,v.D,y0);const c=carc(g,0,y0,0,v.W,v.H-y0,v.D,v.n,undefined,1);
  for(let i=0;i<v.n;i++){const[f0,f1]=fz(c,i);for(let y=c.y0+230;y<c.y0+c.ih-80;y+=230)shelf(g,c.xs[i],y,c.iw,0,v.D,0);doors(g,f0,y0,f1-f0,v.H-y0,v.D,1,'top')}}},
ilgish:{c:'hallway',p:[N('W','p_eni',1200,600,2000),N('H','p_biyik',2000,1600,2400),N('D','p_teren',380,300,450)],
 f(g,v){const c=carc(g,0,60,0,v.W,400,v.D,2,undefined,1);base(g,'opora',0,0,v.W,v.D,60);shelf(g,c.xs[0],c.y0+170,c.iw,0,v.D,0);shelf(g,c.xs[1],c.y0+170,c.iw,0,v.D,0);
  P(g,'oturgish','k',0,460,0,v.W,T,v.D+20,{e:[2,2,0,0]});V(g,'cushion',20,476,20,v.W-40,60,v.D-20,'#cbbfae');
  P(g,'ilgish_p','k',0,1100,0,v.W,600,T,{e:[2,2,0,0]});P(g,'shlyapa','k',0,v.H-T,0,v.W,T,v.D-80,{e:[1,2,0,0]});H(g,'kronsh',2);H(g,'naves',2);
  const hk=Math.floor(v.W/180);for(let i=0;i<hk;i++)V(g,'hook',90+i*180,1450,T,20,60,40,'#999',1);H(g,'ilgish_k',hk)}},
vanna:{c:'bathroom',p:[N('W','p_eni',800,400,1600),N('H','p_biyik',600,450,800),N('D','p_teren',460,350,550),S('typ','p_turi','tartpa',[['esik','o_esik'],['tartpa','o_tartpa']]),S('m','p_ornat','asqish',[['ayaq','o_ayaqta'],['asqish','o_asqish']]),S('rk','p_rakovina','1',[['1','o_1'],['2','o_2']])],
 f(g,v){const y0=v.m==='ayaq'?100:300;if(v.m==='ayaq')base(g,'kux',0,0,v.W,v.D,100);else H(g,'naves',2);const c=carc(g,0,y0,0,v.W,v.H,v.D,1,undefined,1);
  if(v.typ==='esik')doors(g,0,y0,v.W,v.H,v.D,v.W>500?2:1,'top');else drawers(g,0,y0,v.W,v.H,2,v.D,c.xs[0],c.iw,v.D);
  V(g,'sinkb',0,y0+v.H,0,v.W,140,v.D+20,'#f5f5f5');led(g,0,y0-6,v.D-60,v.W)}},
vanna_qalam:{c:'bathroom',p:[N('W','p_eni',400,300,600),N('H','p_biyik',1700,1200,2000),N('D','p_teren',300,250,400),N('sh','p_polka_n',4,2,6,1)],
 f(g,v){H(g,'naves',2);const c=carc(g,0,300,0,v.W,v.H,v.D,1,undefined,1),st=c.ih/(v.sh+1);for(let k=1;k<=v.sh;k++)shelf(g,c.xs[0],c.y0+k*st,c.iw,0,v.D,0);H(g,'kir',0);doors(g,0,300,v.W,v.H,v.D,1,'mid')}},
ayna_shkaf:{c:'bathroom',p:[N('W','p_eni',600,400,1200),N('H','p_biyik',700,500,900),N('D','p_teren',150,120,200)],
 f(g,v){const c=carc(g,0,1200,0,v.W,v.H,v.D,1);H(g,'naves',2);shelf(g,c.xs[0],c.y0+c.ih/3,c.iw,0,v.D,0);shelf(g,c.xs[0],c.y0+2*c.ih/3,c.iw,0,v.D,0);doors(g,0,1200,v.W,v.H,v.D,v.W>600?2:1,'mid','m')}},
skameyka:{c:'balcony',p:[N('W','p_eni',1200,600,2000),N('H','p_biyik',450,380,500),N('D','p_teren',420,350,500)],
 f(g,v){const c=carc(g,0,60,0,v.W,v.H-60-T,v.D,1,undefined,1);base(g,'opora',0,0,v.W,v.D,60);P(g,'oturgish','k',0,v.H-T,0,v.W,T,v.D+10,{e:[2,2,0,0]});V(g,'cushion',20,v.H,20,v.W-40,60,v.D-30,'#cbbfae');H(g,'gaz',2);H(g,'topsa',2)}},
panel:{c:'extra',p:[N('W','p_eni',3000,600,8000),N('H','p_biyik',2700,1000,3500),S('pt','p_paneli','reyka',[['reyka','o_reyka'],['tegis','o_tegis'],['mramor','o_mramor']])],
 f(g,v){if(v.pt==='reyka'){const k=Math.ceil(v.W/2070);for(let i=0;i<k;i++)P(g,'panel','k',i*v.W/k,0,0,v.W/k,v.H,T);const n=Math.floor(v.W/60);for(let i=0;i<n;i++)P(g,'reyka','f',i*60+10,0,T,40,v.H,20)}
  else if(v.pt==='tegis'){const k=Math.ceil(v.W/1200);for(let i=0;i<k;i++)P(g,'panel','f',i*v.W/k+1,0,0,v.W/k-2,v.H,fasT(g))}
  else{const k=Math.ceil(v.W/1200);for(let i=0;i<k;i++)P(g,'kera','kr',i*v.W/k+1,0,0,v.W/k-2,v.H,12)}
  H(g,'mix',Math.round(v.W/100*3));led(g,0,v.H-20,40,v.W)}},
polka_asq:{c:'extra',p:[N('W','p_eni',800,300,2400),N('D','p_teren',250,150,350),N('n','p_polka_n',3,1,6,1),N('st','p_aralik',350,200,600)],
 f(g,v){for(let i=0;i<v.n;i++){const y=1000+i*v.st;P(g,'polka_b','k',0,y,0,v.W,T*2,v.D,{e:[1,2,0,0]});H(g,'kronsh',v.W>1000?3:2);led(g,20,y-6,v.D-40,v.W-40)}}},
bar:{c:'extra',p:[N('W','p_eni',1600,800,3000),N('H','p_biyik',1100,1000,1150),N('D','p_teren',500,350,600),B('mb','p_minibar',true)],
 f(g,v){base(g,'cokol',0,0,v.W,v.D-100,80);const c=carc(g,0,80,0,v.W,v.H-80-TT,v.D-100,2,undefined,1);
  if(v.mb){for(let i=0;i<2;i++)for(let y=c.y0+280;y<c.y0+c.ih-100;y+=280)shelf(g,c.xs[i],y,c.iw,0,v.D-100,0);H(g,'butilka',1)}
  else doors(g,0,80,v.W,v.H-80-TT,v.D-100,2,'top');P(g,'bar_usti','top',-30,v.H-TT,0,v.W+60,TT,v.D);led(g,0,v.H-TT-8,v.D-140,v.W)}},
detal:{c:'extra',p:[N('W','p_eni',600,50,2800),N('H','p_biyik',720,50,2800),S('or','p_orient','tik',[['tik','o_tik'],['gor','o_gor'],['yan','o_yan']])],
 f(g,v){if(v.or==='gor')P(g,'polka_b','k',0,0,0,v.W,T,v.H,{e:[2,2,0,0]});else if(v.or==='yan')P(g,'qaptal','k',0,0,0,T,v.H,v.W,{e:[2,2,0,0]});else P(g,'panel','k',0,0,0,v.W,v.H,T,{e:[2,2,0,0]});H(g,'konf',4)}},
quti:{c:'extra',p:[N('W','p_eni',800,150,2700),N('H','p_biyik',800,150,2800),N('D','p_teren',450,150,800),N('sh','p_polka_n',1,0,8,1),S('dz','p_esikler','2',[['0','o_0'],['1','o_1'],['2','o_2']]),N('dr','p_tartpa',0,0,4,1),S('base','p_tiyek','opora',BASES.concat([['none','o_none']]))],
 f(g,v){const y0=v.base==='none'?0:v.base==='ayaq'?120:60;base(g,v.base,0,0,v.W,v.D,y0);const c=carc(g,0,y0,0,v.W,v.H-y0,v.D,1),drH=Math.min(v.dr*170,c.ih-100);
  if(v.dr){drawers(g,0,y0,v.W,drH+T,v.dr,v.D,c.xs[0],c.iw,v.D);shelf(g,c.xs[0],c.y0+drH,c.iw,0,v.D,1)}
  const bot=c.y0+(v.dr?drH+T:0),st=(c.y0+c.ih-bot)/(v.sh+1);for(let k=1;k<=v.sh;k++)shelf(g,c.xs[0],bot+k*st,c.iw,0,v.D,0);
  if(v.dz!=='0')doors(g,0,y0+(v.dr?drH+T:0),v.W,v.H-y0-(v.dr?drH+T:0),v.D,+v.dz,v.H>1200?'mid':'top')}},
texnika:{c:'kitchen',p:[S('typ','p_turi','muz',[['muz','o_muz'],['kir','o_kir'],['idis','o_idis'],['plita','o_plita']])],
 f(g,v){if(v.typ==='muz'){V(g,'fridge',0,0,0,600,2000,650,'#e6e6e6',1);V(g,'fline',0,1300,650,600,6,4,'#9a9a9a',1);V(g,'fh',540,1400,654,16,300,20,'#888',1);V(g,'fh',540,900,654,16,300,20,'#888',1)}
  else if(v.typ==='kir'){V(g,'wash',0,0,0,600,850,550,'#f2f2f2');V(g,'door',150,250,550,300,300,10,'#3a3d42',1);V(g,'panel',0,750,552,600,100,4,'#d8d8d8')}
  else if(v.typ==='idis'){V(g,'dish',0,0,0,600,820,570,'#c9c9c9',1);V(g,'dh',150,720,572,300,20,20,'#777',1)}
  else{V(g,'stove',0,0,0,600,850,600,'#efefef');V(g,'top',0,850,0,600,10,600,'#1b1b1b');V(g,'oven',60,200,602,480,400,6,'#2a2a2c')}}}
};
const CATS=['kitchen','wardrobe','bedroom','kids','tv','living','dining','office','hallway','bathroom','balcony','extra'];
function defaults(t){const o={};GEN[t].p.forEach(p=>o[p.k]=p.d);return o}
function gen(it){T=BOARDS[it.o.bm]||16;const g={p:[],hw:{},o:it.o,T,ledM:0};GEN[it.t].f(g,it.v);if(g.ledM)H(g,'led_b',Math.ceil(g.ledM/5));
 for(const[k,q]of Object.entries(it.acc||{}))if(HW[k]&&HW[k][3]&&q>0)g.hw[k+(HW[k][1]?'|'+it.o.cls:'')+'|acc']=(+q);
 return g}

/* --- reńler --- */
const col = k => COLORS.find(c=>c.key===k) || COLORS[0];
const cname = k => { const c=col(k); return (c.name&&c.name[['kaa','uz','ru'][LI]])||c.key; };

/* --- detallar dizimi --- */
function cuts(it,g){const o=it.o,out=[],bm=o.bm||'ldsp16';
 for(const p of g.p){if(p.r==='v')continue;const d=[p.sx,p.sy,p.sz].map(Math.round).sort((a,b)=>b-a),[L,W,t]=d;let mat,kind,c,wood=0,pk;
  if(p.r==='k'||p.r==='d'){const k=col(o.kd);mat=tr('b_'+bm)+' · '+cname(o.kd);kind='board';pk=bm;c=k.hex;wood=k.wood}
  else if(p.r==='f'){const f=col(o.fd);c=f.hex;if(o.ft==='ldsp'){mat=tr('b_'+bm)+' · '+cname(o.fd);kind='board';pk=bm;wood=f.wood}else{mat=tr('f_'+o.ft)+' · '+cname(o.fd);kind='area';pk=o.ft}}
  else if(p.r==='b'){mat=tr('m_hdf');kind='board';pk='hdf';c='#eee'}else if(p.r==='m'){mat=tr('m_ayna');kind='area';pk='ayna';c='#cfe3ea'}
  else if(p.r==='g'){mat=tr('m_shiyshe');kind='area';pk='m_shiyshe';c='#d7ecef'}else if(p.r==='u'){mat=tr('m_yumsaq');kind='area';pk='yumsaq';c='#cbbfae'}
  else if(p.r==='kr'){mat=tr('m_kera')+' · '+cname(o.td);kind='area';pk='kera';c=col(o.td).hex}
  else{const k=col(o.td);mat=tr(o.tt||'top_post')+' · '+cname(o.td);kind='top';pk=o.tt||'top_post';c=k.hex}
  out.push({n:p.n,gk:p.gk,L,W,t,mat,kind,pk,c,wood,note:p.note,e:p.e||[0,0,0,0]})}
 const m=new Map();for(const x of out){const k=[x.n,x.gk,x.L,x.W,x.t,x.mat,x.e].join('|');m.has(k)?m.get(k).q++:m.set(k,Object.assign(x,{q:1}))}
 return [...m.values()].sort((a,b)=>a.mat.localeCompare(b.mat)||b.L*b.W-a.L*a.W)}
const partName = c => (c.gk?tr(c.gk)+' · ':'')+tr(c.n)+(c.note?' — '+tr(c.note):'');
const SH={L:2800,W:2070,trim:10,kerf:4};
function pack(list,rot){const SL=SH.L-2*SH.trim,SW=SH.W-2*SH.trim,k=SH.kerf,sheets=[],over=[];
 const items=[];list.forEach(x=>{for(let i=0;i<x.q;i++)items.push(x)});items.sort((a,b)=>b.W-a.W||b.L-a.L);
 for(const it of items){const ors=[[it.L,it.W]];if(rot)ors.push([it.W,it.L]);const fit=ors.filter(([a,b])=>a<=SL&&b<=SW);if(!fit.length){over.push(it);continue}
  let best=null;for(const s of sheets)for(const sh of s.rows)for(const[a,b]of fit)if(b<=sh.h&&sh.x+a<=SL){const w=sh.h-b;if(!best||w<best.w)best={s,sh,a,b,w}}
  if(best){best.s.parts.push({x:best.sh.x,y:best.sh.y,a:best.a,b:best.b,it});best.sh.x+=best.a+k;continue}
  let placed=false;for(const s of sheets){for(const[a,b]of fit)if(s.y+b<=SW){const sh={y:s.y,h:b,x:a+k};s.rows.push(sh);s.parts.push({x:0,y:sh.y,a,b,it});s.y+=b+k;placed=true;break}if(placed)break}
  if(!placed){const[a,b]=fit[0],s={rows:[{y:0,h:b,x:a+k}],parts:[{x:0,y:0,a,b,it}],y:b+k};sheets.push(s)}}
 sheets.forEach(s=>s.use=s.parts.reduce((t,p)=>t+p.a*p.b,0)/(SH.L*SH.W));return {sheets,over}}

/* --- tolıq esap --- */
function hwName(k){const[b,cls,acc]=k.split('|');const nv=b.match(/^naprav(\d+)$/),key=nv?'naprav':b;return tr('h_'+key)+(nv?' '+nv[1]+' mm':'')+(cls&&cls!=='acc'?' — '+tr('cls_'+cls):'')}
function hwPrice(k){const[b,cls]=k.split('|');const key=/^naprav\d+$/.test(b)?'naprav':b,h=HW[key];return (PRICES.hw[key]??h[2])*(cls&&CLM[cls]?CLM[cls]:1)}
function spec(items,opts){opts=opts||{};const PR=Object.assign({},PR0,PRICES.pr),all=[],hw={},acc={};let pos=0,parts=0;
 items.forEach(it=>{const g=gen(it);cuts(it,g).forEach(c=>{c.item=it.name;c.pos=++pos;parts+=c.q;all.push(c)});
  for(const k in g.hw){if(k.endsWith('|acc'))acc[k]=(acc[k]||0)+g.hw[k];else hw[k]=(hw[k]||0)+g.hw[k]}});
 const groups={};all.forEach(c=>{(groups[c.mat]=groups[c.mat]||{kind:c.kind,pk:c.pk,c:c.c,wood:c.wood,list:[]}).list.push(c)});
 const lines=[],sheets=[],kr={};let nSheets=0,km=0;const add=(cat,n,q,u,p)=>lines.push({cat,n,q,u,p,s:q*p});
 for(const[mat,gr]of Object.entries(groups)){
  if(gr.kind==='board'){const r=pack(gr.list,!gr.wood),q=r.sheets.length+r.over.length;nSheets+=q;add('mat',mat,q,'list',PR[gr.pk]);sheets.push({mat,c:gr.c,r})}
  else if(gr.kind==='top'){const m=Math.ceil(gr.list.reduce((t,c)=>t+c.L*c.q,0)/100)/10;add('mat',mat,m,'m',PR[gr.pk])}
  else{const a=Math.ceil(gr.list.reduce((t,c)=>t+c.L*c.W*c.q,0)/1e4)/100;add('mat',mat,a,'m2',PR[gr.pk]*(gr.pk===items[0]?.o?.ft?1:1))}}
 all.forEach(c=>{const nm=c.mat.split(' · ').slice(-1)[0];if(c.e[0]||c.e[1])kr['k2|'+nm]=(kr['k2|'+nm]||0)+(c.e[0]*c.L+c.e[1]*c.W)*c.q/1000;if(c.e[2]||c.e[3])kr['k04|'+nm]=(kr['k04|'+nm]||0)+(c.e[2]*c.L+c.e[3]*c.W)*c.q/1000});
 for(const[k,m]of Object.entries(kr)){const[t,nm]=k.split('|'),q=Math.ceil(m*1.1*10)/10;km+=q;add('edge',tr(t)+' · '+nm,q,'m',PR[t])}
 const hwl=Object.entries(hw).map(([k,q])=>{const b=k.split('|')[0],key=/^naprav\d+$/.test(b)?'naprav':b,u=HW[key][0];return {k,n:hwName(k),q:u==='m'?Math.ceil(q*10)/10:Math.ceil(q),u,p:hwPrice(k)}}).sort((a,b)=>a.n.localeCompare(b.n));
 hwl.forEach(h=>add('hw',h.n,h.q,h.u,h.p));
 Object.entries(acc).forEach(([k,q])=>{const b=k.split('|')[0];add('acc',hwName(k.replace('|acc','')),q,HW[b][0],hwPrice(k.replace('|acc','')))});
 const base=lines.reduce((t,l)=>t+l.s,0);
 add('prod',tr('pr_raspil'),nSheets,'list',PR.raspil);add('prod',tr('pr_kpri'),Math.ceil(km),'m',PR.kpri);add('prod',tr('pr_cnc'),parts,'dana',PR.cnc);
 add('prod',tr('pr_jiy')+' ('+PR.jiy+'%)',1,'pct',base*PR.jiy/100);
 const pre=lines.reduce((t,l)=>t+l.s,0);
 if(opts.delivery)add('del',tr('pr_dost')+(opts.km?' ('+opts.km+' km)':''),1,'pct',PR.dost_base+(+opts.km||0)*PR.dost_km);
 if(opts.install)add('ins',tr('pr_ust')+' ('+PR.ust+'%)',1,'pct',pre*PR.ust/100);
 const by={};lines.forEach(l=>by[l.cat]=(by[l.cat]||0)+l.s);
 return {cuts:all,sheets,lines,hw:hwl,by,total:lines.reduce((t,l)=>t+l.s,0),nSheets,km,parts}}

/* --- sızılma --- */
function bbox(ps){return ps.reduce((b,p)=>[Math.min(b[0],p.x),Math.max(b[1],p.x+p.sx),Math.min(b[2],p.y),Math.max(b[3],p.y+p.sy),Math.min(b[4],p.z),Math.max(b[5],p.z+p.sz)],[1e9,-1e9,1e9,-1e9,1e9,-1e9])}
function drawSVG(g,view,opt){opt=opt||{};const TT_=g.T||16,FILL={k:'#ffffff',d:'#f7f7f7',f:'#efe7da',b:'#f0f0f0',m:'#dcecf1',g:'#e3f2f4',u:'#e6dccd',kr:'#ece9e4',top:'#d8d4ce',v:'#e3e3e3'};
 let ps=g.p.filter(p=>view!=='inner'||!p.front);
 if(view==='side'){const b=bbox(ps),xc=b[0]+Math.min(260,(b[1]-b[0])/2);ps=ps.filter(p=>p.x<=xc&&p.x+p.sx>=xc)}
 const pr=p=>view==='side'?{u:p.z,v:p.y,w:p.sz,h:p.sy,d:p.x}:view==='plan'?{u:p.x,v:-(p.z+p.sz),w:p.sx,h:p.sz,d:p.y}:{u:p.x,v:p.y,w:p.sx,h:p.sy,d:p.z+(p.front?1e5:0)};
 const R=ps.map(p=>Object.assign(pr(p),{p})).sort((a,b)=>a.d-b.d);if(!R.length)return '';
 const u0=Math.min(...R.map(r=>r.u)),u1=Math.max(...R.map(r=>r.u+r.w)),v0=Math.min(...R.map(r=>r.v)),v1=Math.max(...R.map(r=>r.v+r.h));
 const S=Math.max(u1-u0,v1-v0),sw=S/450,fs=Math.max(22,S/28),m=opt.dims===false?S*.03:fs*4.2,Y=v=>v1-v;
 let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${u0-m} ${-m*1.1} ${u1-u0+2*m} ${v1-v0+2*m}" font-family="Arial,sans-serif" role="img">`;
 for(const r of R){const p=r.p,cyl=p.cyl&&view==='plan';
  s+=cyl?`<ellipse cx="${r.u+r.w/2}" cy="${Y(r.v+r.h/2)}" rx="${r.w/2}" ry="${r.h/2}" fill="${FILL[p.r]}" stroke="#1d1d1d" stroke-width="${sw}"/>`:`<rect x="${r.u}" y="${Y(r.v+r.h)}" width="${r.w}" height="${r.h}" fill="${p.r==='v'&&p.col?p.col+(p.led?'':'55'):FILL[p.r]}" stroke="#1d1d1d" stroke-width="${p.r==='v'?sw*.6:sw}"/>`;
  if(view==='front'&&p.hd&&g.o.hand!=='push'&&!p.fn){const hl=g.o.hand==='knopka'?S/150:128;s+=p.hd.o==='h'?`<line x1="${p.hd.x-hl/2}" x2="${p.hd.x+hl/2}" y1="${Y(p.hd.y)}" y2="${Y(p.hd.y)}" stroke="#1d1d1d" stroke-width="${sw*3}"/>`:`<line x1="${p.hd.x}" x2="${p.hd.x}" y1="${Y(p.hd.y-hl/2)}" y2="${Y(p.hd.y+hl/2)}" stroke="#1d1d1d" stroke-width="${sw*3}"/>`}}
 if(opt.dims===false)return s+'</svg>';
 const dh=(a,b,y,lab)=>`<g stroke="#b5532e" stroke-width="${sw}"><line x1="${a}" x2="${b}" y1="${y}" y2="${y}"/><line x1="${a}" x2="${a}" y1="${y-fs*.5}" y2="${y+fs*.5}"/><line x1="${b}" x2="${b}" y1="${y-fs*.5}" y2="${y+fs*.5}"/></g><text x="${(a+b)/2}" y="${y-fs*.35}" font-size="${(b-a)<fs*2.2?fs*.75:fs}" text-anchor="middle" fill="#b5532e">${lab}</text>`;
 const dv=(a,b,x,lab)=>`<g stroke="#b5532e" stroke-width="${sw}"><line y1="${a}" y2="${b}" x1="${x}" x2="${x}"/><line y1="${a}" y2="${a}" x1="${x-fs*.5}" x2="${x+fs*.5}"/><line y1="${b}" y2="${b}" x1="${x-fs*.5}" x2="${x+fs*.5}"/></g><text transform="translate(${x-fs*.35} ${(a+b)/2}) rotate(-90)" font-size="${Math.abs(b-a)<fs*2.2?fs*.75:fs}" text-anchor="middle" fill="#b5532e">${lab}</text>`;
 s+=dh(u0,u1,Y(v0)+fs*2.6,Math.round(u1-u0))+dv(Y(v1),Y(v0),u0-fs*2.6,Math.round(v1-v0));
 if(view==='inner'){const vs=R.filter(r=>r.p.r==='k'&&Math.round(r.w)===TT_&&r.h>r.w*4),bp=[...new Set([u0,u1,...vs.flatMap(r=>[r.u,r.u+r.w])].map(Math.round))].sort((a,b)=>a-b);
  for(let i=0;i<bp.length-1;i++)if(bp[i+1]-bp[i]>TT_+2)s+=dh(bp[i],bp[i+1],Y(v1)-fs*1.2,bp[i+1]-bp[i]);
  if(bp.length>2){const mid=(bp[0]+bp[1])/2+TT_,hs=R.filter(r=>r.p.r==='k'&&Math.round(r.h)===TT_&&r.u<=mid&&r.u+r.w>=mid),yp=[...new Set([v0,v1,...hs.flatMap(r=>[r.v,r.v+r.h])].map(Math.round))].sort((a,b)=>a-b);
   for(let i=0;i<yp.length-1;i++)if(yp[i+1]-yp[i]>TT_+2)s+=dv(Y(yp[i+1]),Y(yp[i]),u1+fs*1.6,yp[i+1]-yp[i])}}
 return s+'</svg>'}
// Bólshekli (exploded) izometriya
function explodedSVG(g,k){k=k==null?.55:k;const ps=g.p.filter(p=>p.r!=="v");if(!ps.length)return "";const b=bbox(ps),cx=(b[0]+b[1])/2,cy=(b[2]+b[3])/2,cz=(b[4]+b[5])/2;
 const c30=Math.cos(Math.PI/6),s30=.5,pj=(x,y,z)=>[(x-z)*c30,-(y)+(x+z)*s30*.5];
 const FILL={k:'#ffffff',d:'#f4f4f4',f:'#efe7da',b:'#eaeaea',m:'#dcecf1',g:'#e3f2f4',top:'#d8d4ce',u:'#e6dccd',kr:'#ece9e4'};
 const items=ps.map(p=>{const ox=(p.x+p.sx/2-cx)*k,oy=(p.y+p.sy/2-cy)*k,oz=(p.z+p.sz/2-cz)*k;return {p,x:p.x+ox,y:p.y+oy,z:p.z+oz,d:(p.x+ox)+(p.z+oz)-(p.y+oy)*.2}}).sort((a,b)=>a.d-b.d);
 let pts=[];const polys=items.map(({p,x,y,z})=>{const X=x+p.sx,Y=y+p.sy,Z=z+p.sz;
  const top=[[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]].map(q=>pj(...q)),front=[[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]].map(q=>pj(...q)),side=[[X,y,z],[X,y,Z],[X,Y,Z],[X,Y,z]].map(q=>pj(...q));
  pts.push(...top,...front,...side);const f=FILL[p.r]||'#fff';return [[side,'#d9d4cc'],[front,f],[top,'#f6f3ee']].map(([pl,c])=>`<polygon points="${pl.map(q=>q.join(',')).join(' ')}" fill="${c}" stroke="#1d1d1d" stroke-width="SW" stroke-linejoin="round"/>`).join('')});
 const xs=pts.map(q=>q[0]),ys=pts.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),S=Math.max(x1-x0,y1-y0),m=S*.04;
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0-m} ${y0-m} ${x1-x0+2*m} ${y1-y0+2*m}" role="img">${polys.join('').replace(/SW/g,(S/600).toFixed(2))}</svg>`}

// Haqıyqıy reńli aldınǵı kórinis (súwret ústine qoyıw ushın): fon móldir, materiallar reńi, tutqalar, LED
function realSVG(g,px){const o=g.o,ps=g.p.slice().sort((a,b)=>(a.z+(a.front?1e5:0))-(b.z+(b.front?1e5:0)));
 const b=bbox(ps),W=b[1]-b[0],Hh=b[3]-b[2],Y=y=>b[3]-y,sw=Math.max(W,Hh)/900;let defs='',body='';const pats={};
 const fill=(hex,wood)=>{if(!wood)return hex;const id='w'+hex.slice(1);if(!pats[id]){pats[id]=1;let l='';for(let i=0;i<14;i++){const x=(i*37)%100,a=(.06+((i*7)%10)/80).toFixed(2);l+=`<path d="M${x} 0 C ${x+4} 60, ${x-4} 140, ${x+2} 200" stroke="#3a220f" stroke-opacity="${a}" stroke-width="${1+(i%3)}" fill="none"/>`}defs+=`<pattern id="${id}" patternUnits="userSpaceOnUse" width="100" height="200"><rect width="100" height="200" fill="${hex}"/>${l}</pattern>`}return `url(#${id})`};
 defs+=`<linearGradient id="shd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient><linearGradient id="mir" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef6f8"/><stop offset=".5" stop-color="#b9cfd6"/><stop offset="1" stop-color="#e3eef1"/></linearGradient><filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${sw*6}"/></filter>`;
 const K=col(o.kd),F=col(o.fd),Tp=col(o.td);
 for(const p of ps){const x=p.x,y=Y(p.y+p.sy),w=p.sx,h=p.sy;let f;
  if(p.r==='k'||p.r==='d')f=fill(K.hex,K.wood);else if(p.r==='f')f=o.ft==='shiyshe'?'#cfe6ea':fill(F.hex,F.wood);else if(p.r==='top'||p.r==='kr')f=fill(Tp.hex,Tp.wood);
  else if(p.r==='b')f='#d9d6d0';else if(p.r==='m')f='url(#mir)';else if(p.r==='g')f='#d7ecef';else if(p.r==='u')f='#cbbfae';else f=p.col||'#999';
  if(p.led){body+=`<rect x="${x}" y="${y-sw*8}" width="${w}" height="${h+sw*16}" fill="#fff3c4" filter="url(#glow)" opacity=".95"/>`;continue}
  const op=p.r==='g'||(p.r==='f'&&o.ft==='shiyshe')?' fill-opacity=".55"':'';
  body+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${op} stroke="#000" stroke-opacity=".28" stroke-width="${sw}"/>`;
  if(p.front||p.r==='top')body+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#shd)"/>`;
  if(p.front&&p.hd&&!p.fn&&o.hand!=='push'){const hx=p.hd.x,hy=Y(p.hd.y),v=p.hd.o==='v';
   if(o.hand==='knopka')body+=`<circle cx="${hx}" cy="${hy}" r="15" fill="#b9b9b9" stroke="#555" stroke-width="${sw}"/>`;
   else if(o.hand==='gola'||o.hand==='jpull')body+=v?`<rect x="${hx-7}" y="${hy-Math.min(h*.3,400)}" width="14" height="${Math.min(h*.6,800)}" fill="#2b2b2b"/>`:`<rect x="${p.x+w*.03}" y="${hy-7}" width="${w*.94}" height="14" fill="#2b2b2b"/>`;
   else{const L=o.hand==='teri'?110:128,T_=o.hand==='teri'?22:12,c=o.hand==='teri'?'#5a3b28':'#c2c2c2';body+=v?`<rect x="${hx-T_/2}" y="${hy-L/2}" width="${T_}" height="${L}" rx="4" fill="${c}" stroke="#555" stroke-width="${sw}"/>`:`<rect x="${hx-L/2}" y="${hy-T_/2}" width="${L}" height="${T_}" rx="4" fill="${c}" stroke="#555" stroke-width="${sw}"/>`}}}
 const pw=px||900,ph=Math.round(pw*Hh/W);
 return {svg:`<svg xmlns="http://www.w3.org/2000/svg" width="${pw}" height="${ph}" viewBox="${b[0]} 0 ${W} ${Hh}"><defs>${defs}</defs>${body}</svg>`,W,H:Hh,pw,ph}}
function sheetSVG(sh,c){const k=SH.trim;let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -20 ${SH.L+40} ${SH.W+40}" font-family="Arial,sans-serif" role="img"><rect x="0" y="0" width="${SH.L}" height="${SH.W}" fill="#ece8e1" stroke="#1d1d1d" stroke-width="6"/>`;
 for(const p of sh.parts){const fs=Math.min(70,p.b/3.2,p.a/7);s+=`<rect x="${p.x+k}" y="${p.y+k}" width="${p.a}" height="${p.b}" fill="${c}" fill-opacity=".55" stroke="#1d1d1d" stroke-width="4"/>`;
  if(fs>=22)s+=`<text x="${p.x+k+p.a/2}" y="${p.y+k+p.b/2+fs/3}" font-size="${fs}" text-anchor="middle" fill="#111">${p.it.pos}: ${p.it.L}×${p.it.W}</text>`}
 return s+'</svg>'}

root.ENG = {GEN,CATS,defaults,gen,cuts,spec,pack,drawSVG,explodedSVG,sheetSVG,realSVG,bbox,partName,tr,D,HW,PR0,CLM,BOARDS,FACADES,TOPS,HANDLES,CLASSES,
 setLang(l){LI={kaa:0,uz:1,ru:2}[l]??0},setColors(c){if(Array.isArray(c)&&c.length)COLORS=c},setPrices(p){PRICES={pr:Object.assign({},PR0,(p&&p.pr)||{}),hw:Object.assign({},(p&&p.hw)||{})}},
 get colors(){return COLORS},get prices(){return PRICES},col,cname,hwName};
})(typeof window!=='undefined'?window:globalThis);
