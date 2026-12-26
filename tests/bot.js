// Her bolumu uc oyuncu tipiyle oynar: dikkatli (3 yildiz almali), normal, aceleci (uyandirmali).
require('../web/js/core.js'); require('../web/js/levels.js'); require('../web/js/sim.js');
const G = globalThis.G, S = 10;
function route(sim, from = sim.L.s, to = sim.L.g) {
  const nx = 41, ny = 71, r = sim.it.r + 5, cost = new Float32Array(nx * ny).fill(1);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x = i * S, y = j * S; let c = 1, F = G.FLOOR;
    if (x < F.x0 + r - 4 || x > F.x1 - r + 4 || y < F.y0 + r - 4 || y > F.y1 - r + 4) c = Infinity;
    for (const o of sim.obs) {
      const d = o.r ? G.dist(x, y, o.x, o.y - o.r / 2) - o.r : G.dist(x, y, G.clamp(x, o.x - o.w / 2, o.x + o.w / 2), G.clamp(y, o.y - o.h, o.y));
      if (d < r) c = Infinity; else if (d < r + 12) c += 1.5;
    }
    for (const t of sim.toys) if (G.dist(x, y, t.x, t.y) < r + 10) c += 30;
    for (const p of sim.L.p) if (x > p[1] && x < p[1] + p[3] && y > p[2] && y < p[2] + p[4]) c += p[0] === 'gicir' ? 2 : p[0] === 'su' ? 1 : -0.3;
    cost[j * nx + i] = c;
  }
  const id = (x, y) => Math.round(y / S) * nx + Math.round(x / S), a = id(...from), b = id(...to);
  if (cost[a] === Infinity || cost[b] === Infinity) return null;
  const D = new Float32Array(nx * ny).fill(Infinity), prev = new Int32Array(nx * ny).fill(-1), open = new Set([a]); D[a] = 0;
  while (open.size) {
    let u = -1; for (const o of open) if (u < 0 || D[o] < D[u]) u = o; open.delete(u); if (u === b) break;
    const ui = u % nx, uj = (u / nx) | 0;
    for (let dj = -1; dj < 2; dj++) for (let di = -1; di < 2; di++) {
      const i = ui + di, j = uj + dj; if ((!di && !dj) || i < 0 || j < 0 || i >= nx || j >= ny) continue;
      const v = j * nx + i, d = D[u] + cost[v] * Math.hypot(di, dj); if (d < D[v]) { D[v] = d; prev[v] = u; open.add(v); }
    }
  }
  if (D[b] === Infinity) return null;
  const out = []; for (let u = b; u >= 0; u = prev[u]) out.unshift([(u % nx) * S, ((u / nx) | 0) * S]); out[out.length - 1] = to; return out;
}
function play(idx, kind, seed) {
  const sim = new G.Sim(idx, seed), rnd = G.rng(seed * 7 + 3); const via = kind === 'boncuk' && sim.L.b, go = (a) => { if (!via || sim.bead.got) return route(sim, a); const p = route(sim, a, sim.L.b), q = p && route(sim, sim.L.b); return q && p.concat(q); }; if (via) kind = 'dikkatli'; let path = go(sim.L.s); if (!path) return { err: 'YOL YOK' };
  if (sim.L.s2 && !route(sim, sim.L.s2)) return { err: 'IKINCI YOL YOK' };
  let part = 0, k = 0, seen = [], lazy = 1, lazyT = 0, dt = 1 / 120, react = 0, rest = false, tele = 0; sim.down(sim.x, sim.y);
  while (!sim.done && sim.t < 240) {
    let v; if (sim.part !== part) { part = 1; path = go(sim.L.s2); k = 0; sim.down(sim.x, sim.y); }
    const it = sim.it, sx = { gicir: 2.5, hali: 0.45, su: 0.8 }[sim.surf] || 1, q = it.q * (sim.surf === 'gicir' ? 0.55 : 1);
    if (kind === 'aceleci') v = 300;
    else {
      // insan: ortugu 0.22 sn gec gorur, hizi dalgalanir, eli titrer
      seen.push(sim.mask); if (seen.length > 26) seen.shift(); if ((lazyT -= dt) < 0) { lazyT = 0.3 + rnd() * 0.8; lazy = 0.7 + rnd() * 0.75; }
      const human = kind === 'insan', room = (human ? Math.min(seen[0], sim.mask + 0.25) * 0.75 : sim.mask * (kind === 'dikkatli' ? 0.7 : 1)) / sim.prox();
      v = Math.min(200, q * 0.95 + 170 * Math.pow(room / (it.loud * sx), 1.1));
      if (kind === 'normal') v = Math.max(v, q * 1.25);
      if (human) v *= lazy;
      if (it.wobble) v = Math.min(v, 150);
      if (sim.surf === 'su') v = Math.min(v, 70);
      react = sim.state === 'sleep' ? 0 : react + dt;
      if (react > (kind === 'dikkatli' ? 0.3 : human ? 0.4 + 0.35 * (seed % 5) / 4 : 0.55)) v = 0;
      if (it.mood) { if (sim.mood > 0.85) rest = true; if (sim.mood < 0.15) rest = false; if (rest) v = 0; }
      for (const m of sim.mov) { const d = G.dist(m.x, m.y, sim.x, sim.y); if (d < it.r + m.r + 34) { const n = path[Math.min(k + 3, path.length - 1)]; if (G.dist(m.x, m.y, n[0], n[1]) < d) v = 0; } }
      tele = sim.rings.some(r => r.on) ? tele + dt : 0;
      if (tele > (kind === 'dikkatli' ? 0.9 : 1.8)) { const r = sim.rings.find(r => r.on); sim.up(); sim.down(r.x, r.y); sim.down(sim.x, sim.y); }
    }
    while (k < path.length - 1 && G.dist(path[k][0], path[k][1], sim.tx, sim.ty) < 9) k++;
    const dx = path[k][0] - sim.tx, dy = path[k][1] - sim.ty, d = Math.hypot(dx, dy) || 1;
    if (v) sim.move(dx / d * Math.min(v * dt, d), dy / d * Math.min(v * dt, d)); if (v && kind === 'insan') sim.move((rnd() - 0.5) * 0.9, (rnd() - 0.5) * 0.9);
    sim.step(dt); sim.ev.length = 0;
  }
  return { done: sim.done, t: sim.t, bead: sim.done === 'win' && !!(sim.bead && sim.bead.got), st: sim.done === 'win' ? sim.stars() : 0, total: sim.total };
}
module.exports = { route, play };
if (require.main === module) {
  let bad = 0; const N = 12;
  G.LEVELS.forEach((L, i) => {
    const row = [String(i + 1).padStart(2), L.item.padEnd(10)];
    for (const k of ['dikkatli', 'normal', 'insan', 'aceleci']) {
      const rs = Array.from({ length: N }, (_, s) => play(i, k, 100 + s * 31 + i)); if (rs[0].err) { row.push(rs[0].err); bad++; break; }
      const win = rs.filter(r => r.done === 'win').length, st = rs.reduce((a, r) => a + r.st, 0) / N, t = rs.reduce((a, r) => a + r.t, 0) / N;
      row.push(`${k}: ${win}/${N} yildiz ${st.toFixed(1)} ${t.toFixed(0)}sn`);
      if (k === 'dikkatli' && (win < N || st < 2.5)) { bad++; row.push('<-- ZOR'); }
      if (k === 'insan' && (win < N * 0.6 || st < 1.2)) { bad++; row.push('<-- INSANA ZOR'); }
      if (k === 'normal' && win < N * 0.5) { bad++; row.push('<-- SERT'); }
      if (i > 0 && k === 'aceleci' && win > N * 0.35) { bad++; row.push('<-- KOLAY'); }
    }
    { const n = Array.from({ length: N }, (_, s) => play(i, 'boncuk', 500 + s * 17 + i)).filter((r) => r.bead).length; row.push(`boncuk: ${n}/${N}`); if (n < N * 0.8) { bad++; row.push('<-- BONCUK ZOR'); } }
    console.log(row.join(' | '));
  });
  // Nobet: butun aynali bolumler de gecilebilir olmali
  G.LEVELS.forEach((L, i) => { if (i < 2) return; const s = new G.Sim(i, 1, G.mirror(L)); if (!route(s) || (L.s2 && !route(s, s.L.s2))) { bad++; console.log('ayna YOL YOK', L.item); } });
  console.log(bad ? `${bad} sorun` : 'Tum bolumler dengeli'); process.exit(bad ? 1 : 0);
}
