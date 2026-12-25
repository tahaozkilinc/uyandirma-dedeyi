// Her sesi OfflineAudioContext ile isler; sessiz, bozuk ya da kirpilan ses var mi bakar.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.goto('file://' + path.join(__dirname, '../web/index.html'));
  const rows = await p.evaluate(async () => {
    requestAnimationFrame = () => 0; const out = [], L = {
      horultu: () => G.au.snore(2, 1, 1), 'horultu x2': () => G.au.snore(2.6, 2, 1), nefes: () => G.au.exhale(1.6), konusma: () => G.au.speak('Benim terlik nerede? Hah, buldum!'), homurtu: () => G.au.grunt(), hih: () => G.au.huh(), sapirti: () => G.au.smack(), gok: () => G.au.thunder(), alarm: () => G.au.alarm(), kazan: () => G.au.win(), yildiz: () => G.au.star(1), perde: () => G.au.curtain(), terlik: () => G.au.splat(), telefon: () => G.au.ring('telefon', 1), titresim: () => G.au.ring('telefon', 0), caydanlik: () => G.au.ring('caydanlik', 1), radyo: () => G.au.ring('radyo', 1),
      gicirti: () => G.au.drag({ it: G.ITEMS.fil, speed: 60, surf: 'gicir', t: 1 }, 0.016), surtme: () => G.au.drag({ it: G.ITEMS.piyano, speed: 80, t: 1 }, 0.016), 'surtme-biskuvi': () => G.au.drag({ it: G.ITEMS.biskuvi, speed: 80, t: 1 }, 0.016), gerilim: () => G.au.tension(0.8, 'look'), kalp: () => G.au.heart(1, 90, 0.7), ninni: () => { G.au.mode('menu'); for (let i = 0; i < 9; i++) G.au.update(); },
    };
    for (const k of ['wood', 'soft', 'glass', 'metal', 'clay', 'chime', 'duck', 'kedi', 'robot', 'tavuk', 'kaplumbaga', 'papagan', 'dis', 'keci', 'deve', 'fil']) L['carp-' + k] = () => G.au.hit(k, 0.6);
    G.save.sound = true; const Real = OfflineAudioContext;
    await Promise.all(Object.entries(L).map(async ([k, f]) => { const c = new Real(1, 44100 * 3, 44100); G.au.init(c); f(); const d = (await c.startRendering()).getChannelData(0); let pk = 0, e = 0, n = 0, z = 0, bad = 0; for (let i = 1; i < d.length; i++) { const a = Math.abs(d[i]); if (a !== a) bad = 1; pk = Math.max(pk, a); if (a > 0.004) { e += a * a; n++; if (d[i] * d[i - 1] < 0) z++; } } out.push([k, +pk.toFixed(3), +Math.sqrt(e / (n || 1)).toFixed(3), +(n / 44100).toFixed(2), Math.round(z / (n || 1) * 22050), bad]); }));
    return out;
  });
  let f = 0; console.log('ses | tepe | rms | sure | ~Hz'); for (const r of rows) { const prob = r[5] ? 'NaN' : r[1] < 0.02 ? 'SESSIZ' : r[1] > 1 ? 'KIRPILIYOR' : ''; if (prob) f++; console.log(r.slice(0, 5).join(' | '), prob); } await b.close(); process.exit(f ? 1 : 0);
})();
