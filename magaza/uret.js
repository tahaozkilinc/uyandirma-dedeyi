// App Store gorsellerini oyunun kendisinden uretir ve metin sinirlarini denetler.  node magaza/uret.js
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const SCENES = [
  ['Dede uyuyor. İş çok.', 0, "at(2,1.1,s=>{s.phase=.05;s.x=s.tx=318;s.y=s.ty=300;s.down(1,1)});for(let i=0;i<20;i++){G.app.sim.move(-.2,.9);run(1/60)}"],
  ['Horladıkça yürü.', 1, "at(11,.1,s=>{s.phase=.0;s.x=s.tx=300;s.y=s.ty=400;s.down(1,1)});for(let i=0;i<55;i++){G.app.sim.move(.1,-.8);run(1/60)}"],
  ['Kıpırdarsa don!', 2, "at(13,.1,s=>{s.x=s.tx=130;s.y=s.ty=400;s.down(1,1);s.phase=.7;s.wake=.3;s.nextStir=0});run(1.9)"],
  ['Işık giderse el yordamı.', 3, "at(20,.1,s=>{s.nextStorm=99;s.started=true;s.x=s.tx=346;s.y=s.ty=330;s.phase=.1;s.down(1,1)});G.save.x=0;for(let i=0;i<70;i++){G.app.sim.move(0,.5);run(1/60)}"],
  ['Uyanırsa bahane hazırla.', 0, "at(4,.1,s=>{s.wake=1.1});run(2);run(.6);G.app.rx={key:'g0',kind:'takke',text:'Takkem uçtu, aklım peşinden gitti!'};G.app.t=0;G.app.spoke=false;run(1.32)"],
  ['Salona fil sok. Sessizce.', 3, "at(23,.1,s=>{s.x=s.tx=235;s.y=s.ty=420;s.phase=.0;s.nextStorm=99;s.down(1,1)});for(let i=0;i<60;i++){G.app.sim.move(.5,.4);run(1/60)}"],
];
const BG = [['#ffcf72', '#c7431f'], ['#d9ecae', '#23746c'], ['#ffc08a', '#a53263'], ['#8ea4e0', '#1f2560']];
(async () => {
  const b = await chromium.launch();
  await Promise.all([['iphone-6.9', 440, 956, 3], ['iphone-6.3', 402, 874, 3], ['ipad-13', 1032, 1376, 2]].map(async ([dir, w, h, d]) => {
    const pad = dir === 'ipad-13', gw = pad ? 800 : w - 68, gh = pad ? 1100 : h - 150;
    const g = await b.newPage({ viewport: { width: gw, height: gh }, deviceScaleFactor: d }), f = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: d });
    await g.goto('file://' + path.join(__dirname, '../web/index.html')); await g.waitForTimeout(900);
    await g.evaluate(() => { requestAnimationFrame = () => 0; window.run = (s) => { for (let i = 0; i < s * 60; i++) G.tick(1 / 60); }; window.at = (i, s, fn) => { G.start(i, 5); run(2.7); fn && fn(G.app.sim); run(s); }; });
    for (const [i, [cap, bg, js]] of SCENES.entries()) {
      await g.evaluate(js); const img = (await g.screenshot()).toString('base64'), [c1, c2] = BG[bg];
      const font = (n) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(__dirname, '../web/fonts/' + n)).toString('base64')})`;
      await f.setContent(`<style>@font-face{font-family:R;src:${font('rakkas-latin-400-normal.woff2')};unicode-range:U+0000-00FF,U+0130-0131}@font-face{font-family:R;src:${font('rakkas-latin-ext-400-normal.woff2')};unicode-range:U+0100-012F,U+0132-02BA}
        *{margin:0;box-sizing:border-box}body{width:${w}px;height:${h}px;overflow:hidden;background:radial-gradient(circle at 50% 38%,${c1},${c2} 85%);text-align:center}
        body::before{content:"";position:absolute;inset:0;background:radial-gradient(circle,rgba(255,240,190,.4) ${pad ? 4 : 2.4}px,transparent ${pad ? 5 : 3}px) 0 0/${pad ? 44 : 26}px ${pad ? 44 : 26}px}
        h1{position:relative;height:${pad ? 190 : 138}px;display:flex;align-items:center;justify-content:center;padding:${pad ? 20 : 16}px 20px 0;font:400 ${pad ? 84 : w / 10}px/1 R;color:#fff3d6;-webkit-text-stroke:${pad ? 16 : 9}px #3a0d18;paint-order:stroke fill;text-wrap:balance}
        img{position:relative;display:block;margin:auto;width:${gw}px;height:${gh}px;border-radius:${pad ? 34 : 40}px;border:${pad ? 8 : 6}px solid #1b0c10}</style><h1>${cap}</h1><img src="data:image/png;base64,${img}">`);
      await f.evaluate(() => document.fonts.ready); await f.waitForTimeout(250); await f.screenshot({ path: path.join(__dirname, 'ekran', dir, `${i + 1}.jpg`), type: 'jpeg', quality: 93 });
    }
  }));
  await b.close();
  const t = fs.readFileSync(path.join(__dirname, 'metinler.txt'), 'utf8'), lim = { 'AD': 30, 'ALT BASLIK': 30, 'TANITIM METNI': 170, 'ANAHTAR KELIMELER': 100, 'ACIKLAMA': 4000 };
  for (const [k, n] of Object.entries(lim)) { const m = t.match(new RegExp(`== ${k} ==\\n([\\s\\S]*?)(\\n== |$)`))[1].trim(); console.log(k, m.length + '/' + n, m.length > n ? 'UZUN' : 'uygun'); if (m.length > n) process.exitCode = 1; }
})();
