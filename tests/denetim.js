// Bolum verisi ve fizik denetimi: cakisan yerlesim, dokunmadan uyanan dede, icinden gecilen engel.
require('../web/js/core.js'); require('../web/js/levels.js'); require('../web/js/sim.js');
const G = globalThis.G, F = G.FLOOR, bad = [];
const boxD = (o, x, y) => o.r ? Math.hypot(x - o.x, y - (o.y - o.r * 0.5)) - o.r : Math.hypot(x - G.clamp(x, o.x - o.w / 2, o.x + o.w / 2), y - G.clamp(y, o.y - o.h, o.y));
const bounds = (o) => o.r ? [o.x - o.r, o.y - o.r * 1.5, o.x + o.r, o.y + o.r * 0.5] : [o.x - o.w / 2, o.y - o.h, o.x + o.w / 2, o.y];
const RING = { telefon: 18, caydanlik: 18, radyo: 20 };
const all = G.LEVELS.map((L, i) => [i, L, '']).concat(G.LEVELS.slice(2).map((L, i) => [i + 2, G.mirror(L), ' ayna']));
for (const [i, L, tag] of all) {
  const no = `${i + 1} ${L.item}${tag}`, say = (m) => bad.push(no + ': ' + m), s = new G.Sim(i, 5, L), r = s.it.r;
  for (const [n, p] of [['baslangic', L.s], ['ikinci', L.s2], ['hedef', L.g]]) if (p) for (const o of s.obs) if (boxD(o, ...p) < r - 1) say(`${n} ${o.k} ile cakisiyor (${(boxD(o, ...p) - r).toFixed(0)})`);
  s.obs.forEach((o, a) => { const A = bounds(o); if (A[0] < 0 || A[2] > 400 || A[3] > 700) say(`${o.k} sahne disinda ${A.map(Math.round)}`); s.obs.slice(a + 1).forEach((q) => { const B = bounds(q), w = Math.min(A[2], B[2]) - Math.max(A[0], B[0]), h = Math.min(A[3], B[3]) - Math.max(A[1], B[1]); if (w > 2 && h > 2) say(`${o.k} ile ${q.k} ic ice ${w.toFixed(0)}x${h.toFixed(0)}`); }); });
  for (const q of s.rings) { for (const o of s.obs) if (boxD(o, q.x, q.y) < RING[q.k] - 4) say(`${q.k} ${o.k} icinde`); for (const [n, p] of [['baslangic', L.s], ['hedef', L.g]]) if (Math.hypot(q.x - p[0], q.y - p[1]) < r + 18) say(`${q.k} ${n} ustunde`); }
  { const bx = G.clamp(L.d[0] + 48, 60, 342), by = L.d[1] - 138; for (const o of s.obs.concat(s.rings)) if (o.k !== 'dede' && Math.abs(G.clamp(bx, o.x - (o.w / 2 || o.r || 16), o.x + (o.w / 2 || o.r || 16)) - bx) < 38 && Math.abs(o.y - 14 - by) < 34) say(`${o.k} ruya baloncugunun arkasinda`); }
  if (!L.b) say('boncuk yok'); else if (!tag) { /* aynali nobette boncuk yok */ const [x, y] = L.b; for (const o of s.obs) if (boxD(o, x, y) < 11) say(`boncuk ${o.k} icinde`); if (Math.hypot(x - L.g[0], y - L.g[1]) < r + 40) say('boncuk hedefin ustunde'); if (Math.abs(x - s.ear.x) < 50 && y > s.ear.y - 70 && y < s.ear.y + 40) say('boncuk dedenin basinda'); for (const q of s.rings) if (Math.hypot(q.x - x, q.y - y) < 30) say(`boncuk ${q.k} ustunde`); }
  for (const t of s.toys) for (const o of s.obs) if (boxD(o, t.x, t.y) < 9) say(`ordek ${o.k} icinde`);
  for (const m of s.mov) for (let u = 0; u <= 1; u += 0.05) { const x = G.lerp(m.ax, m.bx, u), y = G.lerp(m.ay, m.by, u), o = s.obs.find((q) => boxD(q, x, y - 4) < 8) || s.rings.find((q) => Math.hypot(q.x - x, q.y - y) < 24); if (o) { say(`${m.k} ${o.k} icinden yuruyor (${x | 0},${y | 0})`); break; } }
  { const k = new G.Sim(i, 9, L); for (let t = 0; t < 40 * 120; t++) k.step(1 / 120); if (k.wake > 0) say(`dokunmadan uyaniyor ${k.wake.toFixed(2)}`); if (k.done) say('dokunmadan bitti ' + k.done); }
  // rastgele savurma: duvardan ve engelden gecmemeli, sayi bozulmamali
  const rnd = G.rng(i + 77); let out = 0, inn = 0;
  for (let run = 0; run < 6; run++) { const k = new G.Sim(i, run + 1, L); k.down(k.x, k.y); let a = 0; for (let t = 0; t < 1800; t++) { k.wake = 0; if (t % 40 === 0) a = rnd() * 7; if (!k.held) k.down(-99, -99); k.move(Math.cos(a) * 14, Math.sin(a) * 14); k.step(1 / 120); if (k.done) break; if (![k.x, k.y, k.vx, k.tilt].every(Number.isFinite)) { say('NaN'); break; } out = Math.max(out, F.x0 + r - k.x, k.x - F.x1 + r, F.y0 + r - k.y, k.y - F.y1 + r); for (const o of k.obs) inn = Math.max(inn, r - boxD(o, k.x, k.y)); } }
  if (out > 3) say(`sahne disina ${out.toFixed(0)} tasti`); if (inn > 6) say(`engelin icine ${inn.toFixed(0)} girdi`);
}
console.log(bad.join('\n') || 'yerlesim ve fizik temiz'); process.exit(bad.length ? 1 : 0);
