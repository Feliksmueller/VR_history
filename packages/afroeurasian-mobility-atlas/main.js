//#from e1_head
// A story package (tools/packages/SPEC.md): what it shows, who made it and where its numbers come from are in the
// README.md beside this file.
// Runs inside index.html, which owns the page, the renderer and the headset session.
// Built by src/build.mjs from the app's kit (tools/engine/kit.js), the shared engine parts (tools/engine/), the default
// engine files (tools/engine/defaults/) and the sets and engine files in src/: edit those, not this file.
HOST.register('afroeurasian-mobility-atlas', function (HOST) {
'use strict';
//#use D2R $ fmt esc css K d_smooth_clamp
// the package's key (its folder's name, from story.json) and its files' addresses: everything it loads goes through
// HOST.pkgUrl, which gives each file's address with its fingerprint (a changed file is fetched anew)
const KEY = 'afroeurasian-mobility-atlas';
const pkgUrl = file => (HOST.pkgUrl ? HOST.pkgUrl(KEY, file) : `packages/${KEY}/${file}`);
// what the index says about this package (its title, its files), or null
const pkgMeta = () => (HOST.packages && HOST.packages.get(KEY)) || (HOST.meta && HOST.meta(KEY)) || null;
// ================================================================== SETS ==
// Each set is one 3D scene of the story, centred on the origin. The story fades sets in and out and drives them
// through their params (see SETS.x.params); the set contract is packages/lbi/src/SPEC.md, "What a set exports".
const SETS = {};
// Made by src/source/prep_atlas.mjs from combined_route_network_v3.json (kept out of git): never edited by hand (run the
// script again). The style table (the reference map's colours and widths by route type, a line style by mode), the
// networks and their files in data/, the string tables the edge files index (route names, periods), the overlays'
// layers and colours, the files' sizes, the places the globe names, and every number the story quotes (facts).
const AFROEURASIAN_MOBILITY_ATLAS_DATA = {"nets":[{"key":"connector","name":"connector","label":"Connectors","file":"data/edges_connector.bin","edges":750,"vertices":1500,"bbox":[-9.6482,12.7799,123.3853,58.6678]},{"key":"rome","name":"Rome","label":"Roman roads and sea routes (Itiner-e, ORBIS)","file":"data/edges_rome.bin","edges":16839,"vertices":58172,"bbox":[-9.5361,22.6889,41.6671,55.9771]},{"key":"caliphate","name":"Caliphate","label":"Caliphate routes (al-Thurayya)","file":"data/edges_caliphate.bin","edges":2048,"vertices":4096,"bbox":[-9.6482,12.7935,80.0393,54.8672]},{"key":"ming","name":"Ming","label":"Ming China (Ming Routes 2016)","file":"data/edges_ming.bin","edges":1042,"vertices":2085,"bbox":[98.2196,20.3296,124.2752,42.6695]},{"key":"kml","name":"KML routes","label":"Base Maps KML routes","file":"data/edges_kml.bin","edges":450,"vertices":3084,"bbox":[-12.1289,-6.0809,129.2729,61.1517]},{"key":"connecting","name":"Connecting routes","label":"Connecting routes","file":"data/edges_connecting.bin","edges":310,"vertices":620,"bbox":[-10.4101,1.1699,118.6001,60.0001]}],"styles":[{"key":"main road","label":"Main road","group":"Roman roads (Itiner-e)","col":"#9b1c1c","w":2.2,"dash":0,"a":1,"off":false,"mode":"road","n":4914,"km":95854},{"key":"secondary road","label":"Secondary road","group":"Roman roads (Itiner-e)","col":"#c2603f","w":1.3,"dash":0,"a":1,"off":false,"mode":"road","n":7880,"km":158809},{"key":"hypothetical road","label":"Hypothetical road","group":"Roman roads (Itiner-e)","col":"#c2603f","w":1.2,"dash":1,"a":1,"off":false,"mode":"road","n":528,"km":21145},{"key":"route","label":"Thurayya route","group":"Caliphate (al-Thurayya)","col":"#147a46","w":1.8,"dash":0,"a":1,"off":false,"mode":"road","n":2048,"km":108481},{"key":"coastal","label":"Coastal sea route","group":"Sea & rivers (ORBIS)","col":"#1d5fa8","w":1.4,"dash":4,"a":0.75,"off":false,"mode":"sea","n":411,"km":67703},{"key":"overseas","label":"Open-sea route","group":"Sea & rivers (ORBIS)","col":"#1d5fa8","w":1.4,"dash":2,"a":0.75,"off":false,"mode":"sea","n":69,"km":37764},{"key":"ferry","label":"Ferry","group":"Sea & rivers (ORBIS)","col":"#1d5fa8","w":2.2,"dash":0,"a":0.75,"off":false,"mode":"sea","n":5,"km":202},{"key":"upstream","label":"River (upstream)","group":"Sea & rivers (ORBIS)","col":"#2a9d8f","w":1.8,"dash":3,"a":1,"off":false,"mode":"river","n":54,"km":5700},{"key":"downstream","label":"River (downstream)","group":"Sea & rivers (ORBIS)","col":"#2a9d8f","w":1.8,"dash":3,"a":1,"off":false,"mode":"river","n":49,"km":6181},{"key":"major route","label":"Major route","group":"Ming China (Ming Routes 2016)","col":"#d97706","w":2,"dash":0,"a":1,"off":false,"mode":"road","n":350,"km":9734},{"key":"minor route","label":"Minor route","group":"Ming China (Ming Routes 2016)","col":"#e8a95b","w":1.1,"dash":0,"a":1,"off":false,"mode":"road","n":692,"km":22226},{"key":"unclassified route","label":"Unclassified route","group":"Ming China (Ming Routes 2016)","col":"#e8a95b","w":1.1,"dash":1,"a":1,"off":false,"mode":"","n":0,"km":0},{"key":"caravan road","label":"Caravan road","group":"Connecting routes","col":"#7b1fa2","w":2.8,"dash":0,"a":1,"off":false,"mode":"caravan road","n":106,"km":17867},{"key":"mountain pass route","label":"Mountain-pass route","group":"Connecting routes","col":"#7b1fa2","w":2.8,"dash":4,"a":1,"off":false,"mode":"mountain pass route","n":64,"km":4317},{"key":"steppe route","label":"Steppe route","group":"Connecting routes","col":"#7b1fa2","w":2.8,"dash":2,"a":1,"off":false,"mode":"steppe route","n":30,"km":5879},{"key":"river","label":"River route","group":"Connecting routes","col":"#9c4dcc","w":2.8,"dash":3,"a":1,"off":false,"mode":"river","n":29,"km":3465},{"key":"sea route","label":"Sea route (Indian Ocean)","group":"Connecting routes","col":"#9c4dcc","w":2.6,"dash":4,"a":0.75,"off":false,"mode":"sea route","n":81,"km":16792},{"key":"KML land route","label":"Land route","group":"Base Maps KML routes","col":"#db2777","w":2.4,"dash":0,"a":1,"off":false,"mode":"land route","n":365,"km":134815},{"key":"KML sea route","label":"Sea route","group":"Base Maps KML routes","col":"#0e7490","w":2.2,"dash":4,"a":0.75,"off":false,"mode":"sea route","n":70,"km":29068},{"key":"KML river route","label":"River route","group":"Base Maps KML routes","col":"#0e7490","w":2.6,"dash":3,"a":1,"off":false,"mode":"river (inferred from name)","n":15,"km":6398},{"key":"junction link","label":"Rome–Caliphate junction link","group":"Connectors","col":"#7d3c98","w":1.6,"dash":0,"a":1,"off":false,"mode":"connector","n":310,"km":1255},{"key":"kml junction link","label":"Junction link (KML routes)","group":"Connectors","col":"#db2777","w":1.2,"dash":2,"a":1,"off":false,"mode":"connector","n":295,"km":6812},{"key":"v2 junction link","label":"Junction link (connecting routes)","group":"Connectors","col":"#7b1fa2","w":1.4,"dash":2,"a":1,"off":false,"mode":"connector","n":29,"km":311},{"key":"port connector","label":"Port connector","group":"Connectors","col":"#8a8f98","w":0.8,"dash":0,"a":1,"off":true,"mode":"connector","n":891,"km":7824},{"key":"gap link","label":"Road gap link","group":"Connectors","col":"#8a8f98","w":0.8,"dash":0,"a":1,"off":true,"mode":"connector","n":2038,"km":2055},{"key":"river link","label":"River link","group":"Connectors","col":"#8a8f98","w":0.8,"dash":0,"a":1,"off":true,"mode":"connector","n":116,"km":210}],"cert":["","Certain","Conjectured","Hypothetical","attested corridor","approximate alignment"],"kinds":["junction","other","pass / portage","place","port","region/other","river port","route point","settlement","station","waypoint"],"bbox":[-12.1289,-20.0293,141.4871,61.4601],"nodeLayers":[{"key":"kml","label":"Named places on KML routes","col":"#db2777","r":3.5,"off":false,"n":82},{"key":"connecting","label":"Places and passes on connecting routes","col":"#7b1fa2","r":3.5,"off":false,"n":207},{"key":"thurayya","label":"Thurayya settlements","col":"#147a46","r":3,"off":false,"n":1488},{"key":"ming","label":"Ming route stations","col":"#d97706","r":2,"off":true,"n":1021},{"key":"ports","label":"Roman sea and river ports","col":"#1d5fa8","r":2.5,"off":true,"n":510},{"key":"gazetteer","label":"Gazetteer places (nearest node)","col":"#b8860b","r":4,"off":false,"n":194},{"key":"other","label":"Other route points","col":"#8a8f98","r":2,"off":true,"n":302}],"placeLayers":[{"key":"India, Tibet & South-East Asia routes","col":"#db2777","n":67},{"key":"Nile, Ethiopia & Sudan routes","col":"#db2777","n":50},{"key":"Mali trans-Saharan trade","col":"#db2777","n":33},{"key":"Itinerary: Odorico of Pordenone","col":"#db2777","n":32},{"key":"Itinerary: Theodora & Henry Jasomirgott","col":"#db2777","n":19},{"key":"Itinerary: Rudolf IV the Founder","col":"#db2777","n":15},{"key":"Cities","col":"#111827","n":22},{"key":"Marco Polo","col":"#b91c1c","n":96},{"key":"Pegolotti routes","col":"#047857","n":103},{"key":"Manuels de commerce XIV–XV","col":"#6b7280","n":639},{"key":"Early & Middle Byzantine mints","col":"#a16207","n":26},{"key":"Late Byzantine mints","col":"#ca8a04","n":124}],"itins":[{"key":"Itinerary: Odorico of Pordenone","label":"Odorico of Pordenone","col":"#dc2626","segs":17,"km":28046},{"key":"Itinerary: Theodora & Henry Jasomirgott","label":"Theodora & Henry Jasomirgott","col":"#ea580c","segs":13,"km":7585},{"key":"Itinerary: Rudolf IV the Founder","label":"Rudolf IV the Founder","col":"#9333ea","segs":17,"km":7848}],"areaLayers":[{"key":"Mongol Empire","col":"#7c2d12","n":33},{"key":"Han dynasty","col":"#991b1b","n":1},{"key":"Achaemenid Empire","col":"#1e3a8a","n":22}],"str":{"names":["Kursk 1","Beloseroo","Choresm","Aral","Bolgar","Bartym","Anakopia","Prag","Bagdad","Syrdaria","Issyk","Amol","Delhi","Hormus","Kaspisch","Wolga süd","Wolga nord","Täbriz","Bagdad 2","Basra","Multan","Mumbai 1","Hormus 1","Kollam 1","Kollam 2","Persian Gulf","Delhi 2","Kaukasus 2","Azow","Dnjepr","Krim","Konstantinopel","Trapezunt","Ani","Hotan","China 1","China 2","Pfad ohne Namen","Asia Minor 2","Antioch sAmara","Sicily 1","Adria","Levant","West 1","Alps 1","Cordoba","Cordoba 2","Black Sea South","Iran Nord","Lazika","Armeniakon","Balkh 2","Ladoga 2","Belooseroo","Belarus","Nowgorod 1","Don 2","Gnez 1","Perm 2","Helgö","Kreta 1","Nordafrika","Marseille","Sicily 4","Trans","Turfan","Luoyang","Chinese East","Tibet","Berenike","Clysma","Belgrad","Mongol","North","Unbenannter Pfad","Westgeorgien","Taklamakan","Takla 2","Takla 3","Takla 4","Takla 6","Takla 7","Takla 8","Turpan","Urumqui 2","Sharkent 2","Almaty","Sharkent","Otrar","Wolga","Ladoga","W Kaukasus","Kaukasus 3","Kiew","W Kaukasus 2","Ostrava","Lemberg","Luhansk","Ost","Lahore","Gwalior","Varanasi","Kathmandu","Dakka","Puri","Bilhari","Tamralipti","Burhanpur","Aihole","Mangalore","Solapur","Küste","Warangal","Balangir","Ostküste","Kakinada","Ongole","Quillon","Quer","Chennai","Lhasa","Guwahati","Sylhet","Chitta","Hima","Qamdo","Qamdo w","Bhamo","Hima 3","Panzi","Thaton","Angkor","Kundrung","Thi Nai","Hanoi","Hotan S","Leh","Gilgit","Korridor","Nordsüd","Kaxgar w","Shangdu","Kakakorum","Kakakor 2","WW","Karak W","WWS","Ukek","Balc","Korea 1","Korea S","Smol","Nile","Shendi","Atbara","Red 2","Red","Aksum","Gonder","Lalibela","Khartum","Äthi 1","Somali","Zeila","Dagash","Harar","Fashir","W 1","W 2","Cha 1","Kano","Zinder","Igbo 2","Igbo 1","Bamako","Quer 2","Quer 3","Djado","Passau","Brno","Hung 1","Hung2","1","2","3","4","5","6","7","8","9","10","11","13","12","15","14","16","17","18","19","20","21","22","23","24","25","26","28","27","29","30","16 ?","17 ?","2. Kreuzzug (1)","2. Kreuzzug (6)","Rückreise 2. Kreuzzug (1)","Rückreise 2. Kreuzzug (2)","Reise nach Sofia 1166 (1)","Reise nach Sofia 1166 (2)","Route 1","Route 3","Route 2","Route 5","Route 4","Route 15","Hexi corridor: Jiayuguan – Dunhuang","Guazhou – Xingxingxia – Hami (Yiwu road)","Northern Tarim route: Hami – Turfan – Kucha – Kashgar","Central Lop Nor route: Yumen Pass – Loulan – Korla","Southern Tarim route: Dunhuang – Miran – Niya – Khotan – Kashgar","Kucha/Aksu – Khotan via the Khotan river","North Tianshan road: Hami – Beshbalik – Almaliq – Zhetysu","Turfan – Beshbalik across the eastern Tianshan","Turfan – Dabancheng – Urumqi","Kashgar – Irkeshtam – Alai – Osh (Ferghana route)","Kashgar – Terek Davan – Uzgen","Kashgar – Torugart – Tash Rabat – At-Bashi","Aksu – Bedel pass – Issyk-Kul – Balasagun (Chuy route)","Issyk-Kul north shore – Santash pass – Ili","Pamir/Wakhan route: Kashgar – Tashkurgan – Wakhan – Badakhshan","Karakoram/Hunza route: Tashkurgan – Khunjerab – Gilgit – Indus – Taxila","Karakoram pass route: Karghalik – Leh – Srinagar","Alai – Karategin route: Sary-Tash – Garm – Vashgird","Pegolotti's road I: Tana – Don-Volga portage – Sarai","Lower Volga: Sarai al-Jadid – Sarai Batu – Hajji Tarkhan","Pegolotti's road II: Sarai – Saraichik – Ustyurt – Urgench","Volga route: Sarai al-Jadid – Ukek – Bulghar","Caspian coast road: Hajji Tarkhan – Terek – Darband","Mongol yam: Beshbalik – Khovd – Uliastai – Karakorum","Karakorum – Shangdu (Xanadu) across the Gobi","Ganzhou – Edsen Gol – Khara-Khoto – Karakorum","Gulf route: Siraf – Hurmuz – Daybul","Oman coast: Hurmuz – Suhar – Masqat","Sind & Gujarat coast: Daybul – Kanbaya – Saymur","Konkan & Malabar coast: Saymur – Calicut – Quilon","Monsoon crossing: Aden – Calicut","Aden – Ras al-Hadd – Masqat","Quilon – Sri Lanka – Bay of Bengal – Lamuri","Strait of Malacca – Champa – Guangzhou – Quanzhou","South China coast: Guangzhou – Quanzhou","Taghaza trail: Sijilmasa – Taghaza – Walata – Timbuktu – Gao","Walata – Awdaghust","Niger route: Timbuktu – Djenne","Wargla – In Salah – Tadmakka – Gao","Ghadames road: Tripoli – Ghadames – Ghat – Agadez – Kano","Bilma trail: Zawila – Kawar – Bilma – Kanem","Dnieper route: Berezan – rapids – Kyiv","Dnieper – Lovat – Volkhov: Kyiv – Smolensk – Novgorod – Ladoga","Kyiv – Kraków – Prague – Regensburg"],"periods":["2nd c. BCE – 17th c.","1st c. – 19th c.","2nd c. BCE – 19th c.","2nd c. BCE – 4th c.","7th c. – 19th c.","7th c. – 14th c.","7th c. – 18th c.","13th – 15th c.","13th – 16th c.","9th – 15th c.","10th – 17th c.","13th – 14th c.","11th – 14th c.","8th – 16th c.","1st – 16th c.","1st – 17th c.","8th – 17th c.","9th – 16th c.","9th – 13th c.","11th – 17th c.","1st – 19th c.","10th – 13th c."]},"corridors":[{"id":"N01","name":"Hexi corridor: Jiayuguan – Dunhuang","region":"East Asia","mode":"caravan road","period":"2nd c. BCE – 17th c.","conf":"attested corridor","km":317},{"id":"N02","name":"Guazhou – Xingxingxia – Hami (Yiwu road)","region":"East Asia","mode":"caravan road","period":"1st c. – 19th c.","conf":"attested corridor","km":370},{"id":"N03","name":"Northern Tarim route: Hami – Turfan – Kucha – Kashgar","region":"Central Asia","mode":"caravan road","period":"2nd c. BCE – 19th c.","conf":"attested corridor","km":1626},{"id":"N04","name":"Central Lop Nor route: Yumen Pass – Loulan – Korla","region":"Central Asia","mode":"caravan road","period":"2nd c. BCE – 4th c.","conf":"approximate alignment","km":751},{"id":"N05","name":"Southern Tarim route: Dunhuang – Miran – Niya – Khotan – Kashgar","region":"Central Asia","mode":"caravan road","period":"2nd c. BCE – 19th c.","conf":"attested corridor","km":1825},{"id":"N06","name":"Kucha/Aksu – Khotan via the Khotan river","region":"Central Asia","mode":"caravan road","period":"1st c. – 19th c.","conf":"approximate alignment","km":485},{"id":"N07","name":"North Tianshan road: Hami – Beshbalik – Almaliq – Zhetysu","region":"Central Asia","mode":"caravan road","period":"7th c. – 19th c.","conf":"attested corridor","km":1533},{"id":"N08","name":"Turfan – Beshbalik across the eastern Tianshan","region":"Central Asia","mode":"caravan road","period":"7th c. – 14th c.","conf":"approximate alignment","km":142},{"id":"N09","name":"Turfan – Dabancheng – Urumqi","region":"Central Asia","mode":"caravan road","period":"7th c. – 19th c.","conf":"approximate alignment","km":158},{"id":"N10","name":"Kashgar – Irkeshtam – Alai – Osh (Ferghana route)","region":"Central Asia","mode":"mountain pass route","period":"2nd c. BCE – 19th c.","conf":"attested corridor","km":374},{"id":"N11","name":"Kashgar – Terek Davan – Uzgen","region":"Central Asia","mode":"mountain pass route","period":"2nd c. BCE – 19th c.","conf":"approximate alignment","km":208},{"id":"N12","name":"Kashgar – Torugart – Tash Rabat – At-Bashi","region":"Central Asia","mode":"mountain pass route","period":"1st c. – 19th c.","conf":"attested corridor","km":220},{"id":"N13","name":"Aksu – Bedel pass – Issyk-Kul – Balasagun (Chuy route)","region":"Central Asia","mode":"mountain pass route","period":"7th c. – 14th c.","conf":"approximate alignment","km":474},{"id":"N14","name":"Issyk-Kul north shore – Santash pass – Ili","region":"Central Asia","mode":"mountain pass route","period":"7th c. – 18th c.","conf":"approximate alignment","km":380},{"id":"N15","name":"Pamir/Wakhan route: Kashgar – Tashkurgan – Wakhan – Badakhshan","region":"Central Asia","mode":"mountain pass route","period":"1st c. – 19th c.","conf":"attested corridor","km":773},{"id":"N16","name":"Karakoram/Hunza route: Tashkurgan – Khunjerab – Gilgit – Indus – Taxila","region":"Central Asia / South Asia","mode":"mountain pass route","period":"1st c. – 19th c.","conf":"approximate alignment","km":591},{"id":"N17","name":"Karakoram pass route: Karghalik – Leh – Srinagar","region":"Central Asia / South Asia","mode":"mountain pass route","period":"7th c. – 19th c.","conf":"approximate alignment","km":933},{"id":"N18","name":"Alai – Karategin route: Sary-Tash – Garm – Vashgird","region":"Central Asia","mode":"mountain pass route","period":"1st c. – 19th c.","conf":"approximate alignment","km":365},{"id":"N19","name":"Pegolotti's road I: Tana – Don-Volga portage – Sarai","region":"Eastern Europe","mode":"steppe route","period":"13th – 15th c.","conf":"approximate alignment","km":483},{"id":"N20","name":"Lower Volga: Sarai al-Jadid – Sarai Batu – Hajji Tarkhan","region":"Eastern Europe","mode":"river","period":"13th – 15th c.","conf":"approximate alignment","km":325},{"id":"N21","name":"Pegolotti's road II: Sarai – Saraichik – Ustyurt – Urgench","region":"Central Asia","mode":"steppe route","period":"13th – 16th c.","conf":"approximate alignment","km":1166},{"id":"N22","name":"Volga route: Sarai al-Jadid – Ukek – Bulghar","region":"Eastern Europe","mode":"river","period":"9th – 15th c.","conf":"approximate alignment","km":834},{"id":"N23","name":"Caspian coast road: Hajji Tarkhan – Terek – Darband","region":"Eastern Europe / Caucasus","mode":"steppe route","period":"10th – 17th c.","conf":"approximate alignment","km":560},{"id":"N24","name":"Mongol yam: Beshbalik – Khovd – Uliastai – Karakorum","region":"Inner Asia","mode":"steppe route","period":"13th – 14th c.","conf":"approximate alignment","km":1364},{"id":"N25","name":"Karakorum – Shangdu (Xanadu) across the Gobi","region":"Inner Asia","mode":"steppe route","period":"13th – 14th c.","conf":"approximate alignment","km":1315},{"id":"N26","name":"Ganzhou – Edsen Gol – Khara-Khoto – Karakorum","region":"Inner Asia","mode":"steppe route","period":"11th – 14th c.","conf":"approximate alignment","km":991},{"id":"S01","name":"Gulf route: Siraf – Hurmuz – Daybul","region":"Indian Ocean","mode":"sea route","period":"8th – 16th c.","conf":"approximate alignment","km":1836},{"id":"S02","name":"Oman coast: Hurmuz – Suhar – Masqat","region":"Indian Ocean","mode":"sea route","period":"8th – 16th c.","conf":"approximate alignment","km":431},{"id":"S03","name":"Sind & Gujarat coast: Daybul – Kanbaya – Saymur","region":"Indian Ocean","mode":"sea route","period":"8th – 16th c.","conf":"approximate alignment","km":869},{"id":"S04","name":"Konkan & Malabar coast: Saymur – Calicut – Quilon","region":"Indian Ocean","mode":"sea route","period":"8th – 16th c.","conf":"approximate alignment","km":1483},{"id":"S05","name":"Monsoon crossing: Aden – Calicut","region":"Indian Ocean","mode":"sea route","period":"1st – 16th c.","conf":"approximate alignment","km":3326},{"id":"S06","name":"Aden – Ras al-Hadd – Masqat","region":"Indian Ocean","mode":"sea route","period":"8th – 16th c.","conf":"approximate alignment","km":1987},{"id":"S07","name":"Quilon – Sri Lanka – Bay of Bengal – Lamuri","region":"Indian Ocean","mode":"sea route","period":"1st – 16th c.","conf":"approximate alignment","km":2283},{"id":"S08","name":"Strait of Malacca – Champa – Guangzhou – Quanzhou","region":"Indian Ocean / South China Sea","mode":"sea route","period":"1st – 17th c.","conf":"approximate alignment","km":3940},{"id":"S09","name":"South China coast: Guangzhou – Quanzhou","region":"East Asia","mode":"sea route","period":"8th – 17th c.","conf":"approximate alignment","km":639},{"id":"T01","name":"Taghaza trail: Sijilmasa – Taghaza – Walata – Timbuktu – Gao","region":"Africa","mode":"caravan road","period":"9th – 16th c.","conf":"approximate alignment","km":2432},{"id":"T02","name":"Walata – Awdaghust","region":"Africa","mode":"caravan road","period":"9th – 13th c.","conf":"approximate alignment","km":359},{"id":"T03","name":"Niger route: Timbuktu – Djenne","region":"Africa","mode":"river","period":"11th – 17th c.","conf":"approximate alignment","km":367},{"id":"T04","name":"Wargla – In Salah – Tadmakka – Gao","region":"Africa","mode":"caravan road","period":"9th – 16th c.","conf":"approximate alignment","km":2248},{"id":"T05","name":"Ghadames road: Tripoli – Ghadames – Ghat – Agadez – Kano","region":"Africa","mode":"caravan road","period":"1st – 19th c.","conf":"approximate alignment","km":2554},{"id":"T06","name":"Bilma trail: Zawila – Kawar – Bilma – Kanem","region":"Africa","mode":"caravan road","period":"1st – 19th c.","conf":"approximate alignment","km":1590},{"id":"E01","name":"Dnieper route: Berezan – rapids – Kyiv","region":"Eastern Europe","mode":"river","period":"9th – 13th c.","conf":"approximate alignment","km":770},{"id":"E02","name":"Dnieper – Lovat – Volkhov: Kyiv – Smolensk – Novgorod – Ladoga","region":"Eastern Europe","mode":"river","period":"9th – 13th c.","conf":"approximate alignment","km":1169},{"id":"E03","name":"Kyiv – Kraków – Prague – Regensburg","region":"Central Europe","mode":"caravan road","period":"10th – 13th c.","conf":"approximate alignment","km":1477}],"files":{"nodes.bin":113460,"edges_connector.bin":24040,"edges_rome.bin":636876,"edges_caliphate.bin":65568,"edges_ming.bin":33388,"edges_kml.bin":23176,"edges_connecting.bin":9960,"nodes_shown.json":70024,"places.json":44922,"itineraries.json":6979,"areas.json":42206},"facts":{"nodes":14177,"edges":21439,"places":1226,"itineraries":3,"itinSegments":47,"areas":56,"areasDropped":6,"nodesShown":3756,"mainNodes":14086,"km":770867,"maxKm":4251,"netKm":{"connector":8588,"rome":403236,"caliphate":108481,"ming":31960,"kml":170281,"connecting":48320},"netCount":{"connector":750,"rome":16839,"caliphate":2048,"ming":1042,"kml":450,"connecting":310},"datedEdges":414,"datedTo":160,"years":[-514,725],"types":25,"certCount":{"connector:":750,"rome:Conjectured":11953,"rome:Hypothetical":518,"rome:":3517,"rome:Certain":851,"caliphate:":2048,"ming:":1042,"kml:":450,"connecting:attested corridor":77,"connecting:approximate alignment":233},"ovlAtLeast":[2048,562,562,561,560,558,553,551,551,548,544,544,540,536,536,533,530,526,526,524,521,516,514,513,511,509,506,506,505,500,494,492,489,488,483,483,481,478,475,472,470,465,462,455,453,449,446,442,441,437,436,425,424,422,420,420,419,415,410,406,403,400,399,394,392,389,386,384,370,361,357,352,345,339,338,334,331,326,323,317,313,310,306,302,295,295,289,276,275,269,266,261,257,251,247,246,241,240,237,236,235]},"places":{"rome":[41.9,12.5],"constantinople":[41,29],"baghdad":[33.3,44.4],"xian":[34.3,108.9],"samarkand":[39.65,66.96],"cairo":[30.05,31.25],"khanbaliq":[39.9,116.4],"lhasa":[29.65,91.1],"meroe":[16.94,33.73],"timbuktu":[16.77,-3],"vienna":[48.21,16.37]}};

// The atlas's routes on the globe: every network's edges (data/edges_<net>.bin, made by src/source/prep_atlas.mjs) as one
// instanced ribbon draw, the way the Roman Roads story draws its roads (packages/roman-roads/src/sets/roads.js: a quad an
// instance between two neighbouring points, widened in the eye's frame to a width in pixels, whatever the distance). A file
// of sets/ that is not a set: atlasRoutes(K, set) adds them to the Earth set's globe (sets/earth.js) and gives the params
// that drive them; atlasLoad() fetches the files in the load's steps (SETS.earth.prep).
//   - each route type (STYLES in sets/data.js, the reference map's table) has its colour, width and line style: solid,
//     dashed, dotted, dash-dot or long dashes, by its mode (roads and caravan roads solid, sea long dashes, rivers
//     dash-dot, steppe dotted, mountain passes long dashes; hypothetical roads dashed, open sea dotted). Dashes are
//     measured in pixels along the edge from its start (as the reference map's), so they stay readable at any distance
//   - certainty (Itiner-e's on the Roman roads, the connecting routes' confidence) by opacity and width (ATLAS.cert):
//     certain roads full and a little wider, conjectured and hypothetical fainter, approximate alignments fainter still
//   - an edge longer than ATLAS.stepKm between two of its points is cut into pieces along the great circle, so long
//     straight links (up to 4,251 km) follow the globe instead of cutting through it
//   - the time filter: each piece carries its edge's dates (date_from, date_to; an edge without one open on that side),
//     and with the filter on an edge dated outside the year on show fades out (undated edges stay)
//   - the reference's "hide Thurayya segments duplicating Itiner-e": each piece carries its edge's itinere_overlap, and an
//     al-Thurayya edge at or above the threshold fades out
//   - params: earth_t0 ... earth_t25 each route type shown (0 to 1; the connectors' gap, port and river links off at
//     first, as on the reference map), earth_w the width (a factor), earth_ra the routes' opacity, earth_yon the time
//     filter (0 off, 1 on), earth_yr its year, earth_ovlon the overlap switch (0 off, 1 on), earth_ovl its threshold (0 to 1), earth_dim
//     the routes dimmed under a path or a corridor lit (sets/paths.js; 1 not dimmed)
// Every edge's columns (id, ends, type, certainty, km, dates, names, periods, overlap, corridor) are kept in nets, for the
// tips, the time filter and the paths (sets/paths.js); the draw is built once and nothing is made a frame.

// ---- SETTINGS (tune here) ----------------------------------------------------------------------------------------------
const ATLAS = {
  base: 0.0015,          // the routes' height above the surface, in the globe's radii (~10 km), as Roman Roads'
  stepKm: 50,            // a straight piece longer than this is cut along the great circle
  width: 1.15,           // the reference map's widths (pixels on a 2D map) times this, on the globe
  // certainty: [opacity, width] for none, Certain, Conjectured, Hypothetical, attested corridor, approximate alignment
  cert: [[1, 1], [1, 1.3], [0.8, 1], [0.8, 1], [1, 1.1], [0.65, 1]],
  // the line styles' patterns: [period in pixels (times the line's width, at least min), on share, a dot after it (dash-dot)]
  dash: [null, [6, 0.62, 0], [3, 0.4, 0], [9, 0.5, 0.72], [9, 0.72, 0]],
  dashMin: 8,
  // the colours on the relief: the reference map's, lightened by this share towards white where they are darker than
  // dark (the deep reds and blues sink into the shaded relief otherwise)
  lighten: 0.18, dark: 0.32,
};

// the load: each network's file, the nodes' two (sets/nodes.js) and the overlays' three (sets/overlays.js), fetched once in the load's steps (a file that fails:
// its network, or the nodes, not drawn; the console says why)
const ATLAS_LOAD = { started: false, done: 0, bufs: {} };
const ATLAS_FILES = AFROEURASIAN_MOBILITY_ATLAS_DATA.nets.map(n => ({ key: n.key, file: n.file }))
  .concat([{ key: 'nodes', file: 'data/nodes.bin' }, { key: 'shown', file: 'data/nodes_shown.json' },
    { key: 'itins', file: 'data/itineraries.json' }, { key: 'areas', file: 'data/areas.json' }, { key: 'places', file: 'data/places.json' }]);
function atlasLoad() {
  const L = ATLAS_LOAD, nets = ATLAS_FILES;
  if (!L.started) {
    L.started = true;
    for (const n of nets) {
      fetch(pkgUrl(n.file)).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
        .then(b => { L.bufs[n.key] = b; }).catch(e => console.warn('afroeurasian-mobility-atlas: ' + n.file + ' not loaded', e))
        .then(() => { L.done++; });
    }
  }
  return L.done >= nets.length;
}
// a network's file read into its columns (the format: src/source/prep_atlas.mjs's head), or null
function atlasEdges(buf) {
  const dv = new DataView(buf);
  if (String.fromCharCode(dv.getUint8(0), dv.getUint8(1), dv.getUint8(2), dv.getUint8(3)) !== 'AEMA' || dv.getUint16(4, true) !== 2) return null;
  const E = dv.getUint32(8, true), V = dv.getUint32(12, true), bbox = [0, 1, 2, 3].map(i => dv.getFloat32(16 + 4 * i, true));
  let o = 32;
  const col = (T, n) => { const a = new T(buf, o, n); o += (a.byteLength + 3) & ~3; return a; };
  const id = col(Uint16Array, E), u = col(Uint16Array, E), v = col(Uint16Array, E), type = col(Uint8Array, E), cert = col(Uint8Array, E);
  const km = col(Float32Array, E), from = col(Int16Array, E), to = col(Int16Array, E), name = col(Uint16Array, E), per = col(Uint16Array, E);
  const ovl = col(Uint8Array, E), rid = col(Uint8Array, E), n = col(Uint16Array, E), xy = col(Uint16Array, 2 * V);
  // (each edge's first vertex)
  const off = new Uint32Array(E + 1);
  for (let e = 0; e < E; e++) off[e + 1] = off[e] + n[e];
  return { E, V, bbox, id, u, v, type, cert, km, from, to, name, per, ovl, rid, n, xy, off };
}
// the pieces edge e of network N is drawn as (its points on the unit sphere, a step longer than ATLAS.stepKm cut along the
// great circle), from its start: fn(a, b, kmA, kmB) for each (a and b the walk's own arrays, read at once); gives their count
const _wa = new Float32Array(3), _wb = new Float32Array(3), _wp = new Float32Array(3), _wq = new Float32Array(3);
function atlasPt(N, j, out) {
  const x = N.xy[2 * j] / 65535, y = N.xy[2 * j + 1] / 65535, p = globeXYZ(N.bbox[1] + y * (N.bbox[3] - N.bbox[1]), N.bbox[0] + x * (N.bbox[2] - N.bbox[0]), 0, 1);
  out[0] = p[0]; out[1] = p[1]; out[2] = p[2]; return out;
}
function atlasWalk(N, e, fn) {
  const R_KM = 6371, j = N.off[e];
  let along = 0, c = 0;
  for (let k = 0; k < N.n[e] - 1; k++) {
    atlasPt(N, j + k, _wa); atlasPt(N, j + k + 1, _wb);
    const w = Math.acos(Math.max(-1, Math.min(1, _wa[0] * _wb[0] + _wa[1] * _wb[1] + _wa[2] * _wb[2])));
    const m = Math.max(1, Math.ceil(w * R_KM / ATLAS.stepKm)), dk = w * R_KM / m;
    for (let q = 0; q < m; q++, c++) {
      if (fn) { atlasSlerp(_wa, _wb, q / m, w, _wp); atlasSlerp(_wa, _wb, (q + 1) / m, w, _wq); fn(_wp, _wq, along, along + dk); }
      along += dk;
    }
  }
  return c;
}
// a point a share t of the way from a to b along the great circle (w: their angle)
function atlasSlerp(a, b, t, w, out) {
  if (w < 1e-9) { out[0] = a[0]; out[1] = a[1]; out[2] = a[2]; return; }
  const s = Math.sin(w), f = Math.sin((1 - t) * w) / s, g = Math.sin(t * w) / s;
  out[0] = f * a[0] + g * b[0]; out[1] = f * a[1] + g * b[1]; out[2] = f * a[2] + g * b[2];
}

function atlasRoutes(K, set) {
  const { THREE, clamp } = K, D = AFROEURASIAN_MOBILITY_ATLAS_DATA, ST = D.styles, NS = ST.length;
  const nets = [];
  for (const n of D.nets) { const b = ATLAS_LOAD.bufs[n.key], e = b ? atlasEdges(b) : null; if (b && !e) console.warn('afroeurasian-mobility-atlas: ' + n.file + ' is not an edge file'); if (e) nets.push(Object.assign({ key: n.key }, e)); }
  // ---- the pieces: each edge's points on the unit sphere, a long step cut along the great circle (atlasWalk) ---------------
  let nP = 0;
  for (const N of nets) for (let e = 0; e < N.E; e++) nP += atlasWalk(N, e, null);   // (counted first: the arrays made once, at their size)
  const iA = new Float32Array(nP * 3), iB = new Float32Array(nP * 3), iS = new Float32Array(nP), iQ = new Float32Array(nP), iL = new Float32Array(nP * 2);
  const iD = new Float32Array(nP * 2), iO = new Float32Array(nP);
  let p = 0, eS = 0, eQ = 0, eF = 0, eT = 0, eO = 0;
  const put = (a, b, ka, kb) => {
    iA[3 * p] = a[0]; iA[3 * p + 1] = a[1]; iA[3 * p + 2] = a[2]; iB[3 * p] = b[0]; iB[3 * p + 1] = b[1]; iB[3 * p + 2] = b[2];
    iS[p] = eS; iQ[p] = eQ; iL[2 * p] = ka; iL[2 * p + 1] = kb; iD[2 * p] = eF; iD[2 * p + 1] = eT; iO[p] = eO; p++;
  };
  for (const N of nets) for (let e = 0; e < N.E; e++) {
    eS = N.type[e]; eQ = N.cert[e]; eF = N.from[e] === -32768 ? -1e5 : N.from[e]; eT = N.to[e] === -32768 ? 1e5 : N.to[e];
    eO = N.ovl[e] === 255 ? -1 : N.ovl[e] / 100;
    atlasWalk(N, e, put);
  }
  // ---- the ribbons -----------------------------------------------------------------------------------------------------------
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, -1, 0, 0, 1, 0, 1, -1, 0, 1, 1, 0]), 3));
  g.setIndex([0, 2, 1, 1, 2, 3]);
  g.setAttribute('iA', new THREE.InstancedBufferAttribute(iA, 3)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(iB, 3));
  g.setAttribute('iS', new THREE.InstancedBufferAttribute(iS, 1)); g.setAttribute('iQ', new THREE.InstancedBufferAttribute(iQ, 1));
  g.setAttribute('iL', new THREE.InstancedBufferAttribute(iL, 2));
  g.setAttribute('iD', new THREE.InstancedBufferAttribute(iD, 2)); g.setAttribute('iO', new THREE.InstancedBufferAttribute(iO, 1));
  g.instanceCount = nP;
  // the colours: the reference map's, the darkest lifted a little for the relief
  const col = ST.map(s => {
    const c = new THREE.Color(s.col), l = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
    if (l < ATLAS.dark) c.lerp(new THREE.Color(1, 1, 1), ATLAS.lighten);
    return new THREE.Vector3(c.r, c.g, c.b);
  });
  const sty = ST.map(s => new THREE.Vector4(s.w * ATLAS.width, s.a, s.dash, s.off ? 0 : 1));
  const U = {
    uA: set.uA, uHalfH: { value: 400 }, uBase: { value: ATLAS.base }, uW: { value: 1 }, uRA: { value: 1 }, uYear: { value: new THREE.Vector2(0, 0) }, uOvl: { value: new THREE.Vector2(0, 0.8) },
    uCol: { value: col }, uSty: { value: sty }, uCert: { value: ATLAS.cert.map(c => new THREE.Vector2(c[0], c[1])) },
  };
  const gv = v => (Number.isInteger(v) ? v.toFixed(1) : String(v));
  const dashGLSL = ATLAS.dash.map((d, i) => d ? `if (k == ${i}) { float P = max(${gv(ATLAS.dashMin)}, ${gv(d[0])} * vPx); float f = fract(vS / P); on = f < ${gv(d[1])} ? 1.0 : ${d[2] ? `(f > ${gv(d[2])} && f < ${gv(d[2] + 0.1)} ? 1.0 : 0.0)` : '0.0'}; }` : '').join('\n  ');
  const mat = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `
attribute vec3 iA, iB; attribute float iS, iQ, iO; attribute vec2 iL, iD;
uniform float uA, uHalfH, uBase, uW, uRA; uniform vec2 uYear, uOvl; uniform vec3 uCol[${NS}]; uniform vec4 uSty[${NS}]; uniform vec2 uCert[6];
varying vec3 vC; varying float vA, vY, vPx, vS, vDash;
void main() {
  int s = int(iS + 0.5), q = int(iQ + 0.5);
  vec4 st = uSty[s]; vec2 ce = uCert[q];
  float on = st.w * ce.x * uA * uRA;
  // (the time filter: an edge dated outside the year fades with the filter; the overlap switch: at or above the threshold)
  if (iD.x > uYear.y || iD.y < uYear.y) on *= 1.0 - uYear.x;
  if (iO >= uOvl.y) on *= 1.0 - uOvl.x;
  if (on < 0.004) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vec4 a = modelViewMatrix * vec4(iA * (1.0 + uBase), 1.0), b = modelViewMatrix * vec4(iB * (1.0 + uBase), 1.0);
  float px = uW * st.x * ce.y, pd = max(px, 1.0) + 1.0;
  // (the piece's length on screen, for dashes in pixels along the edge)
  vec4 ca = projectionMatrix * a, cb = projectionMatrix * b;
  float asp = projectionMatrix[1][1] / projectionMatrix[0][0];
  vec2 sa = ca.xy / max(ca.w, 1e-4), sb = cb.xy / max(cb.w, 1e-4); sa.x *= asp; sb.x *= asp;
  float L = length(sb - sa) * uHalfH, km = max(iL.y - iL.x, 1e-3);
  vS = (position.x < 0.5 ? iL.x : iL.y) * L / km;
  vec4 p = position.x < 0.5 ? a : b;
  vec3 sd = cross(b.xyz - a.xyz, p.xyz); float l = length(sd);
  sd = l > 1e-12 ? sd / l : vec3(0.0, 1.0, 0.0);
  p.xyz += sd * (position.y * 0.5 * pd * max(-p.z, 1e-4) / (uHalfH * projectionMatrix[1][1]));
  gl_Position = projectionMatrix * p;
  vC = uCol[s]; vA = on * st.y * min(1.0, px); vY = position.y; vPx = max(px, 1.0); vDash = st.z;
}`,
    fragmentShader: `
varying vec3 vC; varying float vA, vY, vPx, vS, vDash;
void main() {
  float d = abs(vY), a = vA * (1.0 - smoothstep(1.0 - 2.0 / (vPx + 1.0), 1.0, d));
  int k = int(vDash + 0.5); float on = 1.0;
  ${dashGLSL}
  a *= on;
  if (a < 0.004) discard;
  gl_FragColor = vec4(vC, a);
}`,
  });
  set.mats.push(mat);
  const mesh = new THREE.Mesh(g, mat);
  mesh.renderOrder = 2; mesh.frustumCulled = false;
  set.globe.group.add(mesh);

  const params = { earth_w: 1, earth_ra: 1, earth_yon: 0, earth_yr: 0, earth_ovlon: 0, earth_ovl: 0.8, earth_dim: 1 }, TK = ST.map((_, i) => 'earth_t' + i);   // (the params' keys, made once)
  ST.forEach((s, i) => { params[TK[i]] = s.off ? 0 : 1; });
  const _sz = new THREE.Vector2();
  return {
    params, nets, pieces: nP,
    update(S) {
      // (half the eye's height in pixels: the headset's frame buffer's, else the page's drawing buffer, as Roman Roads reads it)
      const r = GL.renderer, xs = r && r.xr && r.xr.isPresenting && r.xr.getSession && r.xr.getSession(), bl = xs && xs.renderState && xs.renderState.baseLayer;
      if (r) U.uHalfH.value = 0.5 * (bl && bl.framebufferHeight ? bl.framebufferHeight : r.getDrawingBufferSize(_sz).y);
      U.uW.value = Math.max(0.1, S.earth_w); U.uRA.value = clamp(S.earth_ra, 0, 1) * clamp(S.earth_dim, 0, 1);
      U.uYear.value.set(clamp(S.earth_yon, 0, 1), S.earth_yr); U.uOvl.value.set(clamp(S.earth_ovlon, 0, 1), S.earth_ovl);
      for (let i = 0; i < NS; i++) sty[i].w = clamp(S[TK[i]], 0, 1);
    },
  };
}

