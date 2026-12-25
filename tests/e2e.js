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
  ok(!errs.length, 'konsol hatasi yok ' + errs.slice(0, 2)); await b.close();
})();
