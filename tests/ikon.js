// Uygulama ikonunu oyunun kendi cizim koduyla uretir.
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.goto('file://' + path.join(__dirname, '../web/index.html'));
  const d = await p.evaluate(() => {
    requestAnimationFrame = () => 0; const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d', { alpha: false }), A = G.A, C = A.C; A.use(x);
    let g = x.createRadialGradient(512, 470, 60, 512, 512, 760); g.addColorStop(0, '#ffe9ae'); g.addColorStop(0.45, '#f6b448'); g.addColorStop(0.85, '#d8662c'); g.addColorStop(1, '#8a1f22'); x.fillStyle = g; x.fillRect(0, 0, 1024, 1024);
    A.glow = '#fff0bd'; for (let r = 0; r < 3; r++) A.ring(512, 500, 430 + r * 52, 44 + r * 6, 9 - r * 1.5, r * 0.07, r * 0.07 + G.TAU, 'rgba(255,240,189,.55)');
    A.J(500, 590, -0.1, () => G.D.head(0, { open: 0, mouth: 0.42, puff: 0.35 }), 13.2);
    A.J(818, 214, 0.16, () => A.text('Z', 0, 60, 250, C.krem, { k: A.INK, w: 34 })); A.J(690, 110, -0.05, () => A.text('z', 0, 30, 140, C.krem, { k: A.INK, w: 24 }));
    return c.toDataURL('image/png').split(',')[1];
  });
  fs.writeFileSync(path.join(__dirname, '../ios/UyandirmaDedeyi/Assets.xcassets/AppIcon.appiconset/ikon.png'), Buffer.from(d, 'base64')); await b.close();
})();