// The atlas's nodes on the globe: the places, stations, ports and passes of the networks (data/nodes_shown.json, with their
// positions, network and kind from data/nodes.bin; both made by src/source/prep_atlas.mjs), drawn as one point draw in the
// reference map's node layers (NODE_LAYERS there, AFROEURASIAN_MOBILITY_ATLAS_DATA.nodeLayers here): each a disc of the
// layer's colour and radius in pixels, with a thin white rim, as the reference's circle markers. A file of sets/ that is
// not a set: atlasNodes(K, set, routes) adds them to the Earth set's globe (sets/earth.js) after the routes, whose edges
// tell what meets at each node; atlasLoad (sets/routes.js) fetches the two files.
//   - a node in two layers (a gazetteer place that is also a port or a settlement) is drawn once for each, the later layer
//     over the earlier, as the reference stacks its layers; it shows while either is on
//   - pointing (explore mode, page and headset): the shown node nearest the ray within a few pixels (NODES.pickPx), and
//     its tip: its name (else its first gazetteer name), network and kind, gazetteer names, and the routes that meet there
//     (their names or types, certainty, period or dates, their number and lengths), as the reference map's popups
//   - params: earth_n0 ... earth_n6 each node layer shown (0 to 1; Ming stations, Roman ports and the other route points off
//     at first, as on the reference map), earth_ns the nodes' size (a factor)
// The draw is built once and nothing is made a frame; a pick tests the 3,756 nodes once (no grid needed at this count).

