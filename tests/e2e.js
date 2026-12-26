// Gercek dokunusla uctan uca: kapak -> bolum 1 -> yildiz -> bolum 2'de bilerek uyandir -> tepki -> tekrar.
// Calistirma: node tests/e2e.js  (Playwright gerekir)
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); const ok = (c, m) => { console.log((c ? 'tamam ' : 'HATA  ') + m); if (!c) process.exitCode = 1; };
  await p.goto('file://' + path.join(__dirname, '../web/index.html')); await p.waitForTimeout(1200);
  const app = (e) => p.evaluate('(()=>{const a=G.app,s=a.sim;return ' + e + '})()'), until = async (e, ms = 6000) => { for (let t = 0; t < ms; t += 100) { if (await app(e)) return true; await p.waitForTimeout(100); } return false; };
  await p.mouse.click(195, 762); ok(await until("a.scr==='play'&&a.phase==='play'"), 'oyna dugmesi ilk bolumu acar');
  const drag = async (pts, v) => { await p.mouse.move(200, 500); await p.mouse.down(); let x = 200, y = 500; for (const [gx, gy] of pts) { for (let k = 0; k < 900; k++) { const s = await app('[s.tx,s.ty,s.done]'); if (s[2]) break; const dx = gx - s[0], dy = gy - s[1], d = Math.hypot(dx, dy); if (d < 6) break; const st = Math.min(v, d); x += dx / d * st * 0.975; y += dy / d * st * 0.975; await p.mouse.move(x, y); await p.waitForTimeout(12); } } await p.mouse.up(); };
  await drag([[322, 330], [300, 440], [180, 500], [84, 590]], 1.3); ok(await until("a.phase==='result'", 4000), 'biskuvi yavas tasininca bolum biter'); ok((await app('G.save.stars[0]')) >= 2, 'yildiz: ' + (await app('G.save.stars[0]')));
  await p.waitForTimeout(2600); await p.mouse.click(195, 612); ok(await until("a.idx===1&&a.phase==='play'"), 'sonraki dugmesi');
  await drag([[70, 300], [70, 420], [280, 420]], 9); ok(await until("a.scr==='rx'", 5000), 'gurultu dedeyi uyandirir: ' + (await app('a.rx&&a.rx.text')));
  await p.waitForTimeout(1800); await p.mouse.click(195, 775); ok(await until("a.scr==='play'&&a.phase==='play'"), 'tekrar dugmesi');
  await p.reload(); await p.waitForTimeout(800); ok((await p.evaluate('G.save.stars[0]')) > 0 && (await p.evaluate('G.save.seen.length')) === 1, 'kayit yeniden yuklemede korunur');
  await p.evaluate("G.start(7, 3)"); ok(await until("a.phase==='play'"), 'cift tasima bolumu acilir'); await p.evaluate("{const s=G.app.sim;s.x=s.tx=s.L.g[0];s.y=s.ty=s.L.g[1]}"); ok(await until("s.part===1&&!s.done"), 'ilk kavanozdan sonra ikincisi gelir');
  await p.evaluate("G.save.stars[5]=1;G.startDuty()"); for (let n = 0; n < 3; n++) { await until("a.phase==='play'&&!s.done"); await p.evaluate("{const s=G.app.sim;s.part=1;s.x=s.tx=s.L.g[0];s.y=s.ty=s.L.g[1];s.vx=s.vy=0}"); await until('a.duty.n===' + (n + 1)); } ok((await app('a.duty.n')) === 3 && (await app('G.save.duty')) === 3, 'gece nobeti art arda akar, rekor yazilir'); ok((await app('Object.keys(G.save.stars).length')) === 2, 'nobet bolum yildizlarini bozmaz');
  await until("a.phase==='play'&&!s.done"); await p.mouse.click(32, 28); ok(await until('a.paused'), 'mola dugmesi');
  await p.evaluate("G.start(2, 5)"); await p.mouse.move(200, 600); await p.mouse.down(); await until("a.phase==='play'"); await p.mouse.move(200, 604, { steps: 3 }); ok(await until('s.held'), 'perde acilirken basili tutulan parmak esyayi tutar');
  await p.evaluate("{const s=G.app.sim;s.x=s.tx=s.L.g[0];s.y=s.ty=s.L.g[1];s.vx=s.vy=5;s.state='look';s.flash=.05}"); await until("a.phase==='winning'"); const ph = await app('G.app.sim.phase'); await p.mouse.up(); await p.waitForTimeout(300);
  ok(await until("s.speed===0&&s.noise===0&&s.state==='sleep'&&s.flash<0&&s.phase!==" + ph), 'kazaninca sesler susar, dede horlamaya devam eder');
  // Uyanma yakinlastirmasi: dede en alttayken bile kenarda bos/eski piksel kalmamali
  await p.evaluate("G.start(6, 5)"); await until("a.phase==='play'"); const cor = await p.evaluate(`(() => { const T = G.tick, c = document.getElementById('sahne'), x = c.getContext('2d'); G.app.sim.wake = 1.1; for (let i = 0; i < 50; i++) T(1 / 60); const a = [...x.getImageData(c.width / 2, c.height - 4, 1, 1).data], b = [...x.getImageData(c.width / 2, c.height - 60, 1, 1).data]; return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]); })()`); ok(cor < 90, 'uyanma yakinlastirmasi ekrani doldurur: ' + cor);
  { const r = await p.evaluate("(() => { const q = G.rng(4), s = new Set(); for (let n = 0; n < 400; n++) s.add(G.dutyLevel(n % 20, q, [], 9)[0]); return Math.max(...s); })()"); ok(r < 9, 'nobet acilmamis bolumu gostermez'); }
  // Boncuk ve basliklar
  await p.evaluate("G.save.beads={};G.start(3,5)"); await until("a.phase==='play'"); await p.evaluate("{const s=G.app.sim;s.x=s.tx=s.L.b[0];s.y=s.ty=s.L.b[1]}"); ok(await until('s.bead.got'), 'boncuk alinir'); ok((await app('Object.keys(G.save.beads).length')) === 0, 'bolum bitmeden boncuk kaydedilmez');
  await p.evaluate("{const s=G.app.sim;s.vx=s.vy=0;s.x=s.tx=s.L.g[0];s.y=s.ty=s.L.g[1]}"); await until("a.phase==='result'"); ok((await app('G.save.beads[3]')) === 1, 'kazaninca boncuk kaydedilir');
  await p.evaluate("G.save.beads={0:1};G.start(4,5)"); await until("a.phase==='play'"); await p.evaluate("{const s=G.app.sim;s.bead.got=true;s.x=s.tx=s.L.g[0];s.y=s.ty=s.L.g[1]}"); await until("a.phase==='result'"); ok((await app('G.save.hat')) === 'gece', 'ikinci boncuk gece kulahini acar');
  await p.evaluate("G.app.tab=2;G.app.scr='book'"); await p.waitForTimeout(200); await p.mouse.click(72, 250); await p.waitForTimeout(150); ok((await app('G.save.hat')) === 'takke', 'baslik dokununca degisir'); await p.mouse.click(72, 400); await p.waitForTimeout(150); ok((await app('G.save.hat')) === 'takke', 'kilitli baslik giyilmez');
  // Pamuk destegi: ayni bolumde uc uyanistan sonra
  await p.evaluate("G.start(5,5)"); for (let n = 0; n < 3; n++) { await until("a.phase==='play'"); await p.evaluate('G.app.sim.wake=1.1'); await until("a.scr==='rx'"); if (n < 2) await p.evaluate('G.start(5,5)'); } await p.waitForTimeout(1900); await p.mouse.click(195, 698); ok(await until("a.scr==='play'&&s.ease<1&&a.idx===5"), 'uc uyanistan sonra pamuk destegi'); ok((await app('s.stars()')) === 2, 'pamukla en cok iki yildiz');
  ok(!errs.length, 'konsol hatasi yok ' + errs.slice(0, 2)); await b.close();
})();
