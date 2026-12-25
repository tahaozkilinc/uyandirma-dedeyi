// Her bolumu uc oyuncu tipiyle oynar: dikkatli (3 yildiz almali), normal, aceleci (uyandirmali).
require('../web/js/core.js'); require('../web/js/levels.js'); require('../web/js/sim.js');
const G = globalThis.G, S = 10;
function route(sim) {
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
  const id = (x, y) => Math.round(y / S) * nx + Math.round(x / S), a = id(...sim.L.s), b = id(...sim.L.g);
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
  const out = []; for (let u = b; u >= 0; u = prev[u]) out.unshift([(u % nx) * S, ((u / nx) | 0) * S]); out[out.length - 1] = sim.L.g; return out;
}
function play(idx, kind, seed) {
  const sim = new G.Sim(idx, seed), path = route(sim); if (!path) return { err: 'YOL YOK' };
  let k = 0, dt = 1 / 120, react = 0, rest = false, tele = 0; sim.down(sim.x, sim.y);
  while (!sim.done && sim.t < 240) {
    let v;
    const it = sim.it, sx = { gicir: 2.5, hali: 0.45, su: 0.8 }[sim.surf] || 1, q = it.q * (sim.surf === 'gicir' ? 0.55 : 1);
    if (kind === 'aceleci') v = 300;
    else {
      const room = sim.mask / sim.prox() * (kind === 'dikkatli' ? 0.7 : 1.0);
      v = Math.min(200, q * 0.95 + 170 * Math.pow(room / (it.loud * sx), 1.1));
      if (kind === 'normal') v = Math.max(v, q * 1.25);
      if (it.wobble) v = Math.min(v, 150);
      if (sim.surf === 'su') v = Math.min(v, 70);
      react = sim.state === 'sleep' ? 0 : react + dt;
      if (react > (kind === 'dikkatli' ? 0.3 : 0.55)) v = 0;
      if (it.mood) { if (sim.mood > 0.85) rest = true; if (sim.mood < 0.15) rest = false; if (rest) v = 0; }
      for (const m of sim.mov) { const d = G.dist(m.x, m.y, sim.x, sim.y); if (d < it.r + m.r + 34) { const n = path[Math.min(k + 3, path.length - 1)]; if (G.dist(m.x, m.y, n[0], n[1]) < d) v = 0; } }
      tele = sim.rings.some(r => r.on) ? tele + dt : 0;
      if (tele > (kind === 'dikkatli' ? 0.9 : 1.8)) { const r = sim.rings.find(r => r.on); sim.up(); sim.down(r.x, r.y); sim.down(sim.x, sim.y); }
    }
    while (k < path.length - 1 && G.dist(path[k][0], path[k][1], sim.tx, sim.ty) < 9) k++;
    const dx = path[k][0] - sim.tx, dy = path[k][1] - sim.ty, d = Math.hypot(dx, dy) || 1;
    if (v) sim.move(dx / d * Math.min(v * dt, d), dy / d * Math.min(v * dt, d) + 0); 
    sim.step(dt); sim.ev.length = 0;
  }
  return { done: sim.done, t: sim.t, st: sim.done === 'win' ? sim.stars() : 0, total: sim.total };
}
module.exports = { route, play };
if (require.main === module) {
  let bad = 0; const N = 12;
  G.LEVELS.forEach((L, i) => {
    const row = [String(i + 1).padStart(2), L.item.padEnd(10)];
    for (const k of ['dikkatli', 'normal', 'aceleci']) {
      const rs = Array.from({ length: N }, (_, s) => play(i, k, 100 + s * 31 + i)); if (rs[0].err) { row.push(rs[0].err); bad++; break; }
      const win = rs.filter(r => r.done === 'win').length, st = rs.reduce((a, r) => a + r.st, 0) / N, t = rs.reduce((a, r) => a + r.t, 0) / N;
      row.push(`${k}: ${win}/${N} yildiz ${st.toFixed(1)} sure ${t.toFixed(0)}sn`);
      if (k === 'dikkatli' && (win < N || st < 2.5)) { bad++; row.push('<-- ZOR'); }
      if (k === 'normal' && win < N * 0.5) { bad++; row.push('<-- SERT'); }
      if (i > 0 && k === 'aceleci' && win > N * 0.35) { bad++; row.push('<-- KOLAY'); }
    }
    console.log(row.join(' | '));
  });
  console.log(bad ? `${bad} sorun` : 'Tum bolumler dengeli'); process.exit(bad ? 1 : 0);
}