// ---- SETTINGS (tune here) ----------------------------------------------------------------------------------------------
const NODES = {
  lift: 0.0022,          // the nodes' height above the surface, in the globe's radii (just above the routes, ATLAS.base)
  size: 1.15,            // the reference map's radii (pixels on a 2D map) times this, on the globe (as ATLAS.width)
  rim: 0.8,              // the white rim, in pixels (the reference's weight)
  fill: 0.95,            // the fill's opacity (the reference's fillOpacity)
  horizon: 0.08,         // nodes fade out over this much of the globe's edge (the cosine of the angle to the eye)
  pickPx: 5,             // a pointer picks the node within its radius and this many pixels more
  pickMin: 0.006,        // ... and never within less than this angle (radians: a headset's ray)
  maxNames: 2,           // the tip names at most this many routes (or route types), then "+n"
};

// ---- the dots' shared parts (the nodes here, the reference places in sets/overlays.js) --------------------------------------
// a point draw of discs in pixels on the globe: pos (in the globe's frame), layer (each point's layer, a float), and per
// layer cols, radii (pixels), on (0 to 1); rim (white, pixels), fill (the disc's opacity), order (draw order). Points
// fade at the globe's edge (NODES.horizon). Gives { pts, U, geo } (U.uHalfH kept by atlasHalfH, U.uS the size, U.uOn the
// layers shown, U.uR their radii)
function atlasDots(K, set, o) {
  const { THREE } = K, NL = o.cols.length;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(o.pos, 3)); geo.setAttribute('aL', new THREE.BufferAttribute(o.layer, 1));
  const U = {
    uA: set.uA, uHalfH: { value: 400 }, uS: { value: 1 }, uOn: { value: o.on.slice() },
    uCol: { value: o.cols.map(h => { const c = new THREE.Color(h); return new THREE.Vector3(c.r, c.g, c.b); }) }, uR: { value: o.radii.slice() },
  };
  const gv = v => (Number.isInteger(v) ? v.toFixed(1) : String(v));
  const mat = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `
attribute float aL;
uniform float uA, uHalfH, uS; uniform float uOn[${NL}], uR[${NL}]; uniform vec3 uCol[${NL}];
varying vec3 vC; varying float vA, vR, vRim;
void main() {
  int l = int(aL + 0.5);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float f = dot(normalize(normalMatrix * position), normalize(-mv.xyz));
  vA = uOn[l] * uA * smoothstep(0.0, ${gv(NODES.horizon)}, f);
  if (vA < 0.004) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; return; }
  gl_Position = projectionMatrix * mv;
  vRim = ${gv(o.rim)} * max(uS, 0.6); vR = uR[l] * uS + vRim;
  gl_PointSize = 2.0 * vR + 2.0;
  vC = uCol[l];
}`,
    fragmentShader: `
varying vec3 vC; varying float vA, vR, vRim;
void main() {
  float d = length(gl_PointCoord - 0.5) * (2.0 * vR + 2.0);
  float a = 1.0 - smoothstep(vR - 0.6, vR + 0.6, d);
  if (a < 0.004) discard;
  float inner = 1.0 - smoothstep(vR - vRim - 0.5, vR - vRim + 0.5, d);
  gl_FragColor = vec4(mix(vec3(1.0), vC, inner), vA * a * mix(1.0, ${gv(o.fill)}, inner));
}`,
  });
  set.mats.push(mat);
  const pts = new THREE.Points(geo, mat);
  pts.renderOrder = o.order; pts.frustumCulled = false;
  set.globe.group.add(pts);
  return { pts, U, geo };
}
// half the eye's height in pixels into U.uHalfH: the headset's frame buffer's, else the page's drawing buffer (as the routes)
const _ahSz = new THREE.Vector2();
function atlasHalfH(U) {
  const r = GL.renderer, xs = r && r.xr && r.xr.isPresenting && r.xr.getSession && r.xr.getSession(), bl = xs && xs.renderState && xs.renderState.baseLayer;
  if (r) U.uHalfH.value = 0.5 * (bl && bl.framebufferHeight ? bl.framebufferHeight : r.getDrawingBufferSize(_ahSz).y);
}
// the dot a ray points at (world coordinates): of M dots at P (the unit sphere) drawn at radius r1, the nearest to the ray
// within its radius radOf(j) (pixels; 0 hidden) and NODES.pickPx more, on the near side of the Earth; -1 if none. Its
// score, its distance from the ray in pick radii (below 1), in ATLAS_PICK.s, so two kinds of dot can be weighed
const ATLAS_PICK = { s: 1, inv: new THREE.Matrix4(), o: new THREE.Vector3(), d: new THREE.Vector3() };
function atlasPickDots(set, rc, P, M, r1, radOf, U) {
  const A = ATLAS_PICK, G = set.globe.group;
  A.s = 1;
  if (set.uA.value < 0.05) return -1;
  A.inv.copy(G.matrixWorld).invert();
  A.o.copy(rc.ray.origin).applyMatrix4(A.inv); A.d.copy(rc.ray.direction).transformDirection(A.inv);
  const ox = A.o.x, oy = A.o.y, oz = A.o.z, dx = A.d.x, dy = A.d.y, dz = A.d.z;
  // (a pixel's angle at the eye: the page's camera, or the headset's framebuffer; the ray is the eye's on a page)
  const cam = GL.camera, p11 = cam && cam.projectionMatrix ? cam.projectionMatrix.elements[5] : 1.5, px = 1 / (U.uHalfH.value * p11);
  let best = -1, bs = 1;
  for (let j = 0; j < M; j++) {
    const rad = radOf(j);
    if (!rad) continue;
    const ux = P[3 * j], uy = P[3 * j + 1], uz = P[3 * j + 2];
    if (ux * ox + uy * oy + uz * oz < 1.0) continue;   // (on the far side of the Earth)
    const qx = ux * r1 - ox, qy = uy * r1 - oy, qz = uz * r1 - oz, t = qx * dx + qy * dy + qz * dz;
    if (t <= 0) continue;
    const tol = Math.max(NODES.pickMin, (rad * U.uS.value + NODES.pickPx) * px);
    const s = Math.sqrt(Math.max(0, qx * qx + qy * qy + qz * qz - t * t)) / t / tol;
    if (s < bs) { bs = s; best = j; }
  }
  A.s = bs;
  return best;
}
// the selection's mark: a ring around the dot picked (explore mode's selection, e4_explore.js), drawn over everything
// on the globe; at(x, y, z, r) puts it at a point of the globe's frame around a dot of r pixels, off() hides it
function atlasMark(K, set) {
  const { THREE } = K, pos = new Float32Array(3), geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const U = { uA: set.uA, uR: { value: 8 } };
  const mat = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `
uniform float uA, uR; varying float vA;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vA = uA * smoothstep(0.0, 0.08, dot(normalize(normalMatrix * position), normalize(-mv.xyz)));
  gl_Position = projectionMatrix * mv; gl_PointSize = 2.0 * uR + 8.0;
}`,
    fragmentShader: `
uniform float uR; varying float vA;
void main() {
  float d = length(gl_PointCoord - 0.5) * (2.0 * uR + 8.0), e = abs(d - uR);
  float ring = 1.0 - smoothstep(1.2, 2.0, e), halo = 1.0 - smoothstep(2.0, 3.4, e);
  float a = max(ring, halo * 0.55) * vA;
  if (a < 0.004) discard;
  gl_FragColor = vec4(mix(vec3(0.05, 0.1, 0.15), vec3(0.27, 0.85, 1.0), ring), a);
}`,
  });
  set.mats.push(mat);
  const pts = new THREE.Points(geo, mat);
  pts.renderOrder = 7; pts.frustumCulled = false; pts.visible = false;
  set.globe.group.add(pts);
  return {
    at(x, y, z, r) { pos[0] = x; pos[1] = y; pos[2] = z; geo.attributes.position.needsUpdate = true; U.uR.value = r + 4; pts.visible = true; },
    off() { pts.visible = false; },
  };
}

function atlasNodes(K, set, routes) {
  const { THREE, clamp } = K, D = AFROEURASIAN_MOBILITY_ATLAS_DATA, LY = D.nodeLayers, NL = LY.length;
  const nb = ATLAS_LOAD.bufs.nodes, sb = ATLAS_LOAD.bufs.shown;
  let SH = null, NN = 0, xy = null, net = null, kind = null, bb = null;
  try {
    const dv = new DataView(nb), pad = n => (n + 3) & ~3;
    if (String.fromCharCode(dv.getUint8(0), dv.getUint8(1), dv.getUint8(2), dv.getUint8(3)) !== 'AEMN') throw new Error('not a node file');
    NN = dv.getUint32(8, true); bb = [0, 1, 2, 3].map(i => dv.getFloat32(16 + 4 * i, true));
    xy = new Uint16Array(nb, 32, 2 * NN); net = new Uint8Array(nb, 32 + pad(4 * NN), NN); kind = new Uint8Array(nb, 32 + pad(4 * NN) + pad(NN), NN);
    SH = JSON.parse(new TextDecoder().decode(sb));
  } catch (e) { console.warn('afroeurasian-mobility-atlas: no nodes', e); }
  const M = SH ? SH.i.length : 0;
  // ---- each shown node: its place on the unit sphere, its layers ---------------------------------------------------------
  const P = new Float32Array(3 * M), lay = new Uint8Array(M), at = new Int32Array(NN).fill(-1);
  for (let j = 0; j < M; j++) {
    const i = SH.i[j], lon = bb[0] + xy[2 * i] / 65535 * (bb[2] - bb[0]), lat = bb[1] + xy[2 * i + 1] / 65535 * (bb[3] - bb[1]);
    const p = globeXYZ(lat, lon, 0, 1); P[3 * j] = p[0]; P[3 * j + 1] = p[1]; P[3 * j + 2] = p[2];
    lay[j] = SH.lay[j]; at[i] = j;
  }
  // ---- the edges that meet at each shown node (for the tip): [network, edge] packed as network * 65536 + edge -----------
  const deg = new Uint32Array(M + 1);
  routes.nets.forEach(N => { for (let e = 0; e < N.E; e++) { if (N.u[e] < NN && at[N.u[e]] >= 0) deg[at[N.u[e]] + 1]++; if (N.v[e] !== N.u[e] && N.v[e] < NN && at[N.v[e]] >= 0) deg[at[N.v[e]] + 1]++; } });
  for (let j = 0; j < M; j++) deg[j + 1] += deg[j];
  const adj = new Int32Array(deg[M]), fillAt = deg.slice(0, M);
  routes.nets.forEach((N, k) => { for (let e = 0; e < N.E; e++) { if (N.u[e] < NN && at[N.u[e]] >= 0) adj[fillAt[at[N.u[e]]]++] = k * 65536 + e; if (N.v[e] !== N.u[e] && N.v[e] < NN && at[N.v[e]] >= 0) adj[fillAt[at[N.v[e]]]++] = k * 65536 + e; } });
  // ---- the draw: a point for each node in each of its layers, layer after layer (the later on top) ------------------------
  let nI = 0;
  for (let j = 0; j < M; j++) for (let l = 0; l < NL; l++) if (lay[j] & (1 << l)) nI++;
  const pos = new Float32Array(3 * nI), aL = new Float32Array(nI), r1 = 1 + NODES.lift;
  for (let l = 0, q = 0; l < NL; l++) for (let j = 0; j < M; j++) if (lay[j] & (1 << l)) {
    pos[3 * q] = P[3 * j] * r1; pos[3 * q + 1] = P[3 * j + 1] * r1; pos[3 * q + 2] = P[3 * j + 2] * r1; aL[q++] = l;
  }
  const D0 = atlasDots(K, set, { pos, layer: aL, cols: LY.map(l => l.col), radii: LY.map(l => l.r * NODES.size), on: LY.map(l => (l.off ? 0 : 1)), rim: NODES.rim, fill: NODES.fill, order: 3 });
  const pts = D0.pts, U = D0.U;

  // ---- pointing ------------------------------------------------------------------------------------------------------------
  let onMask = 0;
  LY.forEach((l, k) => { if (!l.off) onMask |= 1 << k; });
  // (node j's radius in pixels on show, 0 hidden: the largest of its layers on show)
  const radOf = j => { const lj = lay[j] & onMask; if (!lj) return 0; let r = 0; for (let l = 0; l < NL; l++) if (lj & (1 << l)) r = Math.max(r, U.uR.value[l]); return r; };
  // the shown node (j, an index into nodes_shown.json's lists) a ray points at (world coordinates), or -1; its score in
  // ATLAS_PICK.s (its distance from the ray in its pick radii: below 1)
  const pick = rc => (M && pts.visible ? atlasPickDots(set, rc, P, M, r1, radOf, U) : -1);
  // where node j is drawn, in the set's frame
  const pickPos = (j, out) => { const s = set.globe.group.scale.x * r1; out[0] = P[3 * j] * s; out[1] = P[3 * j + 1] * s; out[2] = P[3 * j + 2] * s; return out; };
  // the tip's two lines for node j: [its name, what it is and the routes that meet there]
  function text(j) {
    const i = SH.i[j], gz = SH.gaz[j], gl = gz ? gz.split('; ') : [];
    const title = SH.name[j] || gl[0] || T('n.unnamed');
    const nt = D.nets[net[i]], parts = [`${nt ? nt.name : '?'} – ${D.kinds[kind[i]] || '?'}`];
    if (gz && (SH.name[j] || gl.length > 1)) parts.push(T('n.gaz', gz));
    const names = [], types = [], certs = [], pers = [];
    let n = 0, kmLo = Infinity, kmHi = 0, dFrom = -32768, dTo = -32768;
    const add = (list, s) => { if (s && list.indexOf(s) < 0) list.push(s); };
    for (let q = deg[j]; q < deg[j + 1]; q++) {
      const N = routes.nets[adj[q] >> 16], e = adj[q] & 65535;
      n++; kmLo = Math.min(kmLo, N.km[e]); kmHi = Math.max(kmHi, N.km[e]);
      if (N.name[e] !== 65535) add(names, D.str.names[N.name[e]]);
      add(types, (D.styles[N.type[e]] || {}).label);
      if (N.cert[e]) add(certs, D.cert[N.cert[e]]);
      if (N.per[e] !== 65535) add(pers, D.str.periods[N.per[e]]);
      if (dFrom === -32768 && dTo === -32768 && (N.from[e] !== -32768 || N.to[e] !== -32768)) { dFrom = N.from[e]; dTo = N.to[e]; }
    }
    const few = l => l.slice(0, NODES.maxNames).join(', ') + (l.length > NODES.maxNames ? ` +${l.length - NODES.maxNames}` : '');
    if (names.length) parts.push(few(names));
    if (types.length) parts.push(few(types));
    if (certs.length) parts.push(few(certs));
    if (pers.length) parts.push(few(pers));
    else if (dFrom !== -32768 || dTo !== -32768) parts.push(T('n.dated', dFrom === -32768 ? '?' : dFrom, dTo === -32768 ? '?' : dTo));
    if (n) {
      const km = x => (x < 10 ? x.toFixed(1) : num(Math.round(x)));
      parts.push(n === 1 ? T('n.route1', km(kmLo)) : T('n.routes', n, kmLo === kmHi ? km(kmLo) : km(kmLo) + '–' + km(kmHi)));
    } else parts.push(T('n.noroute'));
    return [title, parts.join(' · ')];
  }

  const params = { earth_ns: 1 }, NK = LY.map((_, k) => 'earth_n' + k);   // (the params' keys, made once)
  LY.forEach((l, k) => { params[NK[k]] = l.off ? 0 : 1; });
  return {
    params, count: M, draws: nI, pick, pickPos, text, radius: j => (radOf(j) || NODES.size * 3) * U.uS.value,
    // (for the paths, sets/paths.js: every node's count, a shown node's node and back (-1: not shown), a node's [lat, lon]
    // and its place on the unit sphere, a shown node's names: its own and its gazetteer's)
    all: NN, nodeOf: j => (SH ? SH.i[j] : -1), shownOf: i => (i >= 0 && i < NN ? at[i] : -1),
    ll: (i, out) => { out[0] = bb[1] + xy[2 * i + 1] / 65535 * (bb[3] - bb[1]); out[1] = bb[0] + xy[2 * i] / 65535 * (bb[2] - bb[0]); return out; },
    names: j => (SH ? [SH.name[j] || '', SH.gaz[j] || ''] : ['', '']),
    update(S) {
      atlasHalfH(U);
      U.uS.value = Math.max(0.2, S.earth_ns);
      let any = 0; onMask = 0;
      for (let k = 0; k < NL; k++) { const v = clamp(S[NK[k]], 0, 1); U.uOn.value[k] = v; any += v; if (v > 0.5) onMask |= 1 << k; }
      pts.visible = any > 0.004 && M > 0;
    },
  };
}

// The atlas's paths on the globe: the shortest route in km between two places over every network at once (the reference
// map's "Shortest route", its Dijkstra over all the edges, with its five options), and a connecting route lit (the
// reference's list of the synthetic connecting routes, "click a route to zoom to it"). A file of sets/ that is not a set:
// atlasPaths(K, set, routes, nodes) adds its draws to the Earth set's globe (sets/earth.js) after the routes and nodes,
// whose edges and nodes it walks. Roman Roads' path code (packages/roman-roads/src/sets/roads.js: shortest, a binary heap
// in typed arrays made once) is adapted here, not shared, so that story stays as it is.
//   - the graph: every node of data/nodes.bin (junctions too) and every edge of every network, each way, weighed by its
//     km; an option keeps a path off a group of route types (PATH_OPTS: the reference's sea, rivers, hypothetical roads,
//     connecting routes, KML routes; a type in two groups, such as the connecting routes' sea route, is off while either is)
//   - drawn as a lit ribbon along the edges' own lines (atlasWalk, as the routes are drawn), a dark core in a bright band
//     as the reference's, drawn from its start (earth_pathp); its two ends as discs, From green and To red
//   - params: earth_path the path shown (0 to 1), earth_pathp how much of it is drawn (0 to 1, from its start),
//     earth_corr the connecting route lit (0 to 1)
// The draws are rebuilt when a path or a route is chosen (not a frame); a frame only sets uniforms.

// ---- SETTINGS (tune here) ----------------------------------------------------------------------------------------------
const PATHS = {
  lift: 0.0019,          // the lit lines' height above the surface, in the globe's radii (over the routes, under the nodes)
  w: 7,                  // their width in pixels (times the routes' width factor, at least ...)
  minW: 4,               // ... this
  core: 0.3,             // the dark core's share of the width (the reference's black line in its yellow band)
  alpha: 0.85,           // the band's opacity
  path: '#ffd400',       // the path's colour (the reference's)
  corr: '#46d9ff',       // a connecting route's colour (apart from the path's, as both can show)
  coreCol: '#151515',
  endR: 6,               // the ends' discs, pixels
  from: '#2ecc71', to: '#ff4d4d',
};
// the options: [key, the route types it keeps a path off] (the reference's checkboxes, its own type lists)
const PATH_OPTS = [
  ['sea', ['coastal', 'overseas', 'ferry', 'port connector', 'sea route', 'KML sea route']],
  ['river', ['upstream', 'downstream', 'river link', 'river', 'KML river route']],
  ['hyp', ['hypothetical road']],
  ['conn', ['caravan road', 'mountain pass route', 'steppe route', 'river', 'sea route', 'v2 junction link']],
  ['kml', ['KML land route', 'KML sea route', 'KML river route', 'kml junction link']],
];

// a lit line: the edges given (packed network * 65536 + edge) drawn as one instanced ribbon in colour col, over the routes;
// show(links) builds it (growing its arrays where they are too small), U.uOn shows it, U.uP how much of it from its start
function atlasLit(K, set, nets, col, order) {
  const { THREE } = K;
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, -1, 0, 0, 1, 0, 1, -1, 0, 1, 1, 0]), 3));
  g.setIndex([0, 2, 1, 1, 2, 3]);
  let cap = 0, A = null;
  const grow = n => {
    cap = Math.max(256, n * 2);
    A = { iA: new Float32Array(cap * 3), iB: new Float32Array(cap * 3), iT: new Float32Array(cap * 2) };
    g.setAttribute('iA', new THREE.InstancedBufferAttribute(A.iA, 3)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(A.iB, 3));
    g.setAttribute('iT', new THREE.InstancedBufferAttribute(A.iT, 2));
  };
  grow(128);
  g.instanceCount = 0;
  const c = new THREE.Color(col), k = new THREE.Color(PATHS.coreCol);
  const U = { uA: set.uA, uHalfH: { value: 400 }, uW: { value: 1 }, uOn: { value: 0 }, uP: { value: 1 },
    uCol: { value: new THREE.Vector3(c.r, c.g, c.b) }, uCore: { value: new THREE.Vector3(k.r, k.g, k.b) } };
  const gv = v => (Number.isInteger(v) ? v.toFixed(1) : String(v));
  const mat = new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `
attribute vec3 iA, iB; attribute vec2 iT;
uniform float uA, uHalfH, uW, uOn, uP;
varying float vY, vPx, vA;
void main() {
  vA = uOn * uA * (iT.x <= uP ? 1.0 : 0.0);
  if (vA < 0.004) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  float r = 1.0 + ${gv(PATHS.lift)};
  vec4 a = modelViewMatrix * vec4(iA * r, 1.0), b = modelViewMatrix * vec4(iB * r, 1.0);
  float px = max(${gv(PATHS.minW)}, ${gv(PATHS.w)} * uW);
  vec4 p = position.x < 0.5 ? a : b;
  vec3 sd = cross(b.xyz - a.xyz, p.xyz); float l = length(sd);
  sd = l > 1e-12 ? sd / l : vec3(0.0, 1.0, 0.0);
  p.xyz += sd * (position.y * 0.5 * (px + 1.0) * max(-p.z, 1e-4) / (uHalfH * projectionMatrix[1][1]));
  gl_Position = projectionMatrix * p;
  vY = position.y; vPx = px;
}`,
    fragmentShader: `
uniform vec3 uCol, uCore;
varying float vY, vPx, vA;
void main() {
  float d = abs(vY), edge = 1.0 - smoothstep(1.0 - 2.0 / (vPx + 1.0), 1.0, d);
  float core = 1.0 - smoothstep(${gv(PATHS.core)} - 1.0 / vPx, ${gv(PATHS.core)} + 1.0 / vPx, d);
  float a = vA * edge * mix(${gv(PATHS.alpha)}, 1.0, core);
  if (a < 0.004) discard;
  gl_FragColor = vec4(mix(uCol, uCore, core), a);
}`,
  });
  set.mats.push(mat);
  const mesh = new THREE.Mesh(g, mat);
  mesh.renderOrder = order; mesh.frustumCulled = false; mesh.visible = false;
  set.globe.group.add(mesh);
  // (each edge walked from the path's side: a link walked from its v end when the path enters it there; dir[i] 1 for that)
  function show(links, dir) {
    let n = 0;
    for (let i = 0; i < links.length; i++) n += atlasWalk(nets[links[i] >> 16], links[i] & 65535, null);
    if (n > cap) grow(n);
    let p = 0, tot = 0;
    const L = new Float32Array(n);
    for (let i = 0; i < links.length; i++) {
      const N = nets[links[i] >> 16], e = links[i] & 65535, m = atlasWalk(N, e, null), back = dir && dir[i];
      let q = 0;
      atlasWalk(N, e, (a, b) => {
        const o = back ? p + m - 1 - q : p + q, x = back ? b : a, y = back ? a : b;
        A.iA[3 * o] = x[0]; A.iA[3 * o + 1] = x[1]; A.iA[3 * o + 2] = x[2]; A.iB[3 * o] = y[0]; A.iB[3 * o + 1] = y[1]; A.iB[3 * o + 2] = y[2];
        L[o] = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); tot += L[o]; q++;
      });
      p += m;
    }
    let run = 0;
    for (let o = 0; o < n; o++) { A.iT[2 * o] = run / (tot || 1); run += L[o]; A.iT[2 * o + 1] = run / (tot || 1); }
    g.attributes.iA.needsUpdate = g.attributes.iB.needsUpdate = g.attributes.iT.needsUpdate = true;
    g.instanceCount = n;
  }
  return { U, mesh, show, clear() { g.instanceCount = 0; } };
}

