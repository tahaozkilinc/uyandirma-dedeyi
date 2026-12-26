// Bolum verisi. Sahne koordinati: 400 x 700. y<150 duvar, alti zemin.
// Minyatur perspektifi: zemin tepeden, esyalar karsidan gorunur. (x,y) = tabanin ortasi.
(() => {
  const G = globalThis.G;

  // Engellerin taban olculeri ve carpinca cikardiklari ses.
  G.PROPS = {
    dede:     { w: 196, h: 66, snd: 'soft', loud: 1.5 },
    sehpa:    { w: 92, h: 40, snd: 'wood', loud: 1 },
    masa:     { w: 132, h: 52, snd: 'wood', loud: 1.1 },
    dolap:    { w: 84, h: 38, snd: 'wood', loud: 1.1 },
    sandalye: { w: 42, h: 30, snd: 'wood', loud: 1 },
    paravan:  { w: 200, h: 14, snd: 'wood', loud: 0.9 },
    puf:      { w: 54, h: 30, snd: 'soft', loud: 0.35 },
    kutu:     { w: 48, h: 34, snd: 'soft', loud: 0.7 },
    vazo:     { r: 15, snd: 'glass', loud: 1.6 },
    lamba:    { r: 12, snd: 'metal', loud: 1.3 },
    saksi:    { r: 17, snd: 'clay', loud: 0.9 },
    kova:     { r: 17, snd: 'metal', loud: 1.7 },
    can:      { r: 13, snd: 'chime', loud: 1.8 },
    sise:     { r: 11, snd: 'glass', loud: 1.4 },
  };

  // mass: gecikme/kayma, loud: hiz basina ses, q: sessiz hiz, r: taban yaricapi
  // wobble: devrilme hassasiyeti, mood: canlilarin sabirsizligi, lift: ucan esya
  G.ITEMS = {
    biskuvi:  { mass: 0.6, loud: 0.8, q: 52, r: 15, mat: 'paper' },
    kumanda:  { mass: 0.8, loud: 1.1, q: 40, r: 15, mat: 'wood' },
    cay:      { mass: 0.9, loud: 0.9, q: 44, r: 16, mat: 'glass', wobble: 1 },
    dis:      { mass: 0.8, loud: 0.9, q: 44, r: 16, mat: 'glass', mood: 0.7 },
    gozluk:   { mass: 0.6, loud: 1.0, q: 43, r: 16, mat: 'metal' },
    papagan:  { mass: 1.2, loud: 0.9, q: 41, r: 21, mat: 'metal', mood: 1.1 },
    kapak:    { mass: 1.0, loud: 1.2, q: 33, r: 19, mat: 'metal' },
    tursu:    { mass: 1.4, loud: 1.0, q: 38, r: 18, mat: 'glass' },
    karpuz:   { mass: 2.4, loud: 1.0, q: 34, r: 22, mat: 'wood', roll: true },
    tabak:    { mass: 1.4, loud: 1.1, q: 37, r: 20, mat: 'glass', wobble: 1.5 },
    semaver:  { mass: 2.0, loud: 1.2, q: 31, r: 22, mat: 'metal', wobble: 0.7 },
    buzdolabi:{ mass: 3.2, loud: 1.25, q: 23, r: 29, mat: 'wood' },
    saksilik: { mass: 1.6, loud: 1.0, q: 35, r: 20, mat: 'clay' },
    balon:    { mass: 1.0, loud: 0.8, q: 45, r: 24, mat: 'rubber', lift: 1 },
    bisiklet: { mass: 1.8, loud: 1.2, q: 31, r: 30, mat: 'metal' },
    keci:     { mass: 2.0, loud: 1.0, q: 34, r: 27, mat: 'hoof', mood: 0.95, walk: true },
    tuba:     { mass: 1.8, loud: 1.12, q: 29, r: 26, mat: 'metal' },
    kayik:    { mass: 3.4, loud: 1.2, q: 23, r: 34, mat: 'wood' },
    boysaati: { mass: 2.8, loud: 1.2, q: 27, r: 26, mat: 'wood', wobble: 0.8 },
    piyano:   { mass: 3.8, loud: 1.3, q: 20, r: 37, mat: 'wood' },
    deve:     { mass: 3.0, loud: 1.2, q: 27, r: 36, mat: 'hoof', mood: 1.1, walk: true },
    top:      { mass: 3.6, loud: 1.12, q: 19, r: 33, mat: 'metal' },
    roket:    { mass: 3.0, loud: 1.4, q: 25, r: 28, mat: 'metal', wobble: 1.1 },
    fil:      { mass: 4.2, loud: 1.12, q: 19, r: 42, mat: 'hoof', mood: 0.9, walk: true },
  };

  // Ruya, horlamanin ritmini belirler: P periyot, on nefes alma orani, peak maskeleme,
  // jit duzensizlik, beat: tek nefeste kac horultu.
  G.DREAMS = [
    { id: 'koyun', ad: 'Koyun Sayma', not: 'Doksan dokuzda hep karıştırır, baştan alır.', P: 4.0, on: 0.52, peak: 0.62, jit: 0.02, beat: 1 },
    { id: 'balik', ad: 'Büyük Balık', not: 'Her anlatışta balık on santim uzar.', P: 4.8, on: 0.46, peak: 0.72, jit: 0.1, beat: 1 },
    { id: 'corba', ad: 'Sonsuz Çorba', not: 'Kaşık var, kâse var, dip yok.', P: 3.2, on: 0.5, peak: 0.56, jit: 0.06, beat: 1 },
    { id: 'tren', ad: 'Kara Tren', not: 'Bileti yok ama makinist kendisi.', P: 2.3, on: 0.55, peak: 0.6, jit: 0.02, beat: 1 },
    { id: 'hali', ad: 'Uçan Halı', not: 'Trafik yok, park yeri bol.', P: 5.6, on: 0.5, peak: 0.66, jit: 0.05, beat: 1 },
    { id: 'mac', ad: 'Son Dakika Golü', not: 'Yıl 1967. Golü atan tabii ki dede.', P: 3.6, on: 0.5, peak: 0.7, jit: 0.22, beat: 1 },
    { id: 'gemi', ad: 'Kaptan Dede', not: 'Küvette eğitim almıştır.', P: 5.0, on: 0.56, peak: 0.64, jit: 0.08, beat: 1 },
    { id: 'dugun', ad: 'Kırk Gün Kırk Gece', not: 'Halayın başı yine onda.', P: 4.4, on: 0.62, peak: 0.68, jit: 0.03, beat: 2 },
    { id: 'saat', ad: 'Eriyen Saatler', not: 'Randevusu var, neye olduğunu bilmiyor.', P: 4.2, on: 0.44, peak: 0.66, jit: 0.25, beat: 1 },
    { id: 'ay', ad: "Ay'da Çay Molası", not: 'Demlik uçtuğu için iki bardak içebildi.', P: 6.0, on: 0.46, peak: 0.76, jit: 0.06, beat: 1 },
    { id: 'kervan', ad: 'Uzun Kervan', not: 'Develer onu, o develeri takip ediyor.', P: 4.6, on: 0.6, peak: 0.7, jit: 0.05, beat: 3 },
    { id: 'fil', ad: 'Salondaki Fil', not: 'Bunu rüya sanıyor. Bozmayalım.', P: 5.4, on: 0.54, peak: 0.84, jit: 0.1, beat: 2 },
  ];

  // Nazar boncuklari biriktikce acilan basliklar: n = gereken boncuk
  G.HATS = [
    { id: 'takke', ad: 'Takke', n: 0 }, { id: 'gece', ad: 'Gece Külahı', n: 2 }, { id: 'hasir', ad: 'Hasır Şapka', n: 5 },
    { id: 'asci', ad: 'Aşçıbaşı', n: 8 }, { id: 'huni', ad: 'Huni', n: 11 }, { id: 'kaptan', ad: 'Kaptan', n: 14 },
    { id: 'karpuz', ad: 'Karpuz Kask', n: 17 }, { id: 'tencere', ad: 'Tencere', n: 20 }, { id: 'tac', ad: 'Taç', n: 24 },
  ];
  G.beadCount = () => Object.keys(G.save.beads).length;

  G.ACTS = [
    { ad: 'Salon', alt: 'Öğle uykusu', yer: 'koltuk' },
    { ad: 'Mutfak', alt: 'Yemek üstü', yer: 'sandalyeler' },
    { ad: 'Balkon', alt: 'İkindi esintisi', yer: 'hamak' },
    { ad: 'Salon', alt: 'Gece yarısı', yer: 'koltuk' },
  ];

  // stir: [en az, en cok] kipirdanma araligi (sn); 0 = yok. d: dede konumu.
  // o: engeller, p: zemin yamalari [tur,x,y,w,h] sol-ust kose, m: gezenler, ring: calan seyler
  G.LEVELS = [
    { item: 'biskuvi', is: 'Bir bisküvi al.', uyan: 'O bisküvi benim tansiyon bisküvim!',
      s: [322, 214], b: [180,520], g: [84, 590], d: [172, 366], stir: 0, dream: 0, hint: 'drag',
      o: [['puf', 326, 560]], p: [['hali', 60, 430, 280, 120]] },
    { item: 'kumanda', is: 'Kumandayı kap.', uyan: 'İzliyordum onu! Gözüm kapalı izliyordum!',
      s: [70, 214], b: [310,380], g: [80, 616], d: [238, 350], stir: 0, dream: 0, hint: 'snore',
      o: [['paravan', 128, 500, 240], ['saksi', 330, 610]], p: [['gicir', 14, 330, 110, 110]] },
    { item: 'cay', is: 'Çayı dökmeden getir.', uyan: 'Demini almış mı bari?',
      s: [330, 220], b: [30,240], g: [316, 610], d: [160, 350], stir: [8, 12], first: 4, dream: 1, hint: 'freeze',
      o: [['paravan', 284, 490, 216], ['vazo', 60, 470]], p: [['hali', 130, 520, 200, 120]] },
    { item: 'dis', is: 'Takma dişleri kaçır.', uyan: 'Diflerim nerede? Diflerimi verin!',
      s: [66, 612], b: [190,660], g: [326, 224], d: [284, 636], stir: [8, 12], dream: 1,
      o: [['paravan', 280, 400, 224], ['puf', 196, 452]], p: [['gicir', 14, 430, 110, 80]],
      m: [['kedi', 60, 320, 230, 330, 26]] },
    { item: 'gozluk', is: 'Gözlüğü burnuna geri tak.', uyan: 'Rüyayı net görmeye başlamıştım!',
      s: [330, 622], b: [270,380], g: [64, 250], d: [212, 340], stir: [7, 11], dream: 2,
      o: [['paravan', 280, 500, 224], ['vazo', 60, 590], ['kutu', 210, 610]], p: [['gicir', 14, 330, 92, 100]],
      t: [[160, 556], [270, 550], [140, 420]] },
    { item: 'papagan', is: 'Papağanı susmadan çıkar.', uyan: 'Kim dedi "bunak"? Kuş mu dedi?',
      s: [200, 226], b: [90,260], g: [200, 616], d: [200, 420], stir: [7, 10], dream: 2,
      o: [['lamba', 100, 580], ['puf', 330, 620]], p: [['gicir', 300, 350, 92, 90]],
      t: [[50, 320], [62, 470]], ring: [['telefon', 40, 628, 9, 22]] },

    { item: 'kapak', is: 'Tencere kapağını kap.', uyan: 'Marş mı çaldı? Hazır ol!',
      s: [60, 220], b: [50,460], g: [344, 634], d: [112, 640], stir: [8, 12], dream: 3,
      o: [['kova', 140, 320], ['sise', 240, 290], ['kova', 320, 390], ['sise', 210, 430], ['sise', 60, 430]], p: [['su', 230, 480, 140, 80]] },
    { item: 'tursu', is: 'Turşu kavanozunu kaçır.', uyan: 'Limon mu, sirke mi? Önce onu söyle!',
      s: [334, 218], b: [170,200], s2: [66, 218], g: [326, 624], d: [200, 356], stir: [7, 11], dream: 3,
      o: [['masa', 160, 520], ['kova', 330, 500]], p: [['gicir', 14, 380, 92, 70]],
      m: [['robot', 60, 600, 230, 610, 28]] },
    { item: 'karpuz', is: 'Karpuzu yuvarla.', uyan: 'Vur bakayım, ses geliyor mu? Bana geldi.',
      s: [60, 226], b: [210,200], g: [66, 614], d: [250, 370], stir: [7, 11], dream: 4,
      o: [['paravan', 124, 490, 232], ['vazo', 200, 610]], p: [['su', 14, 350, 110, 90], ['su', 230, 520, 120, 90]] },
    { item: 'tabak', is: 'Tabak kulesini taşı.', uyan: 'Taverna mı burası, ne kırıyorsunuz?',
      s: [336, 624], b: [150,540], g: [66, 236], d: [284, 316], stir: [7, 10], dream: 4,
      o: [['paravan', 124, 490, 232], ['sandalye', 60, 370], ['kova', 200, 630]], p: [['gicir', 130, 350, 110, 80]],
      ring: [['caydanlik', 40, 640, 9, 24]] },
    { item: 'semaver', is: 'Semaveri devirmeden kaçır.', uyan: 'Bir bardak da bana koy, sonra kızarım.',
      s: [64, 232], b: [350,380], g: [70, 620], d: [240, 344], stir: [6, 10], dream: 5,
      o: [['paravan', 118, 480, 220], ['sise', 190, 590], ['sandalye', 330, 620]], p: [['gicir', 14, 370, 110, 70], ['su', 240, 480, 100, 70]],
      m: [['kedi', 200, 420, 350, 430, 24]] },
    { item: 'buzdolabi', is: 'Buzdolabını dışarı çıkar.', uyan: 'Işığı sönüyor mu diye bakıyordum içine!',
      s: [80, 604], b: [210,200], g: [334, 238], d: [122, 380], stir: [7, 11], dream: 5,
      o: [['masa', 310, 660], ['kova', 190, 500]], p: [['gicir', 236, 310, 150, 60], ['su', 240, 430, 140, 80]],
      ring: [['caydanlik', 40, 480, 14, 30]] },

    { item: 'saksilik', is: 'Sardunyayı gölgeye al.', uyan: 'O çiçeğin adı Nermin! Yavaş!',
      s: [64, 226], b: [350,260], g: [70, 614], d: [242, 360], stir: [7, 10], dream: 6,
      o: [['paravan', 118, 490, 220], ['can', 80, 420], ['kova', 220, 620]], p: [['ruzgar', 190, 390, 200, 100, -1], ['gicir', 240, 510, 130, 80]],
      m: [['tavuk', 210, 650, 350, 640, 26]] },
    { item: 'balon', is: 'Balonları kaçırmadan getir.', uyan: 'Doğum günüm mü? Kaç oldum? Söyleme.',
      s: [60, 250], b: [70,560], g: [340, 252], d: [200, 640], stir: [7, 10], dream: 6,
      o: [['can', 200, 236], ['saksi', 200, 292], ['saksi', 200, 348], ['saksi', 200, 404]], p: [['ruzgar', 90, 420, 220, 140, 1]] },
    { item: 'bisiklet', is: 'Bisikleti balkondan geçir.', uyan: 'Zili çalma! Zili ben çalarım!',
      s: [336, 236], b: [50,500], g: [310, 616], d: [142, 350], stir: [6, 10], dream: 7,
      o: [['paravan', 284, 500, 216], ['kova', 50, 440]], p: [['gicir', 30, 510, 110, 90]],
      m: [['kaplumbaga', 170, 676, 200, 610, 9]] },
    { item: 'keci', is: 'Keçiyi içeri al.', uyan: 'Muhtar, sen misin? Sakal bırakmışsın.',
      s: [62, 238], b: [310,660], g: [70, 612], d: [200, 410], stir: [7, 10], dream: 7,
      o: [['saksi', 30, 420], ['saksi', 76, 424], ['can', 250, 620]], p: [['gicir', 302, 350, 90, 90]],
      m: [['tavuk', 190, 500, 170, 660, 26]] },
    { item: 'tuba', is: 'Tubayı üflemeden kaçır.', uyan: 'Bu ses benden mi çıktı, senden mi?',
      s: [72, 620], b: [270,540], g: [70, 238], d: [290, 490], stir: [6, 9], dream: 8,
      o: [['paravan', 118, 330, 220], ['can', 330, 250], ['saksi', 200, 640]], p: [['gicir', 30, 420, 120, 70]],
      ring: [['radyo', 366, 640, 9, 22]] },
    { item: 'kayik', is: 'Kayığı balkondan indir.', uyan: 'Kürek çekin evladım, sahil göründü!',
      s: [66, 250], b: [350,640], g: [84, 612], d: [268, 354], stir: [6, 10], dream: 8,
      o: [['paravan', 124, 490, 232]], p: [['ruzgar', 190, 380, 200, 90, -1], ['su', 250, 480, 130, 110], ['gicir', 14, 370, 140, 60]] },

    { item: 'boysaati', is: 'Boy saatini dışarı taşı.', uyan: 'Zaman ne çabuk geçti! Hem de önümden!',
      s: [330, 244], b: [50,620], g: [320, 614], d: [150, 366], stir: [6, 10], dream: 9, storm: 1,
      o: [['paravan', 284, 500, 216], ['vazo', 40, 470], ['lamba', 180, 620]], p: [['gicir', 256, 380, 130, 70], ['hali', 30, 510, 110, 110]] },
    { item: 'piyano', is: 'Piyanoyu içeri sok.', uyan: 'İstek parça alıyor musunuz?',
      s: [70, 250], b: [330,640], g: [80, 610], d: [274, 350], stir: [6, 10], dream: 9, storm: 1,
      o: [['paravan', 116, 480, 216]], p: [['gicir', 14, 370, 150, 60], ['hali', 180, 500, 190, 90]],
      m: [['kedi', 350, 390, 372, 640, 18]] },
    { item: 'deve', is: 'Deveyi salondan geçir.', uyan: 'Hoş geldin Hayrettin, buyur otur.',
      s: [72, 250], b: [190,260], g: [200, 612], d: [200, 440], stir: [6, 9], dream: 10, storm: 1, dark: 1,
      o: [['vazo', 40, 640], ['lamba', 360, 640]], p: [['gicir', 8, 350, 94, 100], ['hali', 240, 260, 140, 70]],
      ring: [['telefon', 40, 560, 9, 24]] },
    { item: 'top', is: 'Ramazan topunu yerine koy.', uyan: 'İftar oldu mu? Pide nerede?',
      s: [72, 250], b: [350,460], g: [80, 614], d: [272, 346], stir: [6, 9], dream: 10, storm: 1,
      o: [['paravan', 116, 480, 216], ['lamba', 372, 420]], p: [['gicir', 14, 370, 150, 60], ['hali', 180, 410, 170, 60]] },
    { item: 'roket', is: 'Roketi rampaya çıkar.', uyan: "Ay'a mı gidiyoruz? Hırkamı alayım.",
      s: [84, 612], b: [190,260], g: [330, 252], d: [130, 450], stir: [5.5, 9], dream: 11, storm: 1, dark: 1,
      o: [['vazo', 240, 320], ['vazo', 372, 420], ['vazo', 230, 620]], p: [['gicir', 236, 430, 110, 70]],
      ring: [['telefon', 36, 530, 7, 19]], m: [['kedi', 340, 660, 350, 560, 14]] },
    { item: 'fil', is: 'Fili salona sok.', uyan: 'Kapıyı ört evladım, cereyan yapıyor.',
      s: [68, 256], b: [310,640], g: [84, 612], d: [290, 344], stir: [6, 9], dream: 11, storm: 1,
      o: [['paravan', 116, 484, 216]], p: [['gicir', 14, 380, 165, 56], ['hali', 200, 400, 170, 60]],
      ring: [['telefon', 360, 650, 12, 30]] },
  ];

  // Nobet: bolumler aynalanir ve art arda gelir.
  G.mirror = (L) => Object.assign({}, L, {
    s: [400 - L.s[0], L.s[1]], g: [400 - L.g[0], L.g[1]], d: [400 - L.d[0], L.d[1]], b: L.b && [400 - L.b[0], L.b[1]], s2: L.s2 && [400 - L.s2[0], L.s2[1]],
    o: L.o.map(([k, x, y, w]) => [k, 400 - x, y, w]), p: L.p.map(([k, x, y, w, h, d]) => [k, 400 - x - w, y, w, h, d && -d]), t: L.t && L.t.map(([x, y]) => [400 - x, y]),
    m: L.m && L.m.map(([k, a, b, c, d, v]) => [k, 400 - a, b, 400 - c, d, v]), ring: L.ring && L.ring.map(([k, x, ...r]) => [k, 400 - x, ...r]), hint: null,
  });
  // n. teslimat: onceki 3 bolum tekrarlanmaz, ilkler hafif, sonrakiler her seyden.
  G.dutyLevel = (n, r, recent, open = 24) => {   // open: oyuncunun bitirdigi bolum sayisi, gorulmemis perdeler cikmaz
    const hi = Math.min(n < 3 ? 8 : n < 8 ? 17 : 24, Math.max(6, open)), lo = Math.min(n < 3 ? 2 : n < 8 ? 3 : 6, hi - 4); let i; do i = lo + Math.floor(r() * (hi - lo)); while (recent.includes(i));
    const L = r() < 0.5 ? G.mirror(G.LEVELS[i]) : Object.assign({}, G.LEVELS[i], { hint: null }), k = Math.max(0.6, 1 - n * 0.02); L.stir = [L.stir[0] * k, L.stir[1] * k]; L.first = 0; L.b = null; return [i, L];
  };
})();