function atlasPaths(K, set, routes, nodes) {
  const { clamp } = K, D = AFROEURASIAN_MOBILITY_ATLAS_DATA, nets = routes.nets, NN = nodes.all;
  // ---- the graph: each node's links, both ways (packed network * 65536 + edge) --------------------------------------------
  const deg = new Uint32Array(NN + 1);
  let EL = 0;
  nets.forEach(N => { for (let e = 0; e < N.E; e++) if (N.u[e] !== N.v[e] && N.u[e] < NN && N.v[e] < NN) { deg[N.u[e] + 1]++; deg[N.v[e] + 1]++; EL++; } });
  for (let i = 0; i < NN; i++) deg[i + 1] += deg[i];
  const adj = new Int32Array(deg[NN]), fillAt = deg.slice(0, NN);
  nets.forEach((N, k) => { for (let e = 0; e < N.E; e++) if (N.u[e] !== N.v[e] && N.u[e] < NN && N.v[e] < NN) { adj[fillAt[N.u[e]]++] = k * 65536 + e; adj[fillAt[N.v[e]]++] = k * 65536 + e; } });
  // each route type's options (a bit each, PATH_OPTS' order): a link is open while none of its type's bits is off
  const blk = new Uint8Array(D.styles.length);
  D.styles.forEach((s, t) => PATH_OPTS.forEach(([, types], b) => { if (types.indexOf(s.key) >= 0) blk[t] |= 1 << b; }));
  const other = (l, u) => { const N = nets[l >> 16], e = l & 65535; return N.u[e] === u ? N.v[e] : N.u[e]; };
  // ---- the shortest path (km) from node a to node b with the options allow (a bit each, on: allowed): { nodes, links, km }
  // or null (Dijkstra with a binary heap, ~14,000 nodes and ~21,000 edges; the arrays made once)
  const pd = new Float64Array(NN), pl = new Int32Array(NN), pdone = new Uint8Array(NN), hk = new Float64Array(2 * EL + NN), hv = new Int32Array(2 * EL + NN);
  function shortest(a, b, allow) {
    if (!(a >= 0 && b >= 0 && a < NN && b < NN) || a === b) return null;
    const off = ~allow & 31;
    pd.fill(Infinity); pl.fill(-1); pdone.fill(0);
    let hn = 0;
    const push = (k, v) => { let i = hn++; while (i > 0) { const p = (i - 1) >> 1; if (hk[p] <= k) break; hk[i] = hk[p]; hv[i] = hv[p]; i = p; } hk[i] = k; hv[i] = v; };
    const pop = () => { const v = hv[0], k = hk[--hn], x = hv[hn]; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= hn) break; if (c + 1 < hn && hk[c + 1] < hk[c]) c++; if (hk[c] >= k) break; hk[i] = hk[c]; hv[i] = hv[c]; i = c; } hk[i] = k; hv[i] = x; return v; };
    pd[a] = 0; push(0, a);
    while (hn) {
      const k = hk[0], u = pop();
      if (pdone[u] || k > pd[u]) continue;
      pdone[u] = 1;
      if (u === b) break;
      for (let j = deg[u]; j < deg[u + 1]; j++) {
        const l = adj[j], N = nets[l >> 16], e = l & 65535;
        if (blk[N.type[e]] & off) continue;
        const v = N.u[e] === u ? N.v[e] : N.u[e], d = pd[u] + Math.max(N.km[e], 0.001);
        if (d < pd[v]) { pd[v] = d; pl[v] = l; push(d, v); }
      }
    }
    if (pd[b] === Infinity) return null;
    const ns = [b], ls = [];
    for (let v = b; v !== a;) { const l = pl[v]; ls.push(l); v = other(l, v); ns.push(v); }
    return { nodes: ns.reverse(), links: ls.reverse(), km: pd[b] };
  }
  // the edges of connecting route r (data.js's corridors), in the file's order
  function corridor(r) {
    const out = [];
    nets.forEach((N, k) => { for (let e = 0; e < N.E; e++) if (N.rid[e] === r) out.push(k * 65536 + e); });
    return out;
  }
  // ---- the draws: the path, a connecting route, the path's two ends ---------------------------------------------------------
  const litP = atlasLit(K, set, nets, PATHS.path, 5), litC = atlasLit(K, set, nets, PATHS.corr, 5);
  const ends = atlasDots(K, set, { pos: new Float32Array(6), layer: new Float32Array([0, 1]), cols: [PATHS.from, PATHS.to], radii: [PATHS.endR, PATHS.endR], on: [0, 0], rim: 1.2, fill: 1, order: 6 });
  ends.pts.visible = false;
  const endAt = [-1, -1], ll = [0, 0];
  // the path to show (shortest()'s answer) or none (null); the ends to mark (nodes, -1 none), as the path's or alone
  function setPath(res) {
    if (!res) { litP.clear(); return; }
    const dir = res.links.map((l, k) => { const N = nets[l >> 16], e = l & 65535; return N.u[e] === res.nodes[k] ? 0 : 1; });
    litP.show(res.links, dir);
  }
  function setEnds(a, b) {
    endAt[0] = a; endAt[1] = b;
    const P = ends.geo.attributes.position.array, r = 1 + NODES.lift + 0.0002;
    [a, b].forEach((i, k) => { if (i < 0) return; nodes.ll(i, ll); const p = globeXYZ(ll[0], ll[1], 0, 1); P[3 * k] = p[0] * r; P[3 * k + 1] = p[1] * r; P[3 * k + 2] = p[2] * r; });
    ends.geo.attributes.position.needsUpdate = true;
  }
  function setCorridor(r) { if (r < 0) litC.clear(); else litC.show(corridor(r), null); }

  const params = { earth_path: 0, earth_pathp: 1, earth_corr: 0 };
  return {
    params, opts: PATH_OPTS.map(o => o[0]), links: EL, shortest, corridor, setPath, setEnds, setCorridor,
    // (a link's network and edge, its km and route type, for the path's legs)
    linkKm: l => nets[l >> 16].km[l & 65535], linkType: l => nets[l >> 16].type[l & 65535], degree: i => deg[i + 1] - deg[i],
    update(S) {
      atlasHalfH(litP.U); litC.U.uHalfH.value = ends.U.uHalfH.value = litP.U.uHalfH.value;
      const w = Math.max(0.4, S.earth_w);
      litP.U.uW.value = litC.U.uW.value = w;
      const p = clamp(S.earth_path, 0, 1), c = clamp(S.earth_corr, 0, 1);
      litP.U.uOn.value = p; litP.U.uP.value = clamp(S.earth_pathp, 0, 1); litC.U.uOn.value = c;
      litP.mesh.visible = p > 0.004; litC.mesh.visible = c > 0.004;
      ends.U.uOn.value[0] = endAt[0] >= 0 ? p : 0; ends.U.uOn.value[1] = endAt[1] >= 0 ? p : 0;
      ends.pts.visible = p > 0.004 && (endAt[0] >= 0 || endAt[1] >= 0);
    },
  };
}

// The atlas's overlays on the globe, as the reference map's (route_network_v3_map.html, "overlays"; all hidden at first
// there and here): the three journeys, the reference places and the empires' outlines (data/itineraries.json,
// data/places.json, data/areas.json, made by src/source/prep_atlas.mjs). A file of sets/ that is not a set:
// atlasOverlays(K, set) adds them to the Earth set's globe (sets/earth.js); atlasLoad (sets/routes.js) fetches the files.
//   - the journeys: each a dashed line in its colour (the reference's ICOL, '6 4' dashes), its segments in the order
//     travelled; earth_jt (0 to 1) draws each that share of its length from its start, a bright dot at its front, so a
//     journey is drawn as it is travelled (explore mode's Travel button runs it from 0 to 1, OVER.travelS seconds)
//   - the empires: an outline in the empire's colour (the reference's ACOL) and a faint fill, under the routes; the fill's
//     triangles are prep_atlas.mjs's, cut here until no edge is longer than OVER.subDeg degrees, so they follow the globe
//   - the reference places: the 12 layers, each a dot in its colour (the reference's PCOL, others #db2777) with a thin
//     white rim, as the nodes (sets/nodes.js: atlasDots); pointing names one (its name, layer and type)
//   - params: earth_j0 ... earth_j2 each journey shown, earth_jt how far they are travelled, earth_a0 ... earth_a2 each
//     empire shown, earth_p0 ... earth_p11 each place layer shown (all 0 to 1)
// Everything is built once; a frame moves only the journeys' front dots, and only while they travel.

// ---- SETTINGS (tune here) ----------------------------------------------------------------------------------------------
const OVER = {
  stepKm: 50,            // a straight piece longer than this is cut along the great circle (as ATLAS.stepKm)
  jLift: 0.0026,         // the journeys' height above the surface, in the globe's radii (over the routes and nodes)
  jW: 2.5,               // the journeys' width (the reference's weight), times ATLAS.width
  jDash: [10, 0.6],      // their dashes: a period in pixels (times the width / 2.5, at least 8) and the share drawn ('6 4')
  head: 4.5,             // the dot at a journey's front, its radius in pixels
  travelS: 14,           // explore mode's Travel: the journeys drawn from start to end in this many seconds
  aLift: 0.0008,         // the empires' fill height above the surface (under the routes, ATLAS.base)
  aLineLift: 0.0012,     // ... their outline's
  aW: 1.4,               // the outline's width in pixels (the reference's 1.2 a little wider on the relief), times ATLAS.width
  aFill: 0.2,            // the fill's opacity (the reference's 0.08: more over the relief and the dense routes)
  subDeg: 3,             // fill triangles cut until no edge is longer than this (degrees of lon/lat; a 3-degree chord sags ~2 km)
  pLift: 0.0024,         // the places' height above the surface (over the nodes)
  pR: 3, pRim: 0.6, pFill: 0.9,   // a place's radius and rim in pixels, its fill's opacity (the reference's circle markers)
  pOther: '#db2777',     // a place layer the reference gives no colour of its own
};

function atlasOverlays(K, set) {
  const { THREE, clamp } = K, D = AFROEURASIAN_MOBILITY_ATLAS_DATA, B = ATLAS_LOAD.bufs;
  const json = k => { try { return B[k] ? JSON.parse(new TextDecoder().decode(B[k])) : null; } catch (e) { console.warn('afroeurasian-mobility-atlas: ' + k + ' unreadable', e); return null; } };
  const IT = json('itins') || [], AR = json('areas') || [], PL = json('places') || { layers: [], p: [] };
  const NJ = IT.length, NA = D.areaLayers.length, NG = NJ + NA, R_KM = 6371;
  const xyz = (lon, lat, out, o) => { const p = globeXYZ(lat, lon, 0, 1); out[o] = p[0]; out[o + 1] = p[1]; out[o + 2] = p[2]; };
  const ang = (a, ao, b, bo) => Math.acos(Math.max(-1, Math.min(1, a[ao] * b[bo] + a[ao + 1] * b[bo + 1] + a[ao + 2] * b[bo + 2])));
  const _a = new Float32Array(3), _b = new Float32Array(3);

  // ---- the lines: the journeys (groups 0 .. NJ-1) and the empires' outlines (NJ ..): lists of [lon, lat] runs ---------------
  const runs = [];   // [group, points, along at its start (km)]
  const jKm = new Float32Array(NJ);   // each journey's drawn length (its gaps left out)
  IT.forEach((J, k) => {
    for (const s of J.segs) {
      runs.push([k, s.pts, jKm[k]]);
      for (let i = 0; i < s.pts.length - 1; i++) { xyz(s.pts[i][0], s.pts[i][1], _a, 0); xyz(s.pts[i + 1][0], s.pts[i + 1][1], _b, 0); jKm[k] += ang(_a, 0, _b, 0) * R_KM; }
    }
  });
  for (const [l, ring] of AR) runs.push([NJ + l, ring, 0]);
  let nP = 0;
  for (const [, pts] of runs) for (let i = 0; i < pts.length - 1; i++) {
    xyz(pts[i][0], pts[i][1], _a, 0); xyz(pts[i + 1][0], pts[i + 1][1], _b, 0); nP += Math.max(1, Math.ceil(ang(_a, 0, _b, 0) * R_KM / OVER.stepKm));
  }
  const iA = new Float32Array(3 * nP), iB = new Float32Array(3 * nP), iL = new Float32Array(2 * nP), iG = new Float32Array(nP);
  const sl = (a, b, t, w, out, o) => {   // a point a share t of the way from a to b along the great circle (w: their angle)
    if (w < 1e-9) { out[o] = a[0]; out[o + 1] = a[1]; out[o + 2] = a[2]; return; }
    const s = Math.sin(w), f = Math.sin((1 - t) * w) / s, g = Math.sin(t * w) / s;
    out[o] = f * a[0] + g * b[0]; out[o + 1] = f * a[1] + g * b[1]; out[o + 2] = f * a[2] + g * b[2];
  };
  const jFirst = new Int32Array(NJ + 1);   // (each journey's pieces: jFirst[k] .. jFirst[k + 1] - 1, in order)
  let p = 0;
  for (const [grp, pts, at0] of runs) {
    let along = at0;
    for (let i = 0; i < pts.length - 1; i++) {
      xyz(pts[i][0], pts[i][1], _a, 0); xyz(pts[i + 1][0], pts[i + 1][1], _b, 0);
      const w = ang(_a, 0, _b, 0), m = Math.max(1, Math.ceil(w * R_KM / OVER.stepKm)), dk = w * R_KM / m;
      for (let q = 0; q < m; q++, p++) {
        sl(_a, _b, q / m, w, iA, 3 * p); sl(_a, _b, (q + 1) / m, w, iB, 3 * p);
        iL[2 * p] = along; iL[2 * p + 1] = along + dk; along += dk; iG[p] = grp;
      }
    }
  }
  // (the journeys' runs come first, journey after journey: each one's pieces are a block)
  for (let k = 0, q = 0; k < NJ; k++) { jFirst[k] = q; while (q < nP && iG[q] === k) q++; jFirst[k + 1] = q; }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, -1, 0, 0, 1, 0, 1, -1, 0, 1, 1, 0]), 3));
  g.setIndex([0, 2, 1, 1, 2, 3]);
  g.setAttribute('iA', new THREE.InstancedBufferAttribute(iA, 3)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(iB, 3));
  g.setAttribute('iL', new THREE.InstancedBufferAttribute(iL, 2)); g.setAttribute('iG', new THREE.InstancedBufferAttribute(iG, 1));
  g.instanceCount = nP;
  const colV = h => { const c = new THREE.Color(h); return new THREE.Vector3(c.r, c.g, c.b); };
  const gCol = D.itins.map(x => x.col).concat(D.areaLayers.map(x => x.col)).slice(0, NG);
  // per group: x its width in pixels, y shown (0 to 1), z dashed, w its height above the surface
  const gSt = [];
  for (let k = 0; k < NG; k++) gSt.push(k < NJ ? new THREE.Vector4(OVER.jW * ATLAS.width, 0, 1, OVER.jLift) : new THREE.Vector4(OVER.aW * ATLAS.width, 0, 0, OVER.aLineLift));
  const gRev = new Array(Math.max(NG, 1)).fill(1e9);   // (each group drawn to this many km from its start)
  const LU = { uA: set.uA, uHalfH: { value: 400 }, uCol: { value: gCol.length ? gCol.map(colV) : [colV('#000')] }, uSt: { value: gSt.length ? gSt : [new THREE.Vector4()] }, uRev: { value: gRev } };
  const gv = v => (Number.isInteger(v) ? v.toFixed(1) : String(v)), NGs = Math.max(NG, 1);
  const lmat = new THREE.ShaderMaterial({
    uniforms: LU, transparent: true, depthWrite: false,
    vertexShader: `
attribute vec3 iA, iB; attribute vec2 iL; attribute float iG;
uniform float uA, uHalfH; uniform vec3 uCol[${NGs}]; uniform vec4 uSt[${NGs}]; uniform float uRev[${NGs}];
varying vec3 vC; varying float vA, vY, vPx, vS, vDash;
void main() {
  int k = int(iG + 0.5);
  vec4 st = uSt[k]; float rev = uRev[k];
  float on = st.y * uA;
  if (on < 0.004 || iL.x >= rev) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  float f = clamp((rev - iL.x) / max(iL.y - iL.x, 1e-6), 0.0, 1.0);
  vec3 pb = normalize(mix(iA, iB, f));
  vec4 a = modelViewMatrix * vec4(iA * (1.0 + st.w), 1.0), b = modelViewMatrix * vec4(pb * (1.0 + st.w), 1.0);
  float px = st.x, pd = max(px, 1.0) + 1.0;
  vec4 ca = projectionMatrix * a, cb = projectionMatrix * b;
  float asp = projectionMatrix[1][1] / projectionMatrix[0][0];
  vec2 sa = ca.xy / max(ca.w, 1e-4), sb = cb.xy / max(cb.w, 1e-4); sa.x *= asp; sb.x *= asp;
  float L = length(sb - sa) * uHalfH, km = max((iL.y - iL.x) * f, 1e-3);
  vS = (position.x < 0.5 ? iL.x : iL.x + km) * L / km;
  vec4 p = position.x < 0.5 ? a : b;
  vec3 sd = cross(b.xyz - a.xyz, p.xyz); float l = length(sd);
  sd = l > 1e-12 ? sd / l : vec3(0.0, 1.0, 0.0);
  p.xyz += sd * (position.y * 0.5 * pd * max(-p.z, 1e-4) / (uHalfH * projectionMatrix[1][1]));
  gl_Position = projectionMatrix * p;
  vC = uCol[k]; vA = on * min(1.0, px); vY = position.y; vPx = max(px, 1.0); vDash = st.z;
}`,
    fragmentShader: `
varying vec3 vC; varying float vA, vY, vPx, vS, vDash;
void main() {
  float d = abs(vY), a = vA * (1.0 - smoothstep(1.0 - 2.0 / (vPx + 1.0), 1.0, d));
  if (vDash > 0.5) { float P = max(8.0, ${gv(OVER.jDash[0])} * vPx / ${gv(OVER.jW * ATLAS.width)}); a *= fract(vS / P) < ${gv(OVER.jDash[1])} ? 1.0 : 0.0; }
  if (a < 0.004) discard;
  gl_FragColor = vec4(vC, a);
}`,
  });
  set.mats.push(lmat);
  const lines = new THREE.Mesh(g, lmat);
  lines.renderOrder = 4; lines.frustumCulled = false;
  set.globe.group.add(lines);

  // ---- the journeys' front dots (one a journey, moved while they travel) ------------------------------------------------------
  const hPos = new Float32Array(3 * Math.max(NJ, 1)), hL = new Float32Array(Math.max(NJ, 1));
  for (let k = 0; k < NJ; k++) hL[k] = k;
  const H = atlasDots(K, set, { pos: hPos, layer: hL, cols: NJ ? D.itins.map(x => x.col) : ['#000'], radii: NJ ? D.itins.map(() => OVER.head) : [0], on: NJ ? D.itins.map(() => 0) : [0], rim: 1.2, fill: 1, order: 6 });
  const hAttr = H.geo.attributes.position;
  // (journey k's point at km along its drawn length: on its piece there, into hPos)
  const headAt = (k, km) => {
    let lo = jFirst[k], hi = jFirst[k + 1] - 1;
    if (hi < lo) return;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (iL[2 * m] <= km) lo = m; else hi = m - 1; }
    const f = clamp((km - iL[2 * lo]) / Math.max(iL[2 * lo + 1] - iL[2 * lo], 1e-6), 0, 1), r = 1 + OVER.jLift;
    let x = iA[3 * lo] + (iB[3 * lo] - iA[3 * lo]) * f, y = iA[3 * lo + 1] + (iB[3 * lo + 1] - iA[3 * lo + 1]) * f, z = iA[3 * lo + 2] + (iB[3 * lo + 2] - iA[3 * lo + 2]) * f;
    const n = Math.hypot(x, y, z) || 1;
    hPos[3 * k] = x / n * r; hPos[3 * k + 1] = y / n * r; hPos[3 * k + 2] = z / n * r;
  };

  // ---- the empires' fill: prep_atlas.mjs's triangles, cut until they follow the globe (each halved across its longest
  // edge: ear clipping leaves long thin triangles, which quartering would multiply; 8,909 triangles at 3 degrees) ----------
  const fv = [], fg = [];
  const e = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1]), mid = (u, v) => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2];
  const cut = (a, b, c, grp) => {
    const x = e(a, b), y = e(b, c), z = e(c, a);
    if (Math.max(x, y, z) <= OVER.subDeg) {
      for (const q of [a, b, c]) { const s = globeXYZ(q[1], q[0], 0, 1), r = 1 + OVER.aLift; fv.push(s[0] * r, s[1] * r, s[2] * r); fg.push(grp); }
      return;
    }
    if (x >= y && x >= z) { const d = mid(a, b); cut(a, d, c, grp); cut(d, b, c, grp); }
    else if (y >= z) { const d = mid(b, c); cut(a, b, d, grp); cut(a, d, c, grp); }
    else { const d = mid(c, a); cut(a, b, d, grp); cut(d, b, c, grp); }
  };
  for (const [l, ring, tris] of AR) for (let t = 0; t + 2 < (tris || []).length; t += 3) cut(ring[tris[t]], ring[tris[t + 1]], ring[tris[t + 2]], l);
  const fgeo = new THREE.BufferGeometry();
  fgeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(fv), 3)); fgeo.setAttribute('aG', new THREE.BufferAttribute(new Float32Array(fg), 1));
  const NAs = Math.max(NA, 1);
  const FU = { uA: set.uA, uCol: { value: NA ? D.areaLayers.map(x => colV(x.col)) : [colV('#000')] }, uOn: { value: new Array(NAs).fill(0) } };
  const fmat = new THREE.ShaderMaterial({
    uniforms: FU, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: `
attribute float aG;
uniform float uA; uniform vec3 uCol[${NAs}]; uniform float uOn[${NAs}];
varying vec3 vC; varying float vA;
void main() {
  int k = int(aG + 0.5);
  vA = uOn[k] * uA * ${gv(OVER.aFill)};
  if (vA < 0.002) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  vC = uCol[k];
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
    fragmentShader: `
varying vec3 vC; varying float vA;
void main() { gl_FragColor = vec4(vC, vA); }`,
  });
  set.mats.push(fmat);
  const fill = new THREE.Mesh(fgeo, fmat);
  fill.renderOrder = 1; fill.frustumCulled = false;
  set.globe.group.add(fill);

  // ---- the reference places --------------------------------------------------------------------------------------------------
  const NPL = D.placeLayers.length, MP = PL.p.length, PP = new Float32Array(3 * MP), pPos = new Float32Array(3 * MP), pLay = new Float32Array(MP), r1 = 1 + OVER.pLift;
  PL.p.forEach((q, j) => { xyz(q[0], q[1], PP, 3 * j); for (let c = 0; c < 3; c++) pPos[3 * j + c] = PP[3 * j + c] * r1; pLay[j] = q[2]; });
  const PD = atlasDots(K, set, { pos: pPos, layer: pLay, cols: NPL ? D.placeLayers.map(x => x.col) : ['#000'], radii: NPL ? D.placeLayers.map(() => OVER.pR * NODES.size) : [0], on: new Array(Math.max(NPL, 1)).fill(0), rim: OVER.pRim, fill: OVER.pFill, order: 5 });
  const pRad = j => (PD.U.uOn.value[pLay[j]] > 0.5 ? PD.U.uR.value[pLay[j]] : 0);
  const pick = rc => (MP && PD.pts.visible ? atlasPickDots(set, rc, PP, MP, r1, pRad, PD.U) : -1);
  const pickPos = (j, out) => { const s = set.globe.group.scale.x * r1; out[0] = PP[3 * j] * s; out[1] = PP[3 * j + 1] * s; out[2] = PP[3 * j + 2] * s; return out; };
  const text = j => { const q = PL.p[j], l = D.placeLayers[q[2]]; return [q[3], (l ? l.key : '') + (q[4] ? ' · ' + q[4] : '')]; };

  // ---- params ------------------------------------------------------------------------------------------------------------------
  const params = { earth_jt: 1 }, JK = [], AK = [], PK = [];
  for (let k = 0; k < NJ; k++) { JK.push('earth_j' + k); params[JK[k]] = 0; }
  for (let k = 0; k < NA; k++) { AK.push('earth_a' + k); params[AK[k]] = 0; }
  for (let k = 0; k < NPL; k++) { PK.push('earth_p' + k); params[PK[k]] = 0; }
  return {
    params, pieces: nP, fillTris: fv.length / 9, places: MP, journeyKm: jKm, pick, pickPos, text, radius: () => OVER.pR * NODES.size,
    update(S) {
      atlasHalfH(LU); H.U.uHalfH.value = PD.U.uHalfH.value = LU.uHalfH.value;
      const jt = clamp(S.earth_jt, 0, 1);
      let lineOn = 0, heads = 0;
      for (let k = 0; k < NJ; k++) {
        const v = clamp(S[JK[k]], 0, 1); gSt[k].y = v; lineOn += v; gRev[k] = jt >= 1 ? 1e9 : jt * jKm[k];
        const h = jt > 0 && jt < 1 ? v : 0; H.U.uOn.value[k] = h; heads += h;
        if (h > 0) headAt(k, jt * jKm[k]);
      }
      let fillOn = 0;
      for (let k = 0; k < NA; k++) { const v = clamp(S[AK[k]], 0, 1); gSt[NJ + k].y = v; FU.uOn.value[k] = v; lineOn += v; fillOn += v; }
      lines.visible = lineOn > 0.004; fill.visible = fillOn > 0.004; H.pts.visible = heads > 0.004;
      if (H.pts.visible) hAttr.needsUpdate = true;
      let pOn = 0;
      for (let k = 0; k < NPL; k++) { const v = clamp(S[PK[k]], 0, 1); PD.U.uOn.value[k] = v; pOn += v; }
      PD.pts.visible = pOn > 0.004;
    },
  };
}

// The Earth (tools/engine/e2_scene.js's globeSet; its options GLOBE in engine/e2_scene.js, its surface the relief picture
// taken over from Roman Roads) with the atlas's routes (sets/routes.js: atlasRoutes), nodes (sets/nodes.js: atlasNodes) and
// paths (sets/paths.js: atlasPaths: the shortest route between two places, a connecting route lit) and overlays
// (sets/overlays.js: atlasOverlays: the journeys, the empires, the reference places) on it, and the mark of
// what explore mode has selected (atlasMark). Both as functions: a set's file is pasted before engine/e2_scene.js states
// GLOBE. Its anchors are centre and each of GLOBE.places; its views default (GLOBE.explore) and each of GLOBE.views;
// explore mode's View control picks among them. Its params are the routes', the nodes' and the overlays' (a param's
// default here is its value all through the story unless timeline.json keys it). set.atlas is the routes' own (their
// edges' columns, for explore mode and the time filter to come), set.nodes the nodes', set.paths the paths' and set.over the overlays' (their
// picks and tips, for explore mode), set.mark the selection's ring.
SETS.earth = K => {
  const set = globeSet(K, GLOBE, 'earth'), routes = atlasRoutes(K, set), nodes = atlasNodes(K, set, routes), paths = atlasPaths(K, set, routes, nodes), over = atlasOverlays(K, set);
  return Object.assign(set, {
    params: Object.assign({}, routes.params, nodes.params, paths.params, over.params), atlas: routes, nodes, paths, over, mark: atlasMark(K, set),
    update(S, t) { routes.update(S, t); nodes.update(S, t); paths.update(S, t); over.update(S, t); },
    controls: [{ key: 'view', label: 'View', options: [['default', 'Afro-Eurasia'], ['med', 'Mediterranean'], ['east', 'Near East'], ['central', 'Central Asia'], ['china', 'China'], ['india', 'India'], ['africa', 'Africa']] }],
  });
};
// its land drawn a step at a time in the load's steps, and the routes', nodes' and overlays' files fetched meanwhile (both asked
// every step)
SETS.earth.prep = () => { const a = globePrep(GLOBE), b = atlasLoad(); return a && b; };

// ============================================================= TIMELINE ==
// the timeline as data: src/timeline.json, pasted by the build with its fingerprint (tools/engine/SPEC.md, "The timeline as data")
const TIMELINE = {"v":1,"chapters":[{"key":"title","name":"Afro-Eurasia","a":0,"b":16},{"key":"rome","name":"Rome","a":16,"b":50},{"key":"caliphate","name":"The Caliphate","a":50,"b":74},{"key":"ming","name":"Ming China","a":74,"b":94},{"key":"connecting","name":"Connecting routes","a":94,"b":120},{"key":"kml","name":"Regional routes","a":120,"b":152},{"key":"network","name":"One network","a":152,"b":176},{"key":"journeys","name":"Journeys","a":176,"b":208},{"key":"empires","name":"Empires","a":208,"b":228},{"key":"explore","name":"Explore","a":228,"b":240}],"start":{"earth_t0":0,"earth_t1":0,"earth_t2":0,"earth_t3":0,"earth_t4":0,"earth_t5":0,"earth_t6":0,"earth_t7":0,"earth_t8":0,"earth_t9":0,"earth_t10":0,"earth_t11":0,"earth_t12":0,"earth_t13":0,"earth_t14":0,"earth_t15":0,"earth_t16":0,"earth_t17":0,"earth_t18":0,"earth_t19":0,"earth_t20":0,"earth_t21":0,"earth_t22":0,"earth_t23":0,"earth_t24":0,"earth_t25":0,"earth_n0":0,"earth_n1":0,"earth_n2":0,"earth_n3":0,"earth_n4":0,"earth_n5":0,"earth_n6":0,"earth_j0":0,"earth_a0":0,"earth_j1":0,"earth_a1":0,"earth_j2":0,"earth_a2":0,"earth_p0":0,"earth_p1":0,"earth_p2":0,"earth_p3":0,"earth_p4":0,"earth_p5":0,"earth_p6":0,"earth_p7":0,"earth_p8":0,"earth_p9":0,"earth_p10":0,"earth_p11":0,"earth_jt":1,"earth_ra":1,"earth_w":1,"earth_ns":1},"ev":[{"t":0,"on":"camera","what":"cam","set":"earth","view":"whole","spin":-25},{"t":0.2,"on":"earth","what":"show","dur":1.8},{"t":0.6,"on":"panel","what":"line","line":"title.title"},{"t":1.6,"on":"panel","what":"line","line":"title.lede"},{"t":4,"on":"panel","what":"line","line":"title.intro"},{"t":9,"on":"panel","what":"line","line":"title.credits"},{"t":13,"on":"camera","what":"cam","set":"earth","view":"whole","spin":0,"ease":"spin"},{"t":16.5,"on":"panel","what":"line","line":"rome.title"},{"t":17,"on":"camera","what":"cam","set":"earth","view":"med","spin":0},{"t":18,"on":"earth_t0","what":"ramp","dur":4,"from":0,"to":1,"note":"the main roads"},{"t":18,"on":"panel","what":"line","line":"rome.main"},{"t":18,"on":"sound","what":"cue","name":"grow","set":"earth","at":"rome","opt":{"gain":0.35,"dur":4},"note":"the main roads spread"},{"t":19,"on":"labels","what":"label","set":"earth","at":"rome","html":"{lbl.rome}","dur":14,"cls":"amb"},{"t":25,"on":"earth_t1","what":"ramp","dur":4,"from":0,"to":1,"note":"the secondary roads"},{"t":25,"on":"panel","what":"line","line":"rome.sec"},{"t":31,"on":"earth_t2","what":"ramp","dur":3,"from":0,"to":1,"note":"the hypothetical roads"},{"t":31,"on":"panel","what":"line","line":"rome.hyp"},{"t":37,"on":"earth_t4","what":"ramp","dur":4,"from":0,"to":1,"note":"ORBIS: the sea routes and rivers"},{"t":37,"on":"earth_t5","what":"ramp","dur":4,"from":0,"to":1},{"t":37,"on":"earth_t6","what":"ramp","dur":4,"from":0,"to":1},{"t":37,"on":"earth_t7","what":"ramp","dur":4,"from":0,"to":1},{"t":37,"on":"earth_t8","what":"ramp","dur":4,"from":0,"to":1},{"t":37,"on":"panel","what":"line","line":"rome.orbis"},{"t":38,"on":"earth_n4","what":"ramp","dur":3,"from":0,"to":1,"note":"the Roman ports"},{"t":38,"on":"labels","what":"label","set":"earth","at":"constantinople","html":"{lbl.constantinople}","dur":11,"cls":"amb"},{"t":39,"on":"panel","what":"line","line":"rome.ports"},{"t":47,"on":"camera","what":"cam","set":"earth","view":"med","spin":8,"ease":"spin"},{"t":50.5,"on":"panel","what":"line","line":"caliphate.title"},{"t":52,"on":"camera","what":"cam","set":"earth","view":"east","spin":0},{"t":52,"on":"earth_t3","what":"ramp","dur":4,"from":0,"to":1,"note":"the Thurayya routes"},{"t":52,"on":"panel","what":"line","line":"caliphate.routes"},{"t":52,"on":"sound","what":"cue","name":"grow","set":"earth","at":"baghdad","opt":{"gain":0.35,"dur":4}},{"t":53,"on":"labels","what":"label","set":"earth","at":"baghdad","html":"{lbl.baghdad}","dur":14,"cls":"amb"},{"t":57,"on":"earth_n2","what":"ramp","dur":3,"from":0,"to":1,"note":"the Thurayya settlements"},{"t":57,"on":"panel","what":"line","line":"caliphate.settle"},{"t":62,"on":"earth_n4","what":"ramp","dur":3,"from":1,"to":0,"note":"the Roman ports go again"},{"t":63,"on":"earth_t20","what":"ramp","dur":3,"from":0,"to":1,"note":"the junction links to Rome"},{"t":63,"on":"panel","what":"line","line":"caliphate.junction"},{"t":71,"on":"camera","what":"cam","set":"earth","view":"east","spin":6,"ease":"spin"},{"t":74.5,"on":"panel","what":"line","line":"ming.title"},{"t":76,"on":"camera","what":"cam","set":"earth","view":"china","spin":0},{"t":76,"on":"earth_t9","what":"ramp","dur":4,"from":0,"to":1,"note":"the Ming routes"},{"t":76,"on":"earth_t10","what":"ramp","dur":4,"from":0,"to":1},{"t":76,"on":"earth_t11","what":"ramp","dur":4,"from":0,"to":1},{"t":76,"on":"panel","what":"line","line":"ming.routes"},{"t":76,"on":"sound","what":"cue","name":"grow","set":"earth","at":"xian","opt":{"gain":0.3,"dur":4}},{"t":77,"on":"labels","what":"label","set":"earth","at":"xian","html":"{lbl.xian}","dur":12,"cls":"amb"},{"t":82,"on":"earth_n3","what":"ramp","dur":3,"from":0,"to":1,"note":"the Ming stations"},{"t":82,"on":"panel","what":"line","line":"ming.stations"},{"t":91,"on":"camera","what":"cam","set":"earth","view":"china","spin":6,"ease":"spin"},{"t":92,"on":"earth_n3","what":"ramp","dur":2,"from":1,"to":0,"note":"the stations go again"},{"t":94.5,"on":"panel","what":"line","line":"connecting.title"},{"t":96,"on":"camera","what":"cam","set":"earth","view":"central","spin":0},{"t":96,"on":"earth_t12","what":"ramp","dur":4,"from":0,"to":1,"note":"the connecting routes"},{"t":96,"on":"earth_t13","what":"ramp","dur":4,"from":0,"to":1},{"t":96,"on":"earth_t14","what":"ramp","dur":4,"from":0,"to":1},{"t":96,"on":"earth_t15","what":"ramp","dur":4,"from":0,"to":1},{"t":96,"on":"earth_t16","what":"ramp","dur":4,"from":0,"to":1},{"t":96,"on":"panel","what":"line","line":"connecting.routes"},{"t":96,"on":"sound","what":"cue","name":"link","set":"earth","at":"samarkand","opt":{"gain":0.35}},{"t":97,"on":"labels","what":"label","set":"earth","at":"samarkand","html":"{lbl.samarkand}","dur":14,"cls":"amb"},{"t":99,"on":"panel","what":"line","line":"connecting.kinds"},{"t":103,"on":"earth_t22","what":"ramp","dur":3,"from":0,"to":1,"note":"their junction links"},{"t":103,"on":"earth_n1","what":"ramp","dur":3,"from":0,"to":1,"note":"their places and passes"},{"t":103,"on":"panel","what":"line","line":"connecting.places"},{"t":109,"on":"panel","what":"line","line":"connecting.status"},{"t":117,"on":"camera","what":"cam","set":"earth","view":"central","spin":10,"ease":"spin"},{"t":120,"on":"earth_t17","what":"ramp","dur":4,"from":0,"to":1,"note":"the regional routes"},{"t":120,"on":"earth_t18","what":"ramp","dur":4,"from":0,"to":1},{"t":120,"on":"earth_t19","what":"ramp","dur":4,"from":0,"to":1},{"t":120,"on":"earth_t21","what":"ramp","dur":4,"from":0,"to":1},{"t":120.5,"on":"panel","what":"line","line":"kml.title"},{"t":122,"on":"earth_n0","what":"ramp","dur":3,"from":0,"to":1,"note":"their named places"},{"t":122,"on":"camera","what":"cam","set":"earth","view":"india","spin":0},{"t":122,"on":"panel","what":"line","line":"kml.routes"},{"t":124,"on":"earth_p0","what":"ramp","dur":2,"from":0,"to":1,"note":"India, Tibet and South-East Asia: its places"},{"t":124,"on":"panel","what":"line","line":"kml.india"},{"t":125,"on":"labels","what":"label","set":"earth","at":"lhasa","html":"{lbl.lhasa}","dur":8,"cls":"amb"},{"t":130,"on":"camera","what":"cam","set":"earth","view":"india","spin":4,"ease":"spin"},{"t":132,"on":"earth_p0","what":"ramp","dur":2,"from":1,"to":0},{"t":133,"on":"camera","what":"cam","set":"earth","view":"nile","spin":0},{"t":134,"on":"earth_p1","what":"ramp","dur":2,"from":0,"to":1,"note":"the Nile, Ethiopia and Sudan: its places"},{"t":134,"on":"panel","what":"line","line":"kml.nile"},{"t":135,"on":"labels","what":"label","set":"earth","at":"meroe","html":"{lbl.meroe}","dur":8,"cls":"amb"},{"t":140,"on":"camera","what":"cam","set":"earth","view":"nile","spin":4,"ease":"spin"},{"t":142,"on":"earth_p1","what":"ramp","dur":2,"from":1,"to":0},{"t":143,"on":"camera","what":"cam","set":"earth","view":"mali","spin":0},{"t":144,"on":"earth_p2","what":"ramp","dur":2,"from":0,"to":1,"note":"Mali and the Sahara: its places"},{"t":144,"on":"panel","what":"line","line":"kml.mali"},{"t":145,"on":"labels","what":"label","set":"earth","at":"timbuktu","html":"{lbl.timbuktu}","dur":7,"cls":"amb"},{"t":150,"on":"camera","what":"cam","set":"earth","view":"mali","spin":4,"ease":"spin"},{"t":150,"on":"earth_p2","what":"ramp","dur":2,"from":1,"to":0},{"t":152.5,"on":"panel","what":"line","line":"network.title"},{"t":154,"on":"camera","what":"cam","set":"earth","view":"whole","spin":-10},{"t":154,"on":"panel","what":"line","line":"network.joined"},{"t":154,"on":"earth_n5","what":"ramp","dur":3,"from":0,"to":1,"note":"the gazetteer places"},{"t":154,"on":"sound","what":"cue","name":"spark","set":"earth","at":"centre","opt":{"gain":0.3}},{"t":158,"on":"panel","what":"line","line":"network.rome"},{"t":159.2,"on":"panel","what":"line","line":"network.orbis"},{"t":160.4,"on":"panel","what":"line","line":"network.caliphate"},{"t":161.6,"on":"panel","what":"line","line":"network.ming"},{"t":162.8,"on":"panel","what":"line","line":"network.connecting"},{"t":164,"on":"panel","what":"line","line":"network.kml"},{"t":174,"on":"camera","what":"cam","set":"earth","view":"whole","spin":12,"ease":"spin"},{"t":176.4,"on":"earth_jt","what":"ramp","dur":0.4,"from":1,"to":0,"note":"the journeys back to their start, while hidden"},{"t":176.5,"on":"panel","what":"line","line":"journeys.title"},{"t":177,"on":"earth_ra","what":"ramp","dur":3,"from":1,"to":0.35,"note":"the routes fade under the journeys"},{"t":177,"on":"earth_n0","what":"ramp","dur":2,"from":1,"to":0,"note":"and the places go"},{"t":177,"on":"earth_n1","what":"ramp","dur":2,"from":1,"to":0},{"t":177,"on":"earth_n2","what":"ramp","dur":2,"from":1,"to":0},{"t":177,"on":"earth_n5","what":"ramp","dur":2,"from":1,"to":0},{"t":177,"on":"earth_j0","what":"ramp","dur":1,"from":0,"to":1,"note":"the journeys shown"},{"t":177,"on":"earth_j1","what":"ramp","dur":1,"from":0,"to":1},{"t":177,"on":"earth_j2","what":"ramp","dur":1,"from":0,"to":1},{"t":178,"on":"camera","what":"cam","set":"earth","view":"med","spin":0},{"t":178,"on":"earth_jt","what":"ramp","dur":24,"from":0,"to":1,"note":"the journeys travelled"},{"t":178,"on":"sound","what":"cue","name":"whoosh","set":"earth","at":"vienna","opt":{"gain":0.35},"note":"they set out"},{"t":178,"on":"panel","what":"line","line":"journeys.theo"},{"t":179,"on":"labels","what":"label","set":"earth","at":"vienna","html":"{lbl.vienna}","dur":10,"cls":"amb"},{"t":182,"on":"panel","what":"line","line":"journeys.rudolf"},{"t":185,"on":"camera","what":"cam","set":"earth","view":"med","spin":0,"ease":"spin"},{"t":186,"on":"panel","what":"line","line":"journeys.odorico"},{"t":189,"on":"camera","what":"cam","set":"earth","view":"whole","spin":0},{"t":196,"on":"labels","what":"label","set":"earth","at":"khanbaliq","html":"{lbl.khanbaliq}","dur":10,"cls":"amb"},{"t":205,"on":"camera","what":"cam","set":"earth","view":"whole","spin":6,"ease":"spin"},{"t":208,"on":"earth_j0","what":"ramp","dur":2,"from":1,"to":0},{"t":208,"on":"earth_j1","what":"ramp","dur":2,"from":1,"to":0},{"t":208,"on":"earth_j2","what":"ramp","dur":2,"from":1,"to":0},{"t":208,"on":"earth_ra","what":"ramp","dur":3,"from":0.35,"to":1},{"t":208,"on":"earth_n0","what":"ramp","dur":3,"from":0,"to":1,"note":"the places back"},{"t":208,"on":"earth_n1","what":"ramp","dur":3,"from":0,"to":1},{"t":208,"on":"earth_n2","what":"ramp","dur":3,"from":0,"to":1},{"t":208,"on":"earth_n5","what":"ramp","dur":3,"from":0,"to":1},{"t":208.5,"on":"panel","what":"line","line":"empires.title"},{"t":210,"on":"camera","what":"cam","set":"earth","view":"whole","spin":-10},{"t":210,"on":"earth_a2","what":"ramp","dur":3,"from":0,"to":1,"note":"the Achaemenid Empire"},{"t":210,"on":"panel","what":"line","line":"empires.achaemenid"},{"t":214,"on":"earth_a1","what":"ramp","dur":3,"from":0,"to":1,"note":"the Han dynasty"},{"t":214,"on":"panel","what":"line","line":"empires.han"},{"t":218,"on":"earth_a0","what":"ramp","dur":3,"from":0,"to":1,"note":"the Mongol Empire"},{"t":218,"on":"panel","what":"line","line":"empires.mongol"},{"t":218,"on":"sound","what":"cue","name":"rise","set":"earth","at":"samarkand","opt":{"gain":0.3}},{"t":225,"on":"camera","what":"cam","set":"earth","view":"whole","spin":8,"ease":"spin"},{"t":228.5,"on":"panel","what":"line","line":"explore.title"},{"t":229,"on":"camera","what":"cam","set":"earth","view":"whole","spin":8},{"t":229.5,"on":"panel","what":"line","line":"explore.what"},{"t":231,"on":"panel","what":"line","line":"explore.go"},{"t":240,"on":"camera","what":"cam","set":"earth","view":"whole","spin":0,"ease":"spin"}],"fp":"efc14bac","narration":{"sync":[[0,0],[240,240]],"ends":{}}};

// ================================================================= TEXT ==
// the story's words by key and language: src/text.json, pasted by the build (tools/engine/SPEC.md, "Translations as data (T1)")
const TEXT = {"langs":["en"],"strings":{"ch.title":{"en":"Afro-Eurasia"},"title.lede":{"en":"Roads, sea lanes, rivers and caravan routes from Rome to Ming China"},"net.rome":{"en":"Roman roads (Itiner-e)"},"net.orbis":{"en":"Roman sea routes and rivers (ORBIS)"},"net.caliphate":{"en":"Caliphate routes (al-Thurayya)"},"net.ming":{"en":"Ming China (Ming Routes 2016)"},"net.connecting":{"en":"Connecting routes"},"net.kml":{"en":"Base Maps KML routes"},"net.junctions":{"en":"Junction links"},"net.links":{"en":"Gap, port and river links"},"title.credits":{"en":"Data: Itiner-e (CC BY 4.0), ORBIS, al-Thurayya, Ming Routes 2016, Base Maps coin exhibition. Relief: Natural Earth."},"tab.scenes":{"en":"Scene"},"tab.routes":{"en":"Routes"},"scene.earth":{"en":"Earth"},"scene.earth.about":{"en":"Afro-Eurasia. Drag to turn it; pick a view."},"x.width":{"en":"Line width"},"x.opacity":{"en":"Route opacity"},"tab.places":{"en":"Places"},"node.kml":{"en":"Named places on KML routes"},"node.connecting":{"en":"Places and passes on connecting routes"},"node.thurayya":{"en":"Thurayya settlements"},"node.ming":{"en":"Ming route stations"},"node.ports":{"en":"Roman sea and river ports"},"node.gazetteer":{"en":"Gazetteer places"},"node.other":{"en":"Other route points"},"x.nsize":{"en":"Place size"},"n.unnamed":{"en":"(unnamed)"},"n.gaz":{"en":"Gazetteer: {0}"},"n.dated":{"en":"dated {0} to {1}"},"n.route1":{"en":"1 route, {0} km"},"n.routes":{"en":"{0} routes, {1} km"},"n.noroute":{"en":"no route"},"tab.overlays":{"en":"Overlays"},"ov.journeys":{"en":"Journeys"},"ov.empires":{"en":"Empires"},"ov.places":{"en":"Reference places"},"ov.travel":{"en":"Travel"},"ov.travelling":{"en":"Travelling…"},"ov.stops":{"en":"Stops:"},"sel.close":{"en":"Close"},"ch.rome":{"en":"Rome"},"ch.caliphate":{"en":"The Caliphate"},"ch.ming":{"en":"Ming China"},"ch.connecting":{"en":"Connecting routes"},"ch.kml":{"en":"Regional routes"},"ch.network":{"en":"One network"},"ch.journeys":{"en":"Journeys"},"ch.empires":{"en":"Empires"},"ch.explore":{"en":"Explore"},"title.intro":{"en":"Six route networks joined into one: {0} route segments, about {1} km. Then three journeys travelled along them, and three empires."},"rome.title":{"en":"Rome"},"rome.main":{"en":"Main roads: {0} segments, {1} km"},"rome.sec":{"en":"Secondary roads: {0} segments, {1} km"},"rome.hyp":{"en":"Itiner-e rates {0} road segments certain, {1} conjectured and {2} hypothetical: the fainter lines."},"rome.orbis":{"en":"Sea routes and rivers (ORBIS)"},"caliphate.title":{"en":"The Caliphate"},"caliphate.routes":{"en":"al-Thurayya's routes: {0} segments, {1} km"},"caliphate.settle":{"en":"{0} settlements along them."},"caliphate.junction":{"en":"{0} junction links join them to the Roman roads"},"ming.title":{"en":"Ming China"},"ming.routes":{"en":"Ming Routes 2016: {0} routes, {1} km"},"ming.stations":{"en":"{0} major and {1} minor routes, with {2} stations along them."},"connecting.title":{"en":"Connecting routes"},"connecting.routes":{"en":"Connecting routes: {0} links, {1} km"},"connecting.places":{"en":"{0} places and passes along them."},"connecting.status":{"en":"Their courses are drawn as straight links: {0} follow attested corridors, {1} are approximate alignments."},"kml.title":{"en":"Regional routes"},"kml.routes":{"en":"Base Maps routes: {0} segments, {1} km"},"kml.india":{"en":"India, Tibet and South-East Asia"},"kml.nile":{"en":"The Nile, Ethiopia and Sudan"},"kml.mali":{"en":"Mali and the trans-Saharan trade"},"kml.places":{"en":"{0} places"},"network.title":{"en":"One network"},"network.joined":{"en":"{0} of {1} places and junctions are joined into one network, with about {2} km of routes:"},"journeys.title":{"en":"Three journeys"},"journeys.theo":{"en":"Theodora & Henry Jasomirgott: {0} km"},"journeys.rudolf":{"en":"Rudolf IV the Founder: {0} km"},"journeys.odorico":{"en":"Odorico of Pordenone: {0} km, as far as China"},"empires.title":{"en":"Empires"},"empires.achaemenid":{"en":"The Achaemenid Empire"},"empires.han":{"en":"The Han dynasty"},"empires.mongol":{"en":"The Mongol Empire"},"explore.title":{"en":"Explore"},"explore.what":{"en":"Switch the networks, places, journeys and empires on and off. Point at a place to read it; click to keep it. Find the shortest route between two places, or light one of the connecting routes."},"explore.go":{"en":"Explore the atlas"},"lbl.rome":{"en":"Rome"},"lbl.constantinople":{"en":"Constantinople"},"lbl.baghdad":{"en":"Baghdad"},"lbl.xian":{"en":"Chang'an (Xi'an)"},"lbl.samarkand":{"en":"Samarkand"},"lbl.lhasa":{"en":"Lhasa"},"lbl.meroe":{"en":"Meroë"},"lbl.timbuktu":{"en":"Timbuktu"},"lbl.vienna":{"en":"Vienna"},"lbl.khanbaliq":{"en":"Khanbaliq (Beijing)"},"rome.ports":{"en":"ORBIS adds {0} sea and river links, {1} km, and {2} ports."},"connecting.kinds":{"en":"Caravan roads, mountain passes, steppe and river routes and the Indian Ocean close the gaps between the networks."},"tab.path":{"en":"Path"},"tab.corr":{"en":"Corridors"},"r.nets":{"en":"Networks"},"x.ovl":{"en":"Hide al-Thurayya routes along Itiner-e roads"},"x.ovlpct":{"en":"Overlap at least"},"x.ovlpct.v":{"en":"{0}% ({1} segments)"},"x.time":{"en":"Time filter"},"x.year":{"en":"Year"},"x.bce":{"en":"{0} BCE"},"x.ce":{"en":"{0} CE"},"x.time.note":{"en":"Only {0} Roman road segments are dated (mostly by milestones). A segment dated after the year, or ending before it, is hidden; undated routes stay."},"p.sea":{"en":"Sea routes"},"p.river":{"en":"Rivers"},"p.hyp":{"en":"Hypothetical roads"},"p.conn":{"en":"Connecting routes"},"p.kml":{"en":"Base Maps KML routes"},"p.title":{"en":"Shortest route"},"p.sub":{"en":"The shortest way in km over every network. Choose two places on the globe (From, then To) or type their names."},"p.sub.xr":{"en":"The shortest way in km over every network. Point at two places on the globe (From, then To), or press an end and type."},"p.from":{"en":"From"},"p.to":{"en":"To"},"p.hint":{"en":"type a place"},"p.search":{"en":"Type a place name"},"p.allow":{"en":"Allow"},"p.go":{"en":"Find route"},"p.swap":{"en":"Swap"},"p.clear":{"en":"Clear"},"p.miss":{"en":"No place called “{0}”."},"p.err.same":{"en":"From and To are the same place."},"p.err.none":{"en":"No connection found with these options."},"p.choose":{"en":"Choose where the route starts."},"p.choose.to":{"en":"Now choose where it ends."},"p.km":{"en":"{0} km"},"p.sum":{"en":"{0} segments: {1}"},"p.share":{"en":"{0} {1} km"},"p.leg.km":{"en":"{0} km"},"p.more":{"en":"{0} more legs"},"kbd.from":{"en":"From where?"},"kbd.to":{"en":"To where?"},"n.links":{"en":"{0} links"},"c.title":{"en":"Connecting routes"},"c.sub":{"en":"{0} routes drawn through attested oases, passes and ports; their alignments are approximate at corridor scale. Press one to light it and fly to it."},"c.all":{"en":"All"},"c.km":{"en":"{0} km"},"c.prev":{"en":"‹ Back"},"c.page":{"en":"{0} / {1}"},"c.next":{"en":"More ›"},"c.sel":{"en":"{0} · {1}"},"c.choose":{"en":"No route lit."},"c.clear":{"en":"Clear"},"sel.from":{"en":"Route from here"},"sel.to":{"en":"Route to here"}}};

// the sets, in the order the build names them (src/build.mjs), written by the build (tools/engine/SPEC.md, "One list of sets")
const SET_ORDER = ['earth'];

//#from e2_scene
//#use head GL
// (SET_ORDER, the sets in the order the story shows them: the build writes it from build.mjs's list, unless the story
// declares its own; tools/engine/SPEC.md, "One list of sets")
// on a small screen held sideways the scene stands back to fit the strip above the panel (resize)
//#use STRIP_FIT FRAME frameOf buildScene buildSet sceneJoin updateSets~2 _vd viewDir narrowK lowK applyCamera _yA keepCamera resize
//#use LV updateLight
// The default scene (tools/engine/defaults/e2_scene.js, its later changes reaching this story) and, after its last //#use
// line, the globe: its options (globeOptions; every option in tools/engine/SPEC.md, "The globe parts"): explore mode's first
// view [lat, lon, height above the surface in radii, tilt, heading], named views [lat, lon, height] (sets/earth.js's View
// control, cam's views) and named places [lat, lon] (the data's: sets/data.js). No grid: the routes are the lines.
const GLOBE = globeOptions({
  explore: [32, 55, 1.6, 0, 0],
  views: { whole: [30, 60, 1.9], med: [38, 18, 0.85], east: [33, 45, 0.85], china: [33, 108, 0.85], central: [40, 70, 0.85], india: [18, 80, 1.0], africa: [10, 20, 1.1],
    nile: [14, 34, 0.9], mali: [16, -2, 0.9] },
  places: AFROEURASIAN_MOBILITY_ATLAS_DATA.places, grid: false,
});

// The globe's surface and its terrain picture: copied from the Roman Roads story (packages/roman-roads/src/engine/e2_scene.js
// and img/relief.jpg, 16 December 2026), so this story keeps its own copy and Roman Roads stays as it is. The picture is
// Natural Earth's, public domain.
// ---- SETTINGS: the terrain picture (tune here) ----------------------------------------------------------------------
// The picture: Natural Earth's "Cross Blended Hypsometric Tints with Shaded Relief and Water" (1:50m, public domain,
// naturalearthdata.com), cut down to 2048 x 1024, equirectangular (longitude -180 at the left edge, north at the top). No
// borders, no labels. Made by the story's tools from the downloaded raster; any picture of that form can take its place.
const RELIEF = {
  file: 'img/relief.jpg',
  light: [0.55, 0.60],   // its brightness: [in shadow, added in full sun] (the relief is shaded in the picture already)
  coast: 0.18,           // the thin bright coastline from the shared land outline (0: none)
  glint: 0.12,           // the sun's glint on the sea (0: none)
  aniso: 4,              // anisotropic filtering: sharper towards the edge of the globe, a little more work for the GPU
};

// The globe's surface, this story's own (the shared globeMaterial left out below: same name, same arguments, so the
// shared globeSet takes it). The relief picture gives land and sea their colours; until it has loaded, the shared flat
// colours show (uHas 0). tex: the shared land outline (the mask), still used for the coast and the sea's glint.
function globeMaterial(tex, o) {
  o = o || globeOptions();
  const g = globeGLSL, u = { uMask: { value: tex }, uMap: { value: null }, uHas: { value: 0 }, uL: { value: new THREE.Vector3(0, 0, 1) } };
  new THREE.TextureLoader().load(pkgUrl(RELIEF.file), t => {
    t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
    t.wrapS = THREE.RepeatWrapping; t.anisotropy = RELIEF.aniso;
    u.uMap.value = t; u.uHas.value = 1;
  }, undefined, e => console.warn('afroeurasian-mobility-atlas: no relief picture', e));
  return new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: `
varying vec2 vUv; varying vec3 vN, vW;
void main() {
  vUv = uv; vN = normalize((modelMatrix * vec4(normal, 0.0)).xyz);
  vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`,
    fragmentShader: `
uniform sampler2D uMask, uMap; uniform float uHas; uniform vec3 uL;
varying vec2 vUv; varying vec3 vN, vW;
void main() {
  float land = smoothstep(0.3, 0.7, texture2D(uMask, vUv).r);
  float mb = texture2D(uMask, vUv, 2.5).r;
  float coast = 1.0 - smoothstep(0.0, 0.26, abs(mb - 0.5));
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW);
  float dif = max(dot(n, uL), 0.0);
  float spec = pow(max(dot(n, normalize(uL + v)), 0.0), 70.0) * (1.0 - land) * ${g(RELIEF.glint)};
  vec3 plain = mix(${g(o.ocean)}, ${g(o.ground)}, land) * (0.30 + 0.95 * dif);
  vec3 pic = texture2D(uMap, vUv).rgb * (${g(RELIEF.light[0])} + ${g(RELIEF.light[1])} * dif);
  vec3 col = mix(plain, pic, uHas) + vec3(spec) + vec3(1.0) * coast * ${g(RELIEF.coast)} * (0.35 + 0.65 * dif);
  col += ${g(o.rim)} * pow(1.0 - max(dot(n, v), 0.0), 3.0) * 0.08;
  gl_FragColor = vec4(col, 1.0);
}`,
  });
}

// the globe's look (the sphere, its land outline, glow, the light over your shoulder, places on it; the surface is the
// story's own, above) and the Earth as a set (globeSet, globePrep: sets/earth.js)
//#use GLOBE_LAND globeOptions globeBytes globeRings globeW globeMask globeTexture globeGLSL atmosphereMaterial
//#use globeSphere globeAtmosphere globeLight globeShows globeXYZ globeLL globeKm
//#use globeSet globePrep
//#from e3_story
// ================================================================== STORY ==
// The story's content: how far back a view stands on a phone, the numbers it quotes and each chapter's words. The rest is
// shared (the group @story-std: tools/engine/SPEC.md, "The standard story and explore mode"); a part it brings that the
// story writes itself is dropped on its line (//#use @story-std -FIT, then const FIT = { ... }). The sets are listed once,
// in build.mjs, which writes SET_ORDER from that list. The chapters and the timed changes are data: timeline.json in this
// folder (src/timeline.json in a package; tools/packages/AUTHORING.md, section 4): each chapter's key, the name on the
// timeline, and where it begins and ends, on story time (seconds), and every event (a set shown, a param ramped, a camera
// waypoint, a label, a panel line, a sound cue). Retime a copy in the studio's lane view and bake it back with
// node tools/engine/bake.mjs <key>. The narration's timing is the timeline's too, its narration (tools/engine/SPEC.md, "The
// narration as data"): the story's own clock until node tools/voice/narrate.mjs <key> writes a synthetic voice's there,
// spoken from each line's data-say (else its words; data-say="" keeps a line silent: tools/voice/README.md, "The script").
// The words are data too: text.json in this folder (src/text.json; tools/engine/SPEC.md, "Translations as data (T1)";
// tools/packages/AUTHORING.md, section 15), each by its key in each of the story's languages ("langs": ["en"]: a language
// more is a column more, every key in it, and the build refuses a key without it), read here by T('<key>', ...values)
// ({0}, {1} ... filled in), a chapter's name by ch.<key>, a label's words by {<key>} in the timeline's label
//#use head
// the story's words by key and language (T1: src/text.json), before the chapters, which are named in the language on show
//#use LANGS langStart LANG T num chName langSwitch storyPanel langRows setLang
// the chapters and the narration's timing, both the timeline's data (src/timeline.json: its chapters and its narration)
//#use TL_KINDS tlNorm tlChapters~2 TLX CH tlNarration storyT narrT T_END chNarrT
//#use DEF_MORE C DEF buildDefaults TR key ramp evalTrack storyState fadeVal ST view fitShift
//#use FIT narrowOf anchorOf API f2 word listOf inkCol swCol
//#use MORPH buildCamera setYaw smoothSeg spinEase storyCam LBL labelEl label~2 sfxSpan buildSetLabels labelText
//#use tlLines tlCheck tlBuild tlRun tlAt tlApply
//#use setLabelAlpha~2 _v labelPos _placed placeLabels curCh updateStoryDOM trackHTML buildTimeline ICON_PLAY ICON_PAUSE
//#use lastTick updateTimeline
// how much further back a view stands on a phone held upright: { set: { view: factor } }
const NARROW = { earth: { default: 1.15 } };
// the globe (tools/packages/AUTHORING.md, section 13, "A globe story"): a label pinned to a place fades as it slips behind
// the Earth (labelFade, which the shared placeLabels and the headset's placeLabelXR ask), and a legend for the panel
// (legendHTML: a swatch and words a line, each at its time: a line of the timeline by its name); the globe's views as the
// camera's (globeToView: cam's views, default GLOBE.explore, europe GLOBE.views'; spin turns the globe by degrees of longitude)
//#use globeToView labelFade legendHTML
// the numbers the story quotes, computed once from the data (sets/data.js), never typed into the text
const FACTS = AFROEURASIAN_MOBILITY_ATLAS_DATA.facts;

// Each chapter's text, a function of the language on show (written again when it changes: the switch, setLang). A line
// carries a name, data-line="<chapter>.<name>": its line event in timeline.json says when it comes in (and, with a dur,
// when it goes; else at its chapter's end, and in the last chapter never). The headset's panel cannot scroll, so no
// chapter shows more than fits at once: parts that take turns in one place (turns), each fading out as the next comes.
function storyHTML() {
  const Q = STORY_NUM, n = num;
  return {
    title: `<h1 data-line="title.title">${esc(XR_TITLE)}</h1>
      <p class="lede" data-line="title.lede">${T('title.lede')}</p>
      <p data-line="title.intro">${T('title.intro', n(FACTS.edges), n(Q.kmAll))}</p>
      <p class="credits" data-line="title.credits">${T('title.credits')}</p>`,
    rome: `<h2 data-line="rome.title">${T('rome.title')}</h2>
      ${legendHTML([[ATLAS_COL('main road'), T('rome.main', n(Q.main.n), n(Q.main.km)), 'rome.main'],
        [ATLAS_COL('secondary road'), T('rome.sec', n(Q.sec.n), n(Q.sec.km)), 'rome.sec']])}
      <p data-line="rome.hyp">${T('rome.hyp', n(Q.cert.Certain), n(Q.cert.Conjectured), n(Q.cert.Hypothetical))}</p>
      ${legendHTML([[ATLAS_COL('coastal'), T('rome.orbis'), 'rome.orbis']])}
      <p data-line="rome.ports">${T('rome.ports', n(Q.orbis.n), n(Q.orbis.km), n(Q.ports))}</p>`,
    caliphate: `<h2 data-line="caliphate.title">${T('caliphate.title')}</h2>
      ${legendHTML([[ATLAS_COL('route'), T('caliphate.routes', n(Q.cal.n), n(Q.cal.km)), 'caliphate.routes']])}
      <p data-line="caliphate.settle">${T('caliphate.settle', n(Q.settle))}</p>
      ${legendHTML([[ATLAS_COL('junction link'), T('caliphate.junction', n(Q.junction)), 'caliphate.junction']])}`,
    ming: `<h2 data-line="ming.title">${T('ming.title')}</h2>
      ${legendHTML([[ATLAS_COL('major route'), T('ming.routes', n(Q.major + Q.minor), n(Q.ming.km)), 'ming.routes']])}
      <p data-line="ming.stations">${T('ming.stations', n(Q.major), n(Q.minor), n(Q.stations))}</p>`,
    connecting: `<h2 data-line="connecting.title">${T('connecting.title')}</h2>
      ${legendHTML([[ATLAS_COL('caravan road'), T('connecting.routes', n(FACTS.netCount.connecting), n(FACTS.netKm.connecting)), 'connecting.routes']])}
      <p data-line="connecting.kinds">${T('connecting.kinds')}</p>
      <p data-line="connecting.places">${T('connecting.places', n(Q.connPlaces))}</p>
      <p data-line="connecting.status">${T('connecting.status', n(Q.attested), n(Q.approx))}</p>`,
    kml: `<h2 data-line="kml.title">${T('kml.title')}</h2>
      ${legendHTML([[ATLAS_COL('KML land route'), T('kml.routes', n(FACTS.netCount.kml), n(FACTS.netKm.kml)), 'kml.routes']])}
      ${legendHTML([[Q.pc[0], `${T('kml.india')}: ${T('kml.places', n(Q.pl[0]))}`, 'kml.india'],
        [Q.pc[1], `${T('kml.nile')}: ${T('kml.places', n(Q.pl[1]))}`, 'kml.nile'],
        [Q.pc[2], `${T('kml.mali')}: ${T('kml.places', n(Q.pl[2]))}`, 'kml.mali']])}`,
    network: `<h2 data-line="network.title">${T('network.title')}</h2>
      <p data-line="network.joined">${T('network.joined', n(FACTS.mainNodes), n(FACTS.nodes), n(Q.kmAll))}</p>
      ${legendHTML([[ATLAS_COL('main road'), T('net.rome'), 'network.rome'], [ATLAS_COL('coastal'), T('net.orbis'), 'network.orbis'],
        [ATLAS_COL('route'), T('net.caliphate'), 'network.caliphate'], [ATLAS_COL('major route'), T('net.ming'), 'network.ming'],
        [ATLAS_COL('caravan road'), T('net.connecting'), 'network.connecting'], [ATLAS_COL('KML land route'), T('net.kml'), 'network.kml']])}`,
    journeys: `<h2 data-line="journeys.title">${T('journeys.title')}</h2>
      ${legendHTML([[Q.jc[1], T('journeys.theo', n(Q.jkm[1])), 'journeys.theo'], [Q.jc[2], T('journeys.rudolf', n(Q.jkm[2])), 'journeys.rudolf'],
        [Q.jc[0], T('journeys.odorico', n(Q.jkm[0])), 'journeys.odorico']])}`,
    empires: `<h2 data-line="empires.title">${T('empires.title')}</h2>
      ${legendHTML([[Q.ac[2], T('empires.achaemenid'), 'empires.achaemenid'], [Q.ac[1], T('empires.han'), 'empires.han'], [Q.ac[0], T('empires.mongol'), 'empires.mongol']])}`,
    explore: `<h2 data-line="explore.title">${T('explore.title')}</h2>
      <p data-line="explore.what">${T('explore.what')}</p>
      <p data-line="explore.go"><button class="btn primary" id="btnGoExplore" type="button">${T('explore.go')}</button></p>`,
  };
}
// a route type's colour (the reference map's), for the legends: each network by its first type's
const ATLAS_COL = k => (AFROEURASIAN_MOBILITY_ATLAS_DATA.styles.find(x => x.key === k) || {}).col;
// the numbers the chapters quote beyond FACTS, worked out once from the data (sets/data.js): route types' segments and
// km (a type by its key), certainty counts, node and place layers' sizes, the journeys' drawn lengths and colours
const STORY_NUM = (() => {
  const D = AFROEURASIAN_MOBILITY_ATLAS_DATA, st = k => D.styles.find(x => x.key === k) || { n: 0, km: 0 };
  const sum = ks => ks.reduce((a, k) => ({ n: a.n + st(k).n, km: a.km + st(k).km }), { n: 0, km: 0 });
  const cc = FACTS.certCount, lay = k => (D.nodeLayers.find(x => x.key === k) || { n: 0 }).n;
  return {
    kmAll: Math.round(FACTS.km / 1000) * 1000,
    main: st('main road'), sec: st('secondary road'), orbis: sum(['coastal', 'overseas', 'ferry', 'upstream', 'downstream']),
    cert: { Certain: cc['rome:Certain'] || 0, Conjectured: cc['rome:Conjectured'] || 0, Hypothetical: cc['rome:Hypothetical'] || 0 },
    ports: lay('ports'), cal: st('route'), settle: lay('thurayya'), junction: st('junction link').n,
    major: st('major route').n, minor: st('minor route').n, ming: sum(['major route', 'minor route', 'unclassified route']), stations: lay('ming'),
    connPlaces: lay('connecting'), attested: cc['connecting:attested corridor'] || 0, approx: cc['connecting:approximate alignment'] || 0,
    pl: D.placeLayers.slice(0, 3).map(x => x.n), pc: D.placeLayers.slice(0, 3).map(x => x.col),
    jkm: D.itins.map(x => x.km), jc: D.itins.map(x => x.col), ac: D.areaLayers.map(x => x.col),
  };
})();
// the story panel's sections from storyHTML() with the language switch (when the story has more than one language), then
// everything timed, built from the data (@story-end). What is worked out from the data rather than placed goes in a function
// storyTimed() of the story's own (hello's pulses along a path, timed from one of the data's ramps by tlAt), and the values
// the data names as "$name" in storyVals(). A story label on a place by name or by number, and a sound cue from a place,
// are the data's
function buildStory() {
//#use panelWrite
//#use cam storyRun
}
//#from e4_explore
// ================================================================ EXPLORE ==
// Explore mode: each scene (a set) with its own controls (the set's controls, as buttons), in one tab. A story adds tabs
// of its own: an entry in TABS and its pane described once in PANES (the page's pane and the headset's both come from it),
// and what it picks as a field of XDEF, which X, the shared state and the panel's signature then take by themselves
// (tools/packages/AUTHORING.md, section 5). The rest is shared: the group @explore-std, last (tools/engine/SPEC.md, "The
// standard story and explore mode"); a story adds to it with functions of its own, exploreMore(tg, c) (what a field's
// param cannot say) and tabPicked(k), and drops a part it writes itself on the group's line (-name: a story with things to
// pick, -pickWith -pickPos -pickText -choosePick; packages/hello)
// the scenes: [set, name, words]; each a set of build.mjs's list. Their words, as the tabs' names, are the story's (text.json:
// scene.<set> and scene.<set>.about, tab.<tab>), named again by the language switch (setLang)
const SCENES = [
  ['earth', T('scene.earth'), T('scene.earth.about')],
];
const TABS = [['scenes', T('tab.scenes')], ['routes', T('tab.routes')], ['places', T('tab.places')], ['overlays', T('tab.overlays')], ['path', T('tab.path')], ['corr', T('tab.corr')]];
// the route types in groups, each group one switch (the reference map's groups; the connectors in two: the junction links
// shown, the gap, port and river links hidden at first, as there): the types' params (earth_t<i>, sets/routes.js) a switch
// sets, each answer made once (the params are read every frame)
const ATLAS_GROUPS = (() => {
  const st = AFROEURASIAN_MOBILITY_ATLAS_DATA.styles, of = f => st.map((x, i) => (f(x) ? i : -1)).filter(i => i >= 0);
  return {
    rome: of(x => x.group === 'Roman roads (Itiner-e)'), orbis: of(x => x.group === 'Sea & rivers (ORBIS)'),
    caliphate: of(x => x.group === 'Caliphate (al-Thurayya)'), ming: of(x => x.group === 'Ming China (Ming Routes 2016)'),
    connecting: of(x => x.group === 'Connecting routes'), kml: of(x => x.group === 'Base Maps KML routes'),
    junctions: of(x => x.group === 'Connectors' && !x.off), links: of(x => x.group === 'Connectors' && x.off),
  };
})();
const D_ATLAS = AFROEURASIAN_MOBILITY_ATLAS_DATA;
// a year as the panes write it (BCE before 1)
const yearText = v => (v < 0 ? T('x.bce', num(-Math.round(v))) : T('x.ce', num(Math.max(1, Math.round(v)))));
// a node of data/nodes.bin (a path's end)
const isNode = i => Number.isInteger(i) && i >= 0 && i < 65536 && (!ATE() || !ATE().nodes || i < ATE().nodes.all);
// a node layer's switch (sets/nodes.js: earth_n<k>, k its place in the data's nodeLayers), each answer made once
const atlasN = k => { const on = { ['earth_n' + k]: 1 }, off = { ['earth_n' + k]: 0 }; return v => (v ? on : off); };
const atlasW = g => { const on = {}, off = {}; for (const i of ATLAS_GROUPS[g]) { on['earth_t' + i] = 1; off['earth_t' + i] = 0; } return v => (v ? on : off); };
// the overlays' names and colours, from the data (the reference map's layer names: data, in its words): the journeys (their
// "Itinerary: " left out), the empires, the place layers (those of the journeys' stops named as journeys)
const ATLAS_OV = (() => {
  const D = AFROEURASIAN_MOBILITY_ATLAS_DATA;
  return {
    j: D.itins.map(x => x.label), jc: D.itins.map(x => x.col), a: D.areaLayers.map(x => x.key), ac: D.areaLayers.map(x => x.col),
    p: D.placeLayers.map(x => x.key.replace(/^Itinerary: /, T('ov.stops') + ' ')), pc: D.placeLayers.map(x => x.col), pn: D.placeLayers.map(x => x.n),
  };
})();
// the shared state beyond the tab, the scene and the sets' controls, each field once (tools/packages/AUTHORING.md, section
// 5): a switch for each group of routes, the lines' width and the routes' opacity; a switch for each node layer (the
// reference map's, in its order, and the other route points; first on or off as there) and the nodes' size
const XDEF = {
  rome: { first: true, kind: 'bool', toggle: () => T('net.rome'), param: atlasW('rome') },
  orbis: { first: true, kind: 'bool', toggle: () => T('net.orbis'), param: atlasW('orbis') },
  caliphate: { first: true, kind: 'bool', toggle: () => T('net.caliphate'), param: atlasW('caliphate') },
  ming: { first: true, kind: 'bool', toggle: () => T('net.ming'), param: atlasW('ming') },
  connecting: { first: true, kind: 'bool', toggle: () => T('net.connecting'), param: atlasW('connecting') },
  kml: { first: true, kind: 'bool', toggle: () => T('net.kml'), param: atlasW('kml') },
  junctions: { first: true, kind: 'bool', toggle: () => T('net.junctions'), param: atlasW('junctions') },
  links: { first: false, kind: 'bool', toggle: () => T('net.links'), param: atlasW('links') },
  width: { first: 1, kind: 'num', num: { label: () => T('x.width'), min: 0.4, max: 4, step: 0.1 }, param: 'earth_w' },
  opacity: { first: 1, kind: 'num', num: { label: () => T('x.opacity'), min: 0.1, max: 1, step: 0.05 }, param: 'earth_ra' },
  // the reference's "hide Thurayya segments duplicating Itiner-e" and its threshold (percent), and the time filter and its
  // year (sets/routes.js: earth_ovl, earth_yon, earth_yr, set in exploreMore from the two pairs)
  ovl: { first: false, kind: 'bool', toggle: () => T('x.ovl') },
  ovlpct: { first: 80, kind: 'num', num: { label: () => T('x.ovlpct'), min: 50, max: 100, step: 5, text: v => T('x.ovlpct.v', Math.round(v), num(D_ATLAS.facts.ovlAtLeast[Math.round(v)] || 0)) } },
  time: { first: false, kind: 'bool', toggle: () => T('x.time') },
  year: { first: 100, kind: 'num', num: { label: () => T('x.year'), min: -600, max: 800, step: 10, text: v => yearText(v) } },
  // the shortest route: its two ends (nodes of data/nodes.bin; -1 an end not chosen) and the five options (sets/paths.js)
  pathEnds: { first: null, kind: 'int[]|null', ok: p => p.length === 2 && p.every(i => i === -1 || isNode(i)), set: (p, ui) => (p ? runPath(p[0], p[1], !!ui) : clearPath(false)) },
  psea: { first: true, kind: 'bool', toggle: () => T('p.sea'), set: v => pathOpt('psea', v) },
  priver: { first: true, kind: 'bool', toggle: () => T('p.river'), set: v => pathOpt('priver', v) },
  phyp: { first: true, kind: 'bool', toggle: () => T('p.hyp'), set: v => pathOpt('phyp', v) },
  pconn: { first: true, kind: 'bool', toggle: () => T('p.conn'), set: v => pathOpt('pconn', v) },
  pkml: { first: true, kind: 'bool', toggle: () => T('p.kml'), set: v => pathOpt('pkml', v) },
  // the connecting route lit (an index into the data's corridors; -1 none)
  corr: { first: -1, kind: 'int', ok: r => r >= -1 && r < D_ATLAS.corridors.length, set: (r, ui) => setCorr(r, !!ui) },
  nkml: { first: true, kind: 'bool', toggle: () => T('node.kml'), param: atlasN(0) },
  nconnecting: { first: true, kind: 'bool', toggle: () => T('node.connecting'), param: atlasN(1) },
  nthurayya: { first: true, kind: 'bool', toggle: () => T('node.thurayya'), param: atlasN(2) },
  nming: { first: false, kind: 'bool', toggle: () => T('node.ming'), param: atlasN(3) },
  nports: { first: false, kind: 'bool', toggle: () => T('node.ports'), param: atlasN(4) },
  ngazetteer: { first: true, kind: 'bool', toggle: () => T('node.gazetteer'), param: atlasN(5) },
  nother: { first: false, kind: 'bool', toggle: () => T('node.other'), param: atlasN(6) },
  nsize: { first: 1, kind: 'num', num: { label: () => T('x.nsize'), min: 0.4, max: 3, step: 0.1 }, param: 'earth_ns' },
  // the overlays (sets/overlays.js), all hidden at first as on the reference map: the three journeys, the three empires,
  // the twelve place layers (each its param earth_<j|a|p><k>, k its place in the data's itins, areaLayers, placeLayers)
  j0: { first: false, kind: 'bool', toggle: () => ATLAS_OV.j[0], param: 'earth_j0' },
  j1: { first: false, kind: 'bool', toggle: () => ATLAS_OV.j[1], param: 'earth_j1' },
  j2: { first: false, kind: 'bool', toggle: () => ATLAS_OV.j[2], param: 'earth_j2' },
  a0: { first: false, kind: 'bool', toggle: () => ATLAS_OV.a[0], param: 'earth_a0' },
  a1: { first: false, kind: 'bool', toggle: () => ATLAS_OV.a[1], param: 'earth_a1' },
  a2: { first: false, kind: 'bool', toggle: () => ATLAS_OV.a[2], param: 'earth_a2' },
  p0: { first: false, kind: 'bool', toggle: () => ATLAS_OV.p[0], param: 'earth_p0' },
  p1: { first: false, kind: 'bool', toggle: () => ATLAS_OV.p[1], param: 'earth_p1' },
  p2: { first: false, kind: 'bool', toggle: () => ATLAS_OV.p[2], param: 'earth_p2' },
  p3: { first: false, kind: 'bool', toggle: () => ATLAS_OV.p[3], param: 'earth_p3' },
  p4: { first: false, kind: 'bool', toggle: () => ATLAS_OV.p[4], param: 'earth_p4' },
  p5: { first: false, kind: 'bool', toggle: () => ATLAS_OV.p[5], param: 'earth_p5' },
  p6: { first: false, kind: 'bool', toggle: () => ATLAS_OV.p[6], param: 'earth_p6' },
  p7: { first: false, kind: 'bool', toggle: () => ATLAS_OV.p[7], param: 'earth_p7' },
  p8: { first: false, kind: 'bool', toggle: () => ATLAS_OV.p[8], param: 'earth_p8' },
  p9: { first: false, kind: 'bool', toggle: () => ATLAS_OV.p[9], param: 'earth_p9' },
  p10: { first: false, kind: 'bool', toggle: () => ATLAS_OV.p[10], param: 'earth_p10' },
  p11: { first: false, kind: 'bool', toggle: () => ATLAS_OV.p[11], param: 'earth_p11' },
};
// the shape of the shared state (FORMAT is the app's: a package that changes its state's shape raises it, and a room's
// state of another v is ignored; the build records the shape in src/shape.json and refuses a changed shape under the same v)
const COLLAB_V = 1;
// each tab's pane described once, a list of rows, from which the page's pane and the headset's are both drawn: the Scene
// tab (the shared rows: the scene's words and its View control; the language switch where there are several), the Routes
// tab (a switch for each group of routes, then the two sliders), the Places tab (a switch for each node layer, then their
// size), the Overlays tab (the journeys, the empires and the place layers, each as chips, and the journeys' Travel
// button); the tabs but the Scene's begin with what is selected (selRows), its words and a button to close it
// the networks' switches as chips (each lit while on, a dot of the group's colour), so the Routes tab keeps room on the
// headset's panel for the overlap and time rows
const NET_CHIPS = [['rome', 0], ['orbis', 4], ['caliphate', 3], ['ming', 9], ['connecting', 12], ['kml', 17], ['junctions', 20], ['links', 24]];
const netChips = () => NET_CHIPS.map(([n, t]) => ({ id: 'toggle:' + n, label: TOGGLE[n], on: !!X[n], col: AFROEURASIAN_MOBILITY_ATLAS_DATA.styles[t].col, act: () => xToggle(n) }));
const ovChips = (k, n, names, cols) => names.slice(0, n).map((name, i) => ({ id: 'ov' + k + ':' + i, label: name, on: !!X[k + i], col: cols[i], act: () => xToggle(k + i) }));
const PANES = {
  scenes: () => [...sceneRows(), ...langRows()],
  routes: () => [
    ...selRows(), { head: T('r.nets'), chips: netChips },
    { field: 'ovl' }, { field: 'ovlpct', when: () => X.ovl },
    { field: 'time' }, { field: 'year', when: () => X.time }, { note: T('x.time.note', num(D_ATLAS.facts.datedEdges)), when: () => X.time, room: 300 },
    { field: 'width' }, { field: 'opacity' },
  ],
  places: () => [
    ...selRows(), { field: 'nkml' }, { field: 'nconnecting' }, { field: 'nthurayya' }, { field: 'nming' }, { field: 'nports' }, { field: 'ngazetteer' },
    { field: 'nother' }, { field: 'nsize' },
  ],
  overlays: () => [
    ...selRows(),
    { head: T('ov.journeys'), chips: () => [...ovChips('j', 3, ATLAS_OV.j, ATLAS_OV.jc),
      { id: 'travel', label: TRAVEL.t0 >= 0 ? T('ov.travelling') : T('ov.travel'), on: TRAVEL.t0 >= 0, act: atlasTravel }] },
    { head: T('ov.empires'), chips: () => ovChips('a', 3, ATLAS_OV.a, ATLAS_OV.ac) },
    { head: T('ov.places'), chips: () => ovChips('p', 12, ATLAS_OV.p, ATLAS_OV.pc) },
  ],
  // the shortest route (its ends, the options, examples, the path found and its legs: the functions further down)
  path: () => {
    const [s, t] = X.pathEnds || [-1, -1], res = PATH.res, P = APATH();
    const rows = [
      { title: T('p.title') },
      { sub: { page: T('p.sub'), xr: T('p.sub.xr') }, lines: 3, gap: 14 },
      { ends: [['pf', T('p.from'), 'from', s], ['pt', T('p.to'), 'to', t]].map(([id, label, k, v]) => ({ id, label, hint: T('p.hint'),
        value: () => (v >= 0 ? nodeName(v) : ''), show: () => (v >= 0 ? nodeName(v) : ''), on: () => PATH.pick === k,
        act: () => { PATH.pick = k; XR.kbd.open = true; XR.kbd.q = ''; renderAll(); },
        pick: (i, text) => { const n = i !== null && i !== undefined ? i : findNode(text); if (n >= 0) setEnd(n, k); else { PATH.miss = text; renderAll(); } } })) },
      { search: T('p.search'), only: 'xr' },
      { head: T('p.allow'), chips: () => PATH_KEYS.map(n => ({ id: 'toggle:' + n, label: TOGGLE[n], on: !!X[n], act: () => xToggle(n) })) },
      { chips: [{ id: 'pgo', label: T('p.go'), act: () => { const a = $('#pf'), b = $('#pt'); runPath(a ? findNode(a.value) : s, b ? findNode(b.value) : t); } },
        { id: 'pswap', label: T('p.swap'), act: () => runPath(t, s) }, { id: 'pclear', label: T('p.clear'), act: () => clearPath(true) }], only: 'page' },
      { chips: PATH_EX.filter(([a, b]) => findNode(a) >= 0 && findNode(b) >= 0).map(([a, b], k) => ({ id: 'pex:' + k, label: a + ' → ' + b, act: () => runPath(findNode(a), findNode(b)) })), only: 'page', gap: 18 },
      // (the headset: Swap and Clear with the examples, one flow, so the legs keep room)
      { chips: [{ id: 'pswap', label: T('p.swap'), act: () => runPath(t, s) }, { id: 'pclear', label: T('p.clear'), act: () => clearPath(true) }]
        .concat(PATH_EX.filter(([a, b]) => findNode(a) >= 0 && findNode(b) >= 0).map(([a, b], k) => ({ id: 'pex:' + k, label: a + ' → ' + b, act: () => runPath(findNode(a), findNode(b)) }))), only: 'xr', gap: 14 },
    ];
    if (PATH.miss) rows.push({ sub: T('p.miss', PATH.miss), px: 24 });
    if (PATH.err) rows.push({ sub: T(PATH.err), px: 24 });
    else if (!res) rows.push({ sub: T(s >= 0 ? 'p.choose.to' : 'p.choose'), px: 24 });
    else if (P) {
      const legs = pathLegs(res), by = new Map();
      res.links.forEach(l => { const g = D_ATLAS.styles[P.linkType(l)].label; by.set(g, (by.get(g) || 0) + P.linkKm(l)); });
      const share = [...by.entries()].filter(([, km]) => km > 0.5).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([g, km]) => T('p.share', g, num(Math.round(km)))).join(', ');
      rows.push({ big: T('p.km', num(Math.round(res.km))), col: '#ffd400' },
        { sub: T('p.sum', num(res.links.length), share), lines: 4 },
        { list: legs.map((g, k) => ({ n: k + 1, name: g.name, line: g.g, note: T('p.leg.km', num(Math.round(g.km))) })),
          look: 'hops', col: 'amber', max: { page: 40, xr: 5 }, more: n => T('p.more', n) });
    }
    return rows;
  },
  // the connecting routes, a page at a time in the headset (CORR), all on the page; a region's alone
  corr: () => {
    const all = corrShown(), pages = Math.max(1, Math.ceil(all.length / CORR.per)), pg = Math.min(CORR.page, pages - 1), C = D_ATLAS.corridors;
    const page = all.slice(pg * CORR.per, pg * CORR.per + CORR.per), sel = X.corr >= 0 ? C[X.corr] : null;
    const turn = d => { CORR.page = clamp(pg + d, 0, pages - 1); renderAll(); };
    return [
      { title: T('c.title') },
      { sub: T('c.sub', C.length), lines: 3, gap: 10 },
      { chips: () => [{ id: 'creg:', label: T('c.all'), on: !CORR.region, act: () => { CORR.region = ''; CORR.page = 0; renderAll(); } }]
        .concat(CORR_REGIONS.map(g => ({ id: 'creg:' + g, label: g, on: CORR.region === g, act: () => { CORR.region = CORR.region === g ? '' : g; CORR.page = 0; renderAll(); } }))), px: 20, h: 44 },
      { list: () => page.map(k => ({ id: 'corr:' + k, name: C[k].name, note: T('c.km', num(C[k].km)), small: `${C[k].region} · ${C[k].mode} · ${C[k].period}`, sw: PATHS.corr, on: X.corr === k,
        act: () => setCorr(X.corr === k ? -1 : k, true) })), look: 'legend', only: 'xr' },
      { list: () => all.map(k => ({ id: 'corr:' + k, name: C[k].name, note: T('c.km', num(C[k].km)), small: `${C[k].region} · ${C[k].mode} · ${C[k].period}`, sw: PATHS.corr, on: X.corr === k,
        act: () => setCorr(X.corr === k ? -1 : k, true) })), look: 'legend', only: 'page' },
      { chips: [{ id: 'cprev', label: T('c.prev'), act: () => turn(-1) }, { id: 'cpage', label: T('c.page', pg + 1, pages), act: () => {} }, { id: 'cnext', label: T('c.next'), act: () => turn(1) }], only: 'xr', when: () => pages > 1 },
      { sub: sel ? T('c.sel', sel.conf, sel.period) : T('c.choose'), lines: 2 },
      { chips: [{ id: 'cclear', label: T('c.clear'), act: () => setCorr(-1, true) }], when: () => X.corr >= 0 },
    ];
  },
};
// ---- the journeys travelled: Travel draws the journeys on show (all three, if none is) from their start, OVER.travelS
// seconds; earth_jt jumps (STEP) rather than easing back to the start
const TRAVEL = { t0: -1 };
function atlasTravel() {
  if (!X.j0 && !X.j1 && !X.j2) { xSet('j0', true); xSet('j1', true); xSet('j2', true); }
  TRAVEL.t0 = performance.now();
  sfxAct('whoosh', null, null);
  renderAll();
}
// (the overlap's threshold and the filter's year jump to a slider's value: the switches fade them in and out)
const STEP = new Set(['earth_jt', 'earth_ovl', 'earth_yr']);
// explore's own each frame: the journeys' progress, and the selection's label gone once the story plays again
let ATLAS_WRAP = false;
function exploreMore(tg) {
  if (!ATLAS_WRAP) {
    ATLAS_WRAP = true;
    const f = APP.enterStory;
    APP.enterStory = function (...args) { atlasSelect(null); return f.apply(APP, args); };
    window.addEventListener('keydown', ev => { if (ev.key === 'Escape' && ASEL.p && APP.mode === 'explore') atlasSelect(null); });
    // (a shared room's path or connecting route, or one chosen before the data was there, drawn now)
    if (X.pathEnds) runPath(X.pathEnds[0], X.pathEnds[1], false);
    if (X.corr >= 0) setCorr(X.corr, false);
  }
  // the overlap switch and the time filter (sets/routes.js), the path and the connecting route (sets/paths.js): the other
  // routes dimmed under them while their tab shows
  tg.earth_ovlon = X.ovl ? 1 : 0; tg.earth_ovl = X.ovlpct / 100; tg.earth_yon = X.time ? 1 : 0; tg.earth_yr = X.year;
  const hasP = !!(X.pathEnds), hasC = X.corr >= 0;
  tg.earth_path = hasP ? 1 : 0; tg.earth_pathp = PATH.res ? 1 : 0; tg.earth_corr = hasC ? 1 : 0;
  tg.earth_dim = (X.tab === 'path' && PATH.res) || (X.tab === 'corr' && hasC) ? 0.4 : 1;
  if (TRAVEL.t0 >= 0) {
    const f = (performance.now() - TRAVEL.t0) / (OVER.travelS * 1000);
    if (f >= 1) { TRAVEL.t0 = -1; tg.earth_jt = 1; renderAll(); } else tg.earth_jt = f;
  }
}
// ---- the shortest route (sets/paths.js): its ends shared (X.pathEnds), the rest each person's own: the path found, why
// none, which end a pick sets next, a name typed that matched nothing ------------------------------------------------------
const PATH = { res: null, err: null, pick: 'from', miss: null };
const PATH_KEYS = ['psea', 'priver', 'phyp', 'pconn', 'pkml'];
const pathAllow = () => { let m = 0; for (let b = 0; b < PATH_KEYS.length; b++) if (X[PATH_KEYS[b]]) m |= 1 << b; return m; };
const APATH = () => (ATE() ? ATE().paths : null);
// a node's names: its own, else its first gazetteer name (a junction without either: unnamed)
function nodeName(i) {
  const e = ATE(), j = e && i >= 0 ? e.nodes.shownOf(i) : -1;
  if (j < 0) return i >= 0 ? T('n.unnamed') : '';
  const [n, g] = e.nodes.names(j);
  return n || (g ? g.split('; ')[0] : '') || T('n.unnamed');
}
// an end chosen (a node picked, typed or a name's best): From, then To; a pick after a whole path starts a new one
// (which: the end typed into, kept as it is); the Path tab comes up
function setEnd(i, which) {
  const [s, t] = X.pathEnds || [-1, -1], w = which || (s >= 0 && t >= 0 ? 'new' : PATH.pick);
  PATH.miss = null;
  sfxAct('pick', null, null);
  if (w === 'new') runPath(i, -1);
  else if (w === 'from') { PATH.pick = 'to'; runPath(i, t === i ? -1 : t); } else runPath(s, i);
  if (X.tab !== 'path') pickTab('path');
}
// the shortest path from s to t (-1: an end not chosen) with the options on; ui: by hand here (flies the camera to it)
function runPath(s, t, ui = true) {
  const P = APATH();
  s = isNode(s) ? s : -1; t = isNode(t) ? t : -1;
  X.pathEnds = s < 0 && t < 0 ? null : [s, t];
  PATH.err = null; PATH.res = null;
  if (P && s >= 0 && t >= 0) {
    if (s === t) PATH.err = 'p.err.same';
    else { PATH.res = P.shortest(s, t, pathAllow()); if (!PATH.res) PATH.err = 'p.err.none'; }
  }
  if (s >= 0 && t < 0) PATH.pick = 'to';
  if (P) { P.setPath(PATH.res); P.setEnds(s, t); }
  XS.earth_pathp = 0;   // (drawn again from its start)
  if (PATH.res && ui) { sfxAct('grow', null, null, { dur: 1.6, pitch: 0.8 }); flyToNodes(PATH.res.nodes); }
  renderAll();
}
function clearPath(ui) {
  X.pathEnds = null; PATH.res = null; PATH.err = null; PATH.miss = null; PATH.pick = 'from';
  const P = APATH(); if (P) { P.setPath(null); P.setEnds(-1, -1); }
  if (ui !== false) renderAll();
}
// an option turned (a field's setter: by hand or from a room): the path found again with it
function pathOpt(n, v) { X[n] = v; if (X.pathEnds) runPath(X.pathEnds[0], X.pathEnds[1], false); else renderAll(); }
// the path's legs: its links run together while they keep their network (the style table's group; a connector, a short
// link between two networks, taken into the leg it joins), each named from its first to its last named place on the way
function pathLegs(res) {
  const P = APATH(), out = [], named = i => { const e = ATE(), j = e.nodes.shownOf(i); return j >= 0 && (e.nodes.names(j)[0] || e.nodes.names(j)[1]) ? nodeName(i) : ''; };
  res.links.forEach((l, k) => {
    const ty = P.linkType(l), km = P.linkKm(l), last = out[out.length - 1], gr = D_ATLAS.styles[ty].group;
    if (last && (last.g === gr || gr === 'Connectors' || last.g === 'Connectors')) { if (last.g === 'Connectors') { last.g = gr; last.t = ty; } last.km += km; last.b = res.nodes[k + 1]; const n = named(res.nodes[k + 1]); if (n) last.nb = n; }
    else out.push({ t: ty, g: gr, km, a: res.nodes[k], b: res.nodes[k + 1], na: named(res.nodes[k]), nb: named(res.nodes[k + 1]) });
  });
  // (a leg without a named place of its own, most of the Roman roads': from the last named place before it to the first
  // after it on the path)
  const nm = res.nodes.map(named), ix = new Map(res.nodes.map((i, k) => [i, k]));
  for (const g of out) {
    let a = g.na, b = g.nb;
    if (!a) for (let k = ix.get(g.a); k >= 0 && !a; k--) a = nm[k];
    if (!b) for (let k = ix.get(g.b); k < nm.length && !b; k++) b = nm[k];
    g.name = a && b && a !== b ? a + ' – ' + b : a || b || T('n.unnamed');
  }
  return out;
}
// the camera to a set of points (nodes of data/nodes.bin, or [lat, lon] pairs): their middle, high enough to hold them
const _ll = [0, 0];
function flyToLL(pts, low = 0.15) {
  const v = [0, 0, 0], u = [];
  for (const [la0, lo0] of pts) { const la = la0 * Math.PI / 180, lo = lo0 * Math.PI / 180; const p = [Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la)]; u.push(p); v[0] += p[0]; v[1] += p[1]; v[2] += p[2]; }
  const L = Math.hypot(v[0], v[1], v[2]) || 1, lat = Math.asin(v[2] / L) * 180 / Math.PI, lon = Math.atan2(v[1], v[0]) * 180 / Math.PI;
  let far = 0;
  for (const p of u) far = Math.max(far, Math.acos(clamp((p[0] * v[0] + p[1] * v[1] + p[2] * v[2]) / L, -1, 1)));
  flyTo(globeToView([clamp(lat, -70, 75), lon, clamp(far * 2.6, low, 1.9)]));
}
function flyToNodes(ns) { const e = ATE(); if (e) flyToLL(ns.map(i => e.nodes.ll(i, [0, 0]).slice())); }
// example routes (each name's best-joined node; a name not in the data is left out)
const PATH_EX = [['Rome', 'Guangzhou'], ['Constantinople', 'Karakorum'], ['Venice', 'Calicut (Kozhikode)'], ['Alexandria', 'Timbuktu']];
// ---- names: search, suggestions, the best node of a name (each shown node's own name and gazetteer names) ----------------
const fold = q => String(q).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
let NAMEIX = null;
// each name once, at its best-joined node (most links): [folded, node, the name as written], the best-joined first
function nameIndex() {
  if (NAMEIX) return NAMEIX;
  const e = ATE();
  if (!e || !e.nodes || !e.paths) return [];
  const best = new Map(), deg = e.paths.degree;
  for (let j = 0; j < e.nodes.count; j++) {
    const i = e.nodes.nodeOf(j), [n, g] = e.nodes.names(j);
    for (const w of [n].concat(g ? g.split('; ') : [])) {
      if (!w) continue;
      const k = fold(w), b = best.get(k);
      if (!b || deg(i) > deg(b[0])) best.set(k, [i, w]);
    }
  }
  NAMEIX = [...best.entries()].map(([k, [i, w]]) => [k, i, w]).sort((a, b) => deg(b[1]) - deg(a[1]));
  return NAMEIX;
}
// the shared search's hooks (attachSuggest on the page, drawKeyboard in the headset): matches(q, limit) the names starting
// with q first, then a word in them starting with it, then any that hold it; searchItem(i) [name, what it is, where]
function matches(q, limit) {
  const f = fold(q);
  if (!f) return [];
  const a = [], b = [], c = [], seen = new Set();
  for (const [n, i] of nameIndex()) {
    if (seen.has(i)) continue;
    const k = n.indexOf(f);
    if (k === 0) { a.push(i); seen.add(i); if (a.length >= limit) break; } else if (k > 0) { (/[\s(/-]/.test(n[k - 1]) ? b : c).push(i); seen.add(i); }
  }
  return a.concat(b, c).slice(0, limit);
}
const latlon = i => { const p = ATE().nodes.ll(i, _ll); return `${Math.abs(p[0]).toFixed(1)}° ${p[0] >= 0 ? 'N' : 'S'}, ${Math.abs(p[1]).toFixed(1)}° ${p[1] >= 0 ? 'E' : 'W'}`; };
const searchItem = i => [nodeName(i), T('n.links', APATH() ? APATH().degree(i) : 0), latlon(i)];
// a name typed (exactly, else its first suggestion) as a node; -1 for none
function findNode(text) {
  const f = fold(text || '');
  if (!f) return -1;
  const ex = nameIndex().find(([n]) => n === f), m = ex ? [ex[1]] : matches(text, 1);
  return m.length ? m[0] : -1;
}
// the headset's keyboard (the Path tab's search row): its words, and what a pick does (the end that is next)
const KBD = { noun: 'place', hint: () => T(PATH.pick === 'from' ? 'kbd.from' : 'kbd.to'), space: true, digits: false };
function searchPick(i, text) {
  const n = i !== null && i !== undefined ? i : findNode(text);
  if (n >= 0) setEnd(n); else { PATH.miss = text; renderAll(); }
}
//#use searchBox attachSuggest
// ---- the connecting routes (the data's corridors: the reference's list of the synthetic connecting routes): a page of
// them at a time, a region's alone or all; one pressed is lit (sets/paths.js) and the camera flies to it -----------------
const CORR = { page: 0, region: '', per: 7 };
const CORR_REGIONS = [...new Set(D_ATLAS.corridors.map(c => c.region.split(' / ')[0]))].sort();
const corrShown = () => D_ATLAS.corridors.map((c, k) => k).filter(k => !CORR.region || D_ATLAS.corridors[k].region.split(' / ')[0] === CORR.region);
function setCorr(r, ui) {
  X.corr = r;
  const P = APATH(); if (P) P.setCorridor(r);
  if (r >= 0 && ui) {
    sfxAct('pick', null, null);
    const e = ATE(), ends = [];
    if (P && e) for (const l of P.corridor(r)) { const N = e.atlas.nets[l >> 16], k = l & 65535; ends.push(e.nodes.ll(N.u[k], [0, 0]).slice(), e.nodes.ll(N.v[k], [0, 0]).slice()); }
    if (ends.length) flyToLL(ends, 0.5);
  }
  renderAll();
}
// ---- picking: a node (sets/nodes.js) or a reference place (sets/overlays.js) pointed at, page or headset, the nearer
// to the ray of the two, and its tip; a press selects it: its tip pinned as a label, a ring around it and its words at the
// top of the tabs, until it is closed (the tabs' Close, a press on it again or on the bare globe, Esc on the page) -------
const ATE = () => GL.sets.earth || null;
const pickOf = p => { const e = ATE(); return !p || !e ? null : p.pl !== undefined ? e.over : e.nodes; };
const pickIx = p => (p.pl !== undefined ? p.pl : p.j);
function pickWith(rc) {
  const e = ATE();
  if (APP.mode !== 'explore' || X.scene !== 'earth' || !e || !e.nodes) return null;
  const j = e.nodes.pick(rc), sj = ATLAS_PICK.s, q = e.over.pick(rc), sq = ATLAS_PICK.s;
  if (q >= 0 && (j < 0 || sq < sj)) return { pl: q };
  return j >= 0 ? { j } : null;
}
const _pk = [0, 0, 0];
const pickPos = p => (pickOf(p) ? pickOf(p).pickPos(pickIx(p), _pk) : null);
const pickText = p => (pickOf(p) ? pickOf(p).text(pickIx(p)) : ['', '']);
function choosePick(p) {
  if (APP.mode !== 'explore') return;
  XR.kbd.open = false;
  if (p && p.j !== undefined && X.tab === 'path' && ATE()) { setEnd(ATE().nodes.nodeOf(p.j)); return; }
  const same = p && ASEL.p && (p.j === ASEL.p.j && p.pl === ASEL.p.pl);
  atlasSelect(same ? null : p);
  if (p && !same) sfxAct('pick', null, null);
}
// the selection: what is selected (a pick, or null), its key (for the headset's panel), its label (LBL.extra) and words
const ASEL = { p: null, key: '', L: null, txt: null };
function atlasSelect(p) {
  const e = ATE();
  if (ASEL.L) { const k = LBL.extra.indexOf(ASEL.L); if (k >= 0) LBL.extra.splice(k, 1); ASEL.L.el.remove(); dropSprite(ASEL.L); ASEL.L = null; }
  ASEL.p = p || null; ASEL.txt = null; ASEL.key = p ? (p.pl !== undefined ? 'p' + p.pl : 'n' + p.j) : '';
  if (!p || !e) { if (e && e.mark) e.mark.off(); renderAll(); return; }
  const src = pickOf(p), i = pickIx(p), [b, r] = src.text(i), at = src.pickPos(i, [0, 0, 0]), s = e.globe.group.scale.x || 1;
  ASEL.txt = [b, r];
  const el = labelEl(`<b>${esc(b)}</b>${esc(r)}`, 'cyn');
  ASEL.L = { kind: 'extra', el, set: 'earth', at: () => at, o: -1, keep: true, cull: false, len: el.textContent.length, txt: [b, r, 'cyn'] };
  LBL.extra.push(ASEL.L);
  e.mark.at(at[0] / s, at[1] / s, at[2] / s, src.radius(i));
  renderAll();
}
// the selection's rows at the top of a tab: its name, its words and Close
const selRows = () => (ASEL.txt ? [
  { title: ASEL.txt[0], col: '#46d9ff' }, { sub: ASEL.txt[1] },
  { chips: [{ id: 'selclose', label: T('sel.close'), act: () => atlasSelect(null) }].concat(ASEL.p && ASEL.p.j !== undefined ? [
    { id: 'selfrom', label: T('sel.from'), act: () => { const i = ATE().nodes.nodeOf(ASEL.p.j); atlasSelect(null); setEnd(i, 'from'); } },
    { id: 'selto', label: T('sel.to'), act: () => { const i = ATE().nodes.nodeOf(ASEL.p.j); atlasSelect(null); setEnd(i, X.pathEnds && X.pathEnds[0] >= 0 ? 'to' : 'from'); } }] : []) },
] : []);
// what the headset's panel shows beyond X (sigMainXS: drawn again when it changes): the selection, the Travel button
const _sxs = ['', 0, '', 0, '', ''];
function sigMainXS() {
  _sxs[0] = ASEL.key; _sxs[1] = TRAVEL.t0 >= 0 ? 1 : 0; _sxs[2] = PATH.pick + (PATH.err || '') + (PATH.miss || '') + (PATH.res ? PATH.res.links.length : 0);
  _sxs[3] = CORR.page; _sxs[4] = CORR.region; _sxs[5] = XR.kbd && XR.kbd.open ? XR.kbd.q : '';
  return _sxs;
}
// what a pick reads beyond the ray: the node and place layers shown and the nodes' size (a headset's still ray tested
// again when they change)
function pickSig(out) {
  out.push(X.scene, X.nkml, X.nconnecting, X.nthurayya, X.nming, X.nports, X.ngazetteer, X.nother, X.nsize);
  for (let k = 0; k < PKEYS.length; k++) out.push(X[PKEYS[k]]);
}
const PKEYS = ['p0', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9', 'p10', 'p11'];
// the pane rows this story writes beyond @explore-std's: a list (the path's legs, the connecting routes), the path's ends
//#use itemAttrs listHtml endsHtml
//#use SCENE_SHORT ctlsOf ctlShown~2 XKEYS xFirst X XS orbit ctlValue ctlOf CAM_ALIAS camFor viewCam viewIs~2 api NEXT
// each control described once (F4): a field's slider, switch and param, from XDEF
//#use xOf xCtl NUM TOGGLE sOf vOf numOf xSet setNum syncNums xToggle xParams
//#use exploreTargets~2 exploreStep pushState openScene setCtl ctlSound showView flyTo orbitStep flyNear sceneCtl
//#use collabView collabSetView xOk~2 xApply collabState collabApply
//#use chip cap buildExplore setTurn showTab pickTab renderAll sceneRows
//#use PANE_ACT paneWords paneRows~2 ctlRow paneItems paneCtl paneKey renderPane renderPanes paneClick paneInput paneEnter updateExtraLabels
//#use _rc pickAt bindCanvas
//#from e5_xr
//#use WEBXR XR _xd _xq2 _xa _xX xrPlace xrPlaceLife xrCap xrRecenterAsk xrRecenter xrLifeHome xrLabelMode xrCardMode
//#use xrFreeOn xrSig xrWalking xrPanels xrRoomOnly xrAway _xrNoWalk xrIdle compileLate xrWarm xrCards xrAllHere xrCaption _fq yawOf
//#use xrQ xrSceneRot xrPanelPose xrRigTurn xrFace xrSettings LBL_STYLE labelWords labelPaint labelTex labelRedraw
//#use labelSprite labelSign dropSprite hideLabelXR placeLabelXR xrLabelH xrTip _prc pickMemo pickRay xrController xrLetGo buzz
//#use rayAngles startDrag dragGlobe xrPress xrPressScene xrRelease xrReleaseScene xrGrab xrGrabScene _gq carry
//#use xrCarryScene xrResize xrPoint xrBallHit xrSceneHit xrDrag xrSticks _xUp xrBegin xrPosed xrPointed xrUpdate
//#use xrExtraAlpha xrClickPick xrMinD xrZoom xrMsg xrStart xrOnReset xrEnterScene xrOnEnter xrStars XR_AWAY_MS
//#use xrVisibility xrFreshStart xrAdopt xrEnded xrOnEnd xrSetup
// the shell's Stories screen and the sticks on a carried scene or panel (v270)
//#use XR_HOME xrHomeOK xrHome steers stkCarry trigOnly trigFree holdStick HS holdSticks HOLD holdDz holdTrig holdInit OWN_ORDER ownNear ownUp ownFacing ownTurn ownIdx
// (the parts the rows of PANES draw with, added by the build: tools/engine/SPEC.md, "The row parts the build adds")
//#use xrPickSuggestion
//#from e6_panels
//#use head VC vfont cssColor rr wrapLines textBlock fitText fitTitle vButton swatch makePanel panelDepth panelTick
//#use panelPaint FADE FADECV panelFade panelSend panelPatch
//#use sigMain
//#use sigMainS
// explore mode in the main panel's signature: everything its panes show (drawn again only when this changes): the tab,
// the scene, the controls and XDEF's fields, and sigMainXS()'s terms where the story declares it
//#use sigMainX
// the parts' settings: the station's story and the panel's title, story.json's (XR_HERE, XR_TITLE), a point's lines
// at most and its colour on the headset's panel (XR_STEP_LINES 4, XR_STEP_COL amber), each chip in its own font
// (FLOW_BOLD); a story with its own value writes that const here and takes the name off this line
//#use XR_HERE XR_TITLE XR_STEP_LINES FLOW_BOLD xrLandingClose drawStoriesPane
//#use xrHint drawMain
// under the story the line and the hint, and with more than one language the language switch (T1)
//#use drawMainFoot

//#use STY storyOpacity FADEB drawStoryPane drawStoryEl
//#use drawExplorePane
// explore mode's pane for each tab (drawExplorePane): the panes described once (PANES, in e4_explore.js), drawn as the
// page's (drawPane)
//#use drawTabPane drawPane flow head~2 vSlider stats

//#use sigFoot drawFoot drawFootX
// (the parts the rows of PANES draw with, added by the build: tools/engine/SPEC.md, "The row parts the build adds")
//#use numRow searchField KROWS drawKeyboard drawList drawEnds
//#from e7_app
//#use AUD
// ------------------------------------------------------------- narration --
// Captions only, unless the package has a recording, audio/narration.mp3 (the narration's timing matches the story to it:
// src/timeline.json's narration since F6, which tools/voice/narrate.mjs writes with the recording; NARRATION_SYNC in
// e3_story.js before): it plays once the index lists it, and without one no request for it is made. (T1) A recording a
// language: audio/narration.mp3 for the first, audio/narration-<language>.mp3 for another (the first's where it has none),
// changed with the language (audioLang)
//#use narrationName narrationFile~2 hasNarration~2 audioInit~2 audioLang
//#use audioSync audioFollow audioLabel audioToggle SLIDE slidesOn slideStop slideVoice slideStep slideTail slideSound
//#use slideNext slideToggle slideSig slideDOM SFXQ sfxCue sfxHold sfxN _sfv sfxWhere sfxPlay sfxHidden sfxAct sfxStep
//#use sfxPos
// ================================================================== APP ==
const APP = {
  mode: 'story', t: 0, playing: true,
  seek(t) { this.t = clamp(t, 0, T_END - 0.01); if (this.mode !== 'story') this.enterStory(this.t); },
  togglePlay() { if (this.mode !== 'story') return; if (this.t >= T_END - 0.05) this.t = 0; this.playing = !this.playing; },
  enterExplore() {
    if (this.mode === 'explore') return;
    this.mode = 'explore';
    document.body.classList.add('exploring');
    $('#btnMode').textContent = 'Replay story';
    // carry on from what the story shows: its look, its camera, its scene
    const ts = storyT(this.t), S = storyState(ts);
    for (const n in DEF) XS[n] = S[n];
    // (the set on show, or the one about to come: a short fade between two of the same set's views shows none)
    const S2 = storyState(Math.min(ts + 1.5, T_END));
    let best = SET_ORDER[0], ba = 0;
    for (const k of SET_ORDER) { const a = Math.max(S[k + '_a'], 0.9 * S2[k + '_a']); if (a > ba + 0.01 && SCENES.some(s => s[0] === k)) { ba = a; best = k; } }
    // the story's view, taken back into the set's own frame (explore shows sets unturned)
    const v = storyCam(ts).slice(0, 6), r = -setYaw(best, ts) * D2R, x = v[3], z = v[5];
    v[0] += r / D2R; v[3] = x * Math.cos(r) + z * Math.sin(r); v[5] = -x * Math.sin(r) + z * Math.cos(r);
    orbit.cur = v; orbit.to = null;
    X.scene = best; X.t0 = performance.now();
    // and pick the scene's controls that come closest to what the story was showing
    const s = GL.sets[best];
    X.ctl[best] = {};
    for (const ct of ctlsOf(best)) {
      let bo = ct.options[0][0], bd = Infinity;
      for (const [v] of ct.options) {
        const c = { t: 1e3 };
        for (const c2 of s.controls || []) c[c2.key] = c2 === ct ? v : ctlValue(best, c2);
        const tg = s.explore ? s.explore(c) : {};
        let d = 0;
        for (const n in tg) if (n in S && !n.endsWith('_a')) d += (tg[n] - S[n]) ** 2;
        if (d < bd) { bd = d; bo = v; }
      }
      X.ctl[best][ct.key] = bo;
    }
    ST.labels.forEach(L => { L.el.style.opacity = 0; L.o = 0; });
    showTab(X.tab); pushState(); renderAll();
    $('#panel').scrollTop = 0;
  },
  enterStory(t) {
    this.mode = 'story';
    document.body.classList.remove('exploring');
    $('#btnMode').textContent = 'Explore now';
    NEXT.length = 0; pushState();
    $('#tip').style.opacity = 0;
    this.t = t || 0; this.playing = true; curCh = null;
  },
};

//#use lastNow EXV
//#use frameLife pageIdle frame applyTheme LOAD init loadStep warm
// the rest of the start, the load's last step: the story's listeners, a link's place, the frame loop
function initEnd() {
  // the shared start (initStart, initKeys, initPlay): the theme, the buttons, the space bar, playing or paused, and hp, the
  // address's fields (&t read)
//#use initStart initKeys initPlay
  if (hp.has('explore')) {
    APP.enterExplore();
    // #<key>&explore&scene=<set>&<control key>=<option> (an option by its key or its name), &tab=<tab>, &now (no easing)
    const sc = hp.get('scene');
    if (sc && GL.sets[sc]) openScene(sc, false);
    orbit.cur = view(X.scene, viewCam(X.scene) || 'default'); orbit.to = null;
    for (const c of ctlsOf(X.scene)) {
      const q = String(hp.get(c.key) || '').toLowerCase(), o = q && c.options.find(([v, n]) => v.toLowerCase() === q || String(n).toLowerCase() === q);
      if (o) setCtl(X.scene, c.key, o[0]);
    }
    if (hp.get('tab') && TABS.some(t => t[0] === hp.get('tab'))) pickTab(hp.get('tab'));
    if (hp.has('now')) { Object.assign(XS, exploreTargets()); orbit.cur = orbit.to || orbit.cur; orbit.to = null; }
    renderAll();
  }
  // the frame loop, a headset session taken over, the loading card gone
//#use initGo
}
LOAD.t = setTimeout(init, 40);

//#use ARR

// what the app shell needs to change story (storyReturn: the inputs, the caption, the shared room's hooks, arrangements,
// peek and dispose)
//#use storyReturn
});
