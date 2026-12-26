// Oyun dongusu, ekranlar, gosterge. Tum arayuz de ayni golge perdesine cizilir.
(() => {
  const G = globalThis.G, { A, W, D, TAU, clamp, lerp, damp, dist, smooth } = G, C = A.C, sin = Math.sin, cos = Math.cos;
  const { S, E, R, L, J, dot, dots, ring, seg } = A, au = G.au;
  const cv = document.getElementById('sahne'), ctx = cv.getContext('2d', { alpha: false });
  const probe = document.getElementById('guvenli');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const app = (G.app = { scr: 'title', t: 0, sim: null, idx: 0, phase: '', pt: 0 });
  const v = { s: 1, side: 0, top: 0, bot: 0, st: 0, w: 0, h: 0, dpr: 1 };
  let T = 0, room = null, roomKey = '', shake = 0, cur = 0, curTo = 0, curCb = null, btns = [], press = null, scroll = 0, scrollMax = 0, scrollV = 0;

  let quality = 1, slow = 0;
  const resize = () => {
    const w = innerWidth, h = innerHeight, cs = getComputedStyle(probe), st = parseFloat(cs.paddingTop) || 0, sb = parseFloat(cs.paddingBottom) || 0;
    v.dpr = Math.min(devicePixelRatio || 1, w > 700 ? 2 : 3) * quality; cv.width = Math.round(w * v.dpr); cv.height = Math.round(h * v.dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px';
    v.s = Math.min(w / 400, (h - sb * 0.6) / 700); v.w = w; v.h = h; v.side = (w / v.s - 400) / 2; v.bot = Math.min(sb * 0.6 / v.s + 2, 40); v.top = h / v.s - 700 - v.bot; v.st = st / v.s; roomKey = '';
  };
  const toWorld = (x, y) => [x / v.s - v.side, y / v.s - v.top];
  const topY = () => -v.top + v.st;              // guvenli ust kenar
  const botY = () => 700 + v.bot - 8;

  // Oda ve kucuk resimler bir kez cizilip saklanir
  const useRoom = (act, Lv) => {
    const k = act + ':' + (Lv ? Lv.item + Lv.g[0] : '') + ':' + cv.width + 'x' + cv.height;
    if (k !== roomKey) { roomKey = k; room = room || document.createElement('canvas'); room.width = cv.width; room.height = cv.height; const r = room.getContext('2d', { alpha: false }); A.use(r); const z = v.s * v.dpr; r.setTransform(z, 0, 0, z, v.side * z, v.top * z); W.room(act, Lv, v); A.use(ctx); }
    A.glow = W.THEME[act].glow; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(room, 0, 0); const [q, w] = shakeXY(); if (q || w) ctx.drawImage(room, q * v.s * v.dpr, w * v.s * v.dpr); ctx.restore(); W.hands(act, T, v);
  };
  const shakeXY = () => { const q = calm.matches ? 0 : shake * shake * 7; return [sin(T * 71) * q, cos(T * 63) * q]; };
  const thumbs = new Map();
  const thumb = (id, locked) => {
    const k = id + locked; let c = thumbs.get(k); if (c) return c;
    c = document.createElement('canvas'); c.width = c.height = 240; const x = c.getContext('2d'); A.use(x); x.translate(120, 120); A.itemIn(id, 0, 0, 92, 0.4);
    if (locked) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#2a1018'; x.fillRect(0, 0, 240, 240); } A.use(ctx); thumbs.set(k, c); return c;
  };

  // --- Gecis: perde kapanir, sahne degisir, perde acilir ---
  const go = (fn) => { if (curCb) return; curTo = 1; curCb = fn; au.curtain(); G.haptic.hit(0.25, 0.2); };
  const setScr = (s) => { app.scr = s; app.t = 0; scroll = 0; scrollV = 0; if (s !== 'play') au.mode(s === 'rx' || s === 'end' ? 'off' : 'menu'); };
  const total = () => Object.values(G.save.stars).reduce((a, b) => a + b, 0);
  const unlocked = (i) => i === 0 || G.save.stars[i - 1] > 0;
  const nextLevel = () => { for (let i = 0; i < 24; i++) if (!G.save.stars[i]) return i; return 0; };
  const actOf = (i) => Math.floor(i / 6);
  const start = (i, seed, L, wake, ease) => { app.paused = false; app.acc = 0; if (!L) app.duty = null; app.idx = i; app.sim = new G.Sim(i, seed || (Date.now() & 0xffffff), L, wake); if (G.save.beads[i]) app.sim.bead = null; if (ease) app.sim.ease = 0.6; if (app.failAt !== i) { app.failAt = i; app.failN = 0; } setScr('play'); app.phase = 'intro'; app.pt = 0; Object.assign(vis, freshVis()); cur = 1; curTo = 1; au.mode('game', actOf(i)); };
  G.start = start;
  // Gece nobeti: tek uyku, art arda esyalar. Uyku hafifligi bolumden bolume tasinir.
  const duty = (go_on) => {
    if (!go_on) app.duty = { n: 0, recent: [], wake: 0, r: G.rng(Date.now() & 0xffffff), rec: false }; const d = app.duty, [i, L] = G.dutyLevel(d.n, d.r, d.recent, nextLevel() || 24); d.recent = [i, ...d.recent].slice(0, 3); start(i, 0, L, d.wake * 0.6);
  };
  G.startDuty = duty;

  const again = () => (app.duty ? duty() : start(app.idx));
  // --- Dugmeler ---
  const icon = {
    oyna: () => S(C.krem, 'M-7 -11L12 0L-7 11Z', { w: 2, g: 0 }), sonraki: () => S(C.krem, 'M-10 -9L2 0L-10 9ZM1 -9L13 0L1 9Z', { w: 2, g: 0 }),
    tekrar: () => { L('M8 -7A10 10 0 1 0 10 3', A.INK, 6); L('M8 -7A10 10 0 1 0 10 3', C.krem, 3.2); S(C.krem, 'M3 -8L13 -12L12 -1Z', { w: 1.6, g: 0 }); },
    harita: () => { for (const x of [-5.5, 5.5]) for (const y of [-5.5, 5.5]) R(C.krem, x - 4, y - 4, 8, 8, 2, { w: 1.8, g: 0 }); },
    dur: () => { for (const x of [-5, 5]) R(C.krem, x - 3, -9, 6, 18, 2, { w: 1.8, g: 0 }); },
    defter: () => { S(C.krem, 'M0 -7Q-7 -12 -13 -9V8Q-7 5 0 10Q7 5 13 8V-9Q7 -12 0 -7Z', { w: 2, g: 0 }); seg(0, -7, 0, 9, A.INK, 1.6); dots(-9, -3, -4, -2, 3, 1.1, A.INK); dots(4, -2, 9, -3, 3, 1.1, A.INK); },
    ses: () => { S(C.krem, 'M-12 -4H-7L0 -10V10L-7 4H-12Z', { w: 1.8, g: 0 }); if (G.save.sound) { L('M5 -5Q9 0 5 5M9 -9Q16 0 9 9', A.INK, 5); L('M5 -5Q9 0 5 5M9 -9Q16 0 9 9', C.krem, 2.4); } else L('M5 -5L13 5M13 -5L5 5', C.krem, 3); },
    titre: () => { R(C.krem, -5, -10, 10, 20, 2.4, { w: 1.8, g: 0 }); dot(0, 6, 1.4, A.INK); if (G.save.haptic) { L('M-10 -6q-3 3 0 6t0 6M10 -6q3 3 0 6t0 6', A.INK, 4.6); L('M-10 -6q-3 3 0 6t0 6M10 -6q3 3 0 6t0 6', C.krem, 2); } else L('M-12 11L12 -11', C.nar, 3.4); },
    geri: () => { L('M7 -10L-5 0L7 10', A.INK, 8); L('M7 -10L-5 0L7 10', C.krem, 4.4); },
  };
  const button = (id, x, y, r, ic, col, fn, label) => {
    btns.push({ id, x, y, r: Math.max(r, 24), fn }); const p = press && press.btn === id ? 1 : 0;
    J(x, y + p * 2, 0, () => { A.scallop(A.rgba('#1b0c10', 0.4), 0, 3.5, r + 1, 16, 1.2, { w: 0, g: 0 }); A.scallop(col, 0, 0, r, 16, 1.4, { w: 2.4 }); ring(0, 0, r - 4.6, Math.round(r * 0.9), 1.1); J(0, 0, 0, icon[ic], r / 26); if (label) A.text(label, 0, r + 17, 15, C.krem, { f: 'b', k: A.INK, w: 4 }); }, 1 - p * 0.07);
  };
  const plate = (id, x, y, w, h, text, col, fn) => { btns.push({ id, x, y, w, h, fn }); const p = press && press.btn === id ? 1 : 0; J(x, y + p * 2, 0, () => { R(A.rgba('#1b0c10', 0.4), -w / 2, -h / 2 + 4, w, h, 13, { w: 0, g: 0 }); R(col, -w / 2, -h / 2, w, h, 13, { w: 2.6 }); dots(-w / 2 + 14, -h / 2 + 6, w / 2 - 14, -h / 2 + 6, Math.round(w / 11), 1.2); dots(-w / 2 + 14, h / 2 - 6, w / 2 - 14, h / 2 - 6, Math.round(w / 11), 1.2); A.text(text, 0, h * 0.17, h * 0.47, C.krem, { k: A.INK, w: 4 }); }, 1 - p * 0.05); };
  const stars = (x, y, r, n, gap = 2.3) => { for (let i = 0; i < 3; i++) A.star(i < n ? C.safran : A.rgba('#2a1018', 0.55), x + (i - 1) * r * gap, y - (i === 1 ? r * 0.25 : 0), r, { w: r > 9 ? 2.4 : 1.4, g: i < n ? undefined : 0 }); };
  const shade = (a) => { ctx.fillStyle = `rgba(20,6,14,${a})`; ctx.fillRect(-v.side - 14, -v.top - 14, 428 + v.side * 2, 728 + v.top + v.bot); };

  // --- Oyun gorseli durumu ---
  const freshVis = () => ({ walk: 0, roll: 0, amp: 0, face: 1, puffs: [], waves: [], conf: [], dim: 0, dark: 0, bub: 0, eye: 0, noise: 0, red: 0, open: 0, headX: 0, zoom: 0, hint: 0, moved: 0, pend: 0, warnN: 0, fx: [], words: [], snd: [], sndT: 0, beadT: 0, lost: [0, 0, 0], ptr: null, unlock: null, starN: 0 });
  const vis = freshVis();
  const puff = (x, y, col, n, sp = 60) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU; vis.puffs.push({ x, y, vx: cos(a) * sp * Math.random(), vy: sin(a) * sp * Math.random() - 20, l: 1, col, r: 2 + Math.random() * 3 }); } };
  const say = (x, y, list, col) => { vis.words.push({ x: clamp(x, 104, 296), y, t: 0, s: list[Math.floor(Math.random() * list.length)], col }); if (vis.words.length > 3) vis.words.shift(); };
  const onEvents = (s) => {
    for (const e of s.ev) {
      if (e.type === 'snore') { au.snore(e.dur, e.beat, e.amp); vis.waves.push({ t: 0, d: e.dur, n: Math.round(3 + e.amp * 2) }); G.haptic.hit(0.16, 0.05); }
      else if (e.type === 'exhale') au.exhale(e.dur);
      else if (e.type === 'warn') { au.grunt(); au.duck(true); vis.warnN++; G.haptic.hit(0.7, 0.2); }
      else if (e.type === 'look') { au.huh(); G.haptic.hit(0.45, 0.8); }
      else if (e.type === 'caught') { au.hit('metal', 0.3); G.haptic.hit(1, 0.9); shake = 0.5; }
      else if (e.type === 'settle') { au.smack(); au.duck(false); if (e.ok && vis.moved > 60) say(s.L.d[0], Math.min(s.L.d[1] + 34, 684), ['Görmedi!', 'Rüya sandı.', 'Döndü, uyudu.'], C.safran); }
      else if (e.type === 'bump') { au.hit(e.kind, e.amp); G.haptic.hit(clamp(0.25 + e.amp, 0, 1), e.kind === 'soft' ? 0.1 : 0.8); if (e.over > 0.1) shake = Math.max(shake, e.over * 0.7); puff(e.x, e.y, e.over > 0.05 ? C.nar : C.krem, 7); vis.fx.push({ x: e.x, y: e.y, t: 0, bad: e.over > 0.05, a: e.amp }); if (e.over <= 0.02 && e.amp > 0.24 && s.mask > 0.3) say(e.x, e.y - 40, ['Horultu örttü!', 'Şanslısın!'], C.safran); }
      else if (e.type === 'bead') { au.star(2); G.haptic.hit(0.6, 0.7); puff(e.x, e.y, '#6fc3ec', 14, 100); vis.beadT = 0.01; vis.beadAt = [e.x, e.y]; say(e.x, e.y - 34, ['Nazar boncuğu!'], '#a9e0f7'); }
      else if (e.type === 'buzz') { au.ring(s.rings.find((r) => r.on).k, false); G.haptic.hit(0.5, 0.4); }
      else if (e.type === 'ring') { au.ring(e.k, true); G.haptic.hit(0.9, 0.9); shake = 0.3; vis.fx.push({ x: e.x, y: e.y - 20, t: 0, bad: true, a: 0.8 }); }
      else if (e.type === 'hush') { au.tick(4); G.haptic.hit(0.4, 0.3); puff(e.x, e.y - 20, C.safran, 6, 40); }
      else if (e.type === 'thunder') { au.thunder(); G.haptic.hit(0.9, 0.05); if (!calm.matches) shake = 0.35; }
      else if (e.type === 'wake') { app.phase = 'waking'; app.pt = 0; au.duck(true); au.alarm(); G.haptic.hit(1, 1); shake = 1; if (!app.duty) app.failN++; pickReaction(); }
      else if (e.type === 'part') { au.star(0); G.haptic.hit(0.6, 0.4); puff(s.L.g[0], s.L.g[1], C.safran, 14, 90); puff(s.x, s.y, C.krem, 10, 70); }
      else if (e.type === 'win') finish(s);
    }
    s.ev.length = 0;
  };
  const finish = (s) => {
    app.phase = 'winning'; app.pt = 0; G.haptic.drag(0);
    if (app.duty) { const d = app.duty; d.n++; d.wake = s.wake; if (d.n > G.save.duty) { G.save.duty = d.n; d.rec = true; } }
    app.failN = 0; const n = s.stars(), i = app.idx, sv = G.save, isNew = !sv.stars[i];
    const dreamWas = G.LEVELS.some((l, k) => l.dream === s.L.dream && sv.stars[k]);
    if (!app.duty) sv.stars[i] = Math.max(sv.stars[i] || 0, n); if (!app.duty) sv.best[i] = Math.max(sv.best[i] || 0, s.silence()); vis.unlock = []; app.gotBead = !app.duty && !!(s.bead && s.bead.got);
    app.ask = !app.duty && isNew && i === 5;
    if (!dreamWas && !app.duty) vis.unlock.push({ k: 'ruya', id: s.dream.id, ad: s.dream.ad }); if (!app.duty && isNew && i % 6 === 5 && i < 23) vis.unlock.unshift({ k: 'perde', ad: G.ACTS[actOf(i) + 1].ad, act: actOf(i) + 1 });
    if (app.gotBead) { sv.beads[i] = 1; const h = G.HATS.find((q) => q.n && q.n === G.beadCount()); if (h) { sv.hat = h.id; sv.newHat = true; vis.unlock.unshift({ k: 'sapka', id: h.id, ad: h.ad }); } }
    G.store(); au.win(); G.haptic.hit(0.6, 0.4); for (let k = 0; k < 40; k++) vis.conf.push({ x: s.x, y: s.y - 20, vx: (Math.random() - 0.5) * 260, vy: -80 - Math.random() * 240, r: Math.random() * TAU, k: [C.nar, C.safran, C.turkuaz, C.krem, C.mor][k % 5], l: 1 });
    app.pick = [['Ucuz atlattın.', 'Horultu kıl payı sürdü.', 'Dede duydu, üşendi.'], ['Bir kaş oynadı.', 'Yastık şüphelendi.', 'Kulak kabardı, geçti.'], ['Çıt çıkmadı!', 'Gölge gibi geçtin.', 'Toz bile uyanmadı.']][n - 1][Math.floor(Math.random() * 3)];
  };
  // Uyanma tepkisi: once esyaya ozel laf, sonra torbadan tekrarsiz cekilis
  const pickReaction = () => {
    const sv = G.save, k = 'L' + app.idx; sv.fails++;
    if (!sv.seen.includes(k)) { app.rx = { key: k, text: G.LEVELS[app.idx].uyan, kind: Object.keys(D.RX)[(app.idx * 3 + 5) % 8] }; }
    else { if (!sv.bag.length) { sv.bag = G.REACTIONS.map((_, i) => i); for (let i = sv.bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [sv.bag[i], sv.bag[j]] = [sv.bag[j], sv.bag[i]]; } } const i = sv.bag.pop(); app.rx = { key: 'g' + i, text: G.REACTIONS[i][1], kind: G.REACTIONS[i][0] }; }
    if (!sv.seen.includes(app.rx.key)) sv.seen.push(app.rx.key); G.store();
  };

  const hand = (x, y, pressd, a = 1, palm) => { ctx.save(); ctx.globalAlpha = a; J(x, y, palm ? 0 : -0.35, () => { if (palm) S(C.krem, 'M-15 24Q-24 8 -25 -3Q-24 -8 -19 -5L-14 4V-20Q-12 -25 -8 -20V-3V-26Q-5 -31 -1 -26V-4V-25Q2 -30 6 -24V-3V-19Q10 -23 13 -18V8Q13 18 8 26Z', { w: 2.6, g: 0 }); else { if (pressd) { E(null, 0, 0, 15, 15, { w: 5 }); E(null, 0, 0, 15, 15, { w: 2.4, k: C.safran }); } S(C.krem, 'M-5 3Q-6 -4 0 -4Q6 -4 5 3V18L16 21Q22 24 20 33L16 48H-6L-16 32Q-16 26 -10 27L-5 31Z', { w: 2.6, g: 0 }); R(C.turkuaz, -8, 47, 26, 11, 3, { w: 2.4 }); } }); ctx.restore(); };

  // --- Oyun sahnesi ---
  const updatePlay = (dt) => {
    const s = app.sim; app.pt += dt;
    if (app.phase === 'intro') { if (app.pt > 1.7) { app.phase = 'play'; app.pt = 0; curTo = 0; au.curtain(); } return; }
    if (app.phase === 'play' && !app.paused) {
      app.acc = Math.min((app.acc || 0) + dt, 0.1); while (app.acc >= 1 / 120) { app.acc -= 1 / 120; s.step(1 / 120); } onEvents(s);
      au.drag(s, dt); au.wind(s.windy ? s.gust : 0); au.tension(s.wake, s.state); if (au.heart(dt, 62 + s.wake * 80, Math.max(0, s.wake - 0.3) + (s.state !== 'sleep' ? 0.5 : 0))) G.haptic.hit(0.25 + s.wake * 0.5, 0.1);
      const danger = Math.max(0, s.noise * s.prox() - s.mask); G.haptic.drag(s.held ? Math.round(clamp((s.speed > 12 ? 0.06 : 0) + s.noise * 0.35 + danger * 0.9, 0, 1) * 20) / 20 : 0);
    } else { G.haptic.drag(0); if (s.done === 'win') { s.step(dt); onEvents(s); } if (au.on && !app.paused) { au.drag(s, dt); au.wind(0); au.tension(0, 'sleep'); } }
    // canlandirma degiskenleri
    const asleep = s.state === 'sleep'; vis.walk += s.speed * dt * (s.it.mass > 3 ? 0.13 : 0.19); vis.roll += s.vx * dt / 15; vis.amp = damp(vis.amp, clamp(s.speed / 34, 0, 1), 9, dt);
    if (Math.abs(s.vx) > 16) vis.face = damp(vis.face, Math.sign(s.vx), 7, dt); vis.dim = damp(vis.dim, asleep ? s.wake * 0.35 : 1, 6, dt); vis.bub = damp(vis.bub, asleep && app.phase !== 'waking' ? 1 : 0, asleep ? 4 : 18, dt);
    vis.eye = damp(vis.eye, app.phase === 'waking' ? 1.15 : s.state === 'look' ? Math.max(0.55, s.wake) : s.wake, 7, dt); vis.noise = damp(vis.noise, s.noise, 18, dt); vis.red = damp(vis.red, app.phase === 'waking' ? 1 : clamp((s.over || 0) * 1.5 + (s.caught && s.state === 'look' && s.speed > G.STILL ? 0.8 : 0) + Math.max(0, s.wake - 0.6), 0, 1), 8, dt);
    vis.open = damp(vis.open, app.phase === 'waking' ? 1.2 : s.state === 'look' ? 0.85 : 0, 13, dt); vis.moved += s.speed * dt;
    // Oda once gorunur; oyuncu dokununca elektrik gider.
    const out = s.L.dark && s.started && !s.done; if (out && vis.dark === 0) { au.hit('clay', 0.5); G.haptic.hit(0.6, 0.9); } vis.dark = out || vis.dark > 0.01 ? damp(vis.dark, out ? 1 : 0, 3.5, dt) : 0;
    const lim = G.starLimits(s.it.mass, s.L.s2); vis.starN = s.total < lim[0] ? 3 : s.total < lim[1] ? 2 : 1; for (let i = 0; i < 3; i++) { if (i >= vis.starN && !vis.lost[i]) { vis.lost[i] = 0.01; if (app.phase === 'play') au.hit('clay', 0.25); } if (vis.lost[i]) vis.lost[i] = Math.min(1, vis.lost[i] + dt * 1.6); }
    for (const w of vis.waves) w.t += dt; vis.waves = vis.waves.filter((w) => w.t < w.d + 1.1); if (!asleep || app.phase === 'waking') vis.waves.length = 0;
    for (const w of vis.words) w.t += dt; vis.words = vis.words.filter((w) => w.t < 1.5); if (vis.beadT) vis.beadT = Math.min(1, vis.beadT + dt * 1.6);
    // Fazla ses, dalga dalga kulaga gider: neden uyandigi gorunur
    if (app.phase === 'play' && !app.paused && s.over > 0.02 && (vis.sndT -= dt) <= 0) { vis.sndT = 0.09; vis.snd.push({ x: s.x, y: s.y - s.it.r, t: 0, k: Math.random() * 2 - 1 }); } for (const q of vis.snd) q.t += dt * 2.2; vis.snd = vis.snd.filter((q) => q.t < 1);
    for (const p of vis.puffs) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 90 * dt; p.l -= dt * 1.7; } vis.puffs = vis.puffs.filter((p) => p.l > 0); for (const f of vis.fx) f.t += dt * 1.8; vis.fx = vis.fx.filter((f) => f.t < 1);
    for (const p of vis.conf) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.985; p.vy = Math.min(p.vy + 260 * dt, 70); p.r += dt * 6; p.l -= dt * 0.42; } vis.conf = vis.conf.filter((p) => p.l > 0);
    if (app.phase === 'waking') { vis.zoom = damp(vis.zoom, 1, 5, dt); if (app.pt > 1.25) go(() => { setScr('rx'); app.spoke = false; app.hitT = 0; }); }
    if (app.phase === 'winning' && app.duty && app.pt > 1.1) go(() => duty(true));
    else if (app.phase === 'winning' && app.pt > 1.5) { app.phase = 'result'; app.pt = 0; app.starShown = 0; }
    if (app.phase === 'result') { if (app.ask && app.pt > 3 && !curCb) { app.ask = false; G.native('degerlendir'); } const n = s.stars(); while (app.starShown < n && app.pt > 0.45 + app.starShown * 0.38) { au.star(app.starShown++); G.haptic.hit(0.5 + app.starShown * 0.15, 0.7); } }
  };

  const dedeState = (s, act) => {
    const on = s.dream.on, ph = s.phase, asleep = s.state === 'sleep', br = asleep ? (ph < on ? Math.sin(ph / on * Math.PI / 2) : Math.max(0, cos((ph - on) / (1 - on) * Math.PI / 2))) : s.state === 'warn' ? 0.55 : 0.4, ex = asleep && ph > on ? sin((ph - on) / (1 - on) * Math.PI) : 0, wk = app.phase === 'waking' ? smooth(0, 0.3, app.pt) : 0, warn = s.state === 'warn' ? Math.min(1, s.stT * 5) : 0;
    return { yer: G.ACTS[act].yer, breath: br, twitch: warn, awake: wk, headX: warn * sin(T * 22) * 1.6, headR: warn * sin(T * 13) * 0.07 + (s.state === 'look' ? 0.2 : 0), face: { open: vis.open, one: s.state === 'look' && !wk, pamuk: s.ease < 1, look: clamp((s.x - s.ear.x) / 90, -1, 1), brow: wk ? 1 : warn * 0.7 + s.wake * 0.6, mouth: wk ? 0.9 : asleep && ph < on ? s.mask * 0.75 : warn * 0.15, puff: ex, mus: s.wake > 0.6 || warn ? 0.6 : 0 } };
  };
  // Torun hedefin yaninda bekler; engele, telefona ya da dedeye binmeyen ilk yeri secer.
  const kidSpot = (s) => {
    const [gx, gy] = s.L.g, r = s.it.r, a = gx < 200 ? 1 : -1; let best = null, cost = 1e9;
    const box = s.obs.map((o) => (o.r ? [o.x - o.r - 4, o.y - 62, o.x + o.r + 4, o.y + 4] : [o.x - o.w / 2, o.y - (o.k === 'dede' ? 105 : 60), o.x + o.w / 2, o.y + 4])).concat(s.rings.map((q) => [q.x - 20, q.y - 40, q.x + 20, q.y + 4])).concat(s.L.b ? [[s.L.b[0] - 18, s.L.b[1] - 24, s.L.b[0] + 18, s.L.b[1] + 16]] : []);
    [[a, 12], [a, -r - 16], [a, r + 34], [-a, 12], [-a, r + 34], [0, r + 62]].forEach(([d, dy], i) => { const x = clamp(gx + d * (r + 26), 26, 374), y = clamp(gy + dy, 214, 690); let c = i * 40; for (const b of box) c += Math.max(0, Math.min(x + 18, b[2]) - Math.max(x - 18, b[0])) * Math.max(0, Math.min(y, b[3]) - Math.max(y - 62, b[1])); if (d && Math.abs(x - gx) < r + 14 && Math.abs(y - gy) < r + 14) c += 900; if (c < cost) { cost = c; best = { x, y }; } }); return best;
  };
  const drawPlay = () => {
    const s = app.sim, act = actOf(app.idx), Lv = s.L, fxT = T; ctx.save();
    if (vis.zoom > 0.01) { const z = 1 + vis.zoom * 1.1, hx = s.ear.x + 14, hy = s.ear.y; ctx.translate(clamp(lerp(0, 200 - hx * z, vis.zoom), (400 + v.side) * (1 - z), v.side * (z - 1)), clamp(lerp(0, 330 - hy * z, vis.zoom), (700 + v.bot) * (1 - z), v.top * (z - 1))); ctx.scale(z, z); }
    useRoomAt(act, Lv);
    // hedef: yerde isikli madalyon
    const [gx, gy] = Lv.g, pr = s.it.r; J(gx, gy, 0, () => { const p = 1 + sin(T * 3) * 0.04; ctx.globalAlpha = 0.9; E(A.rgba(A.glow, 0.35), 0, 0, (pr + 15) * p, (pr + 15) * 0.8 * p, { w: 0, g: 0 }); ctx.save(); ctx.scale(1, 0.8); J(0, 0, T * 0.25, () => { ring(0, 0, (pr + 13) * p, 20, 2.1, 0, TAU, A.INK); ring(0, 0, (pr + 13) * p, 20, 1.5); ring(0, 0, (pr + 5) * p, 14, 1.1); }); ctx.restore(); ctx.globalAlpha = 1; });
    for (const p of Lv.p) if (p[0] === 'ruzgar') W.wind(p, T, s.gust);
    if (Lv.s2) { const z = s.it.r < 22 ? 1.38 : 1, q = s.part ? Lv.g : Lv.s2; J(q[0], q[1], 0, () => { E('rgba(27,12,16,.32)', 0, s.it.r * 0.62, s.it.r, s.it.r * 0.34, { w: 0, g: 0 }); A.item(s.it.id, T); }, z); }
    // degnek
    if (s.held && app.phase === 'play') { const bx = s.x + (s.x - 200) * 0.12, by = 704 + v.bot; seg(s.x, s.y, bx, by, A.rgba('#1b0c10', 0.75), 5); seg(s.x, s.y, bx, by, C.safran, 2.2); }
    const kid = s.kid || (s.kid = kidSpot(s)), side = kid.x > gx ? 1 : -1;
    const list = s.obs.map((o) => [o.y, () => (o.k === 'dede' ? J(o.x, o.y, o.hit * sin(T * 30) * 0.02, () => D.lying(T, dedeState(s, act))) : W.prop(o, T))]);
    for (const m of s.mov) list.push([m.y, () => J(m.x, m.y, 0, () => D.mover[m.k](T, m), m.face, 1)]); for (const d of s.toys) list.push([d.y - 6, () => W.duck(d, T)]);
    for (const r of s.rings) list.push([r.y, () => { J(r.x, r.y, 0, () => D.ringer[r.k](T, r), 1.1); if (r.on) { const u = (T * (r.t > 2.1 ? 2.4 : 1.3)) % 1; for (const k of [u, (u + 0.5) % 1]) { ctx.globalAlpha = 1 - k; E(null, r.x, r.y - 24, 20 + k * 26, 20 + k * 26, { w: 3, k: r.t > 1.4 ? C.nar : C.krem }); } ctx.globalAlpha = 1; } }]);
    list.push([kid.y, () => J(kid.x, kid.y, 0, () => D.torun(T, app.phase === 'winning' || app.phase === 'result' ? 'sevinc' : s.state !== 'sleep' || app.phase === 'waking' ? 'donma' : s.wake > 0.5 ? 'endise' : 'bekle', clamp((s.x - kid.x) / 100, -1, 1)), side > 0 ? 1 : -1, 1)]);
    const big = s.it.r < 22 ? 1.38 : s.it.r < 25 ? 1.18 : 1;
    list.push([s.y + s.it.r * 0.55, () => {
      const up = s.held ? 3 : 0; E('rgba(27,12,16,.32)', s.x, s.y + s.it.r * 0.62, s.it.r * 1.05, s.it.r * 0.34, { w: 0, g: 0 });
      const flip = s.it.walk ? (Math.abs(vis.face) < 0.15 ? 0.15 : vis.face) : 1; J(s.x, s.y - up, 0, () => A.item(s.it.id, T, { tilt: s.tilt * (flip < 0 ? -1 : 1), mood: s.mood, walk: vis.walk, amp: vis.amp, roll: vis.roll, noise: vis.noise }), flip * big, big);
    }]);
    list.sort((a, b) => a[0] - b[0]).forEach((l) => l[1]());
    if (s.it.mood && s.mood > 0.45) J(s.x, s.y - s.it.r * 1.5 - 26, 0, () => { for (let i = 0; i < 3; i++) dot((i - 1) * 9, sin(T * 9 + i) * 2, 3.6, A.INK), dot((i - 1) * 9, sin(T * 9 + i) * 2, 2.4, s.mood > 0.5 + i * 0.17 ? C.nar : C.krem); });
    if (s.bead && !s.bead.got) J(s.bead.x, s.bead.y + sin(T * 2.4) * 2.5, sin(T * 1.7) * 0.12, () => W.bead(12));
    for (const f of vis.fx) { ctx.globalAlpha = 1 - f.t; E(null, f.x, f.y, 14 + f.t * 50 * (0.6 + f.a), 14 + f.t * 50 * (0.6 + f.a), { w: 4 * (1 - f.t) + 1, k: f.bad ? '#ff4a26' : '#fff6dd' }); } ctx.globalAlpha = 1;
    for (const p of vis.puffs) dot(p.x, p.y, p.r * p.l, p.col);
    // dedenin bakisi: el feneri gibi gezen isik
    if (s.state === 'look' && app.phase === 'play') { const ex = s.ear.x + 10, ey = s.ear.y - 2, a = Math.atan2(s.y - ey, s.x - ex) + sin(T * 2.2) * 0.12, z = 0.2, k = Math.min(1, s.stT * 5); ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(ex, ey, 4, ex, ey, 430); g.addColorStop(0, `rgba(255,232,150,${0.6 * k})`); g.addColorStop(1, 'rgba(255,200,90,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.arc(ex, ey, 430, a - z, a + z); ctx.closePath(); ctx.fill(); ctx.restore(); }
    let fl = 0; if (s.flash >= 0) { const q = s.flash; fl = calm.matches ? (q < 0.4 ? 0.35 : 0) : Math.max(0, 1 - q * 5) + Math.max(0, 1 - Math.abs(q - 0.32) * 9) * 0.7; } const th = W.THEME[act];
    const dk = vis.dark; W.light(v, act, { dark: fl < 0.1 ? dk : 0, t: T, x: lerp(lerp(th.lx, s.x, dk), s.ear.x, vis.dim * lerp(0.8, 0.4, dk)), y: lerp(lerp(th.ly, s.y, dk), s.ear.y, vis.dim * lerp(0.8, 0.4, dk)), dim: vis.dim, red: vis.red, flash: fl });
    { const p = 1 + sin(T * 3) * 0.05; ctx.save(); ctx.globalCompositeOperation = 'screen'; const g = ctx.createRadialGradient(gx, gy, 4, gx, gy, pr + 62); g.addColorStop(0, 'rgba(255,214,120,.42)'); g.addColorStop(1, 'rgba(255,190,80,0)'); ctx.fillStyle = g; ctx.fillRect(gx - 120, gy - 120, 240, 240); ctx.restore(); ctx.save(); ctx.translate(gx, gy); ctx.scale(1, 0.8); ctx.rotate(T * 0.25); ctx.globalAlpha = 0.75 + 0.2 * sin(T * 3); ring(0, 0, (pr + 13) * p, 20, 1.6, 0, TAU, '#ffe9ae'); ctx.restore(); }
    if (!(vis.dark > 0.3)) W.motes(T, act, v);
    if (s.bead && !s.bead.got) { const b = s.bead, g = ctx.createRadialGradient(b.x, b.y, 2, b.x, b.y, 40); ctx.save(); ctx.globalCompositeOperation = 'screen'; g.addColorStop(0, `rgba(150,215,255,${0.55 + 0.2 * sin(T * 3)})`); g.addColorStop(1, 'rgba(120,190,255,0)'); ctx.fillStyle = g; ctx.fillRect(b.x - 40, b.y - 40, 80, 80); ctx.restore(); }
    for (const q of vis.snd) { const x = lerp(q.x, s.ear.x, q.t), y = lerp(q.y, s.ear.y, q.t) - sin(q.t * Math.PI) * 26 * q.k; ctx.globalAlpha = 0.9 * (1 - q.t * 0.4); dot(x, y, 4.6 - q.t * 1.6, A.INK); dot(x, y, 3 - q.t, '#ff5a34'); } ctx.globalAlpha = 1;
    // esyanin halesi: altin = horultunun ortugu pay, ic halka = senin sesin
    if (app.phase === 'play') { const pk = s.prox(), rr = s.it.r + 12, y = s.y - s.it.r * 0.25, allow = s.mask / pk; if (allow > 0.03) { ctx.globalAlpha = 0.95; E(null, s.x, y, rr + allow * 46, rr + allow * 46, { w: 4, k: '#ffd45e' }); ctx.globalAlpha = 0.2; E(C.safran, s.x, y, rr + allow * 46, rr + allow * 46, { w: 0, g: 0 }); ctx.globalAlpha = 1; } if (vis.noise > 0.03) { const bad = vis.noise > allow + 0.02, q = rr + vis.noise * 46 + (bad ? sin(T * 50) * 1.5 : 0); ctx.globalAlpha = clamp(vis.noise * 3, 0.25, 0.95); E(null, s.x, y, q, q, { w: bad ? 4.4 : 2.4, k: bad ? '#ff4a26' : '#fff6dd' }); ctx.globalAlpha = 1; } }
    // horultu harfleri isigin ustunde
    const mx = s.ear.x + 8, my = s.ear.y - 14; for (const w of vis.waves) for (let i = 0; i < w.n + 1; i++) { const u = (w.t - i * w.d * 0.2) / 1.25; if (u < 0 || u > 1) continue; ctx.globalAlpha = Math.min(1, u * 6) * (1 - u); A.text(i ? 'r' : 'H', mx + i * 9 - 24 + sin(u * 5 + i) * 7, my - 24 - u * 58, 20 + u * 12, C.safran, { k: A.INK, w: 4 }); } ctx.globalAlpha = 1;
    if (vis.bub > 0.05 && app.phase !== 'intro') { const bx = clamp(Lv.d[0] + 48, 60, 342), by = Lv.d[1] - 138; ctx.globalAlpha = vis.bub * lerp(0.22, 1, smooth(30, 62, dist(s.x, s.y, bx, by) - s.it.r)); W.bubble(s.dream.id, bx, by + sin(T * 1.1) * 2, 0.82 + (1 - vis.bub) * 0.4, T); ctx.globalAlpha = 1; }
    if (s.state === 'warn' || app.phase === 'waking') { const k = G.easeOutBack(clamp(s.stT * 6, 0, 1)); A.text(app.phase === 'waking' ? '!' : '?', s.ear.x + 34, s.ear.y - 38, 46 * k, C.nar, { k: C.krem, w: 7 }); }
    for (const p of vis.conf) J(p.x, p.y, p.r, () => { ctx.globalAlpha = Math.min(1, p.l * 2); ctx.fillStyle = p.k; ctx.fillRect(-4, -2.5, 8, 5); ctx.globalAlpha = 1; });
    for (const w of vis.words) { ctx.globalAlpha = Math.min(1, (1.5 - w.t) * 2.5); J(w.x, w.y - w.t * 20, 0, () => A.text(w.s, 0, 0, 25, w.col, { k: A.INK, w: 5 }), G.easeOutBack(clamp(w.t * 5, 0, 1))); } ctx.globalAlpha = 1;
    if (app.phase === 'play') drawHint(s);
    ctx.restore(); pelmet(act, 74);
    if (app.phase === 'play' || app.phase === 'winning') hud(s);
    if (app.paused) drawPause(); if (app.phase === 'result') drawResult(s);
  };
  const useRoomAt = (act, Lv) => { // zoom varken onbellek resmi de donusumle cizilir
    if (vis.zoom < 0.01) return useRoom(act, Lv); const z = v.s * v.dpr; A.glow = W.THEME[act].glow; ctx.drawImage(room, -v.side, -v.top, room.width / z, room.height / z); W.hands(act, T, v);
  };
  // Sozsuz ogretim: hayalet el gosterir, oyuncu taklit eder.
  const drawHint = (s) => {
    if (s.part && !s.held) hand(s.x + 4, s.y + 30 + Math.abs(sin(T * 4)) * 8, sin(T * 4) < 0.4, 0.95);
    const h = s.L.hint;
    if (h === 'drag' && vis.moved < 90) { const pts = [[322, 214], [322, 330], [300, 440], [180, 520], [84, 590]], u = (app.pt * 0.16) % 1.15; ctx.globalAlpha = 0.9; for (let i = 0; i < 22; i++) { const p = along(pts, i / 21); dot(p[0], p[1], 2.6, A.INK); dot(p[0], p[1], 1.8, i / 21 < u ? C.safran : C.krem); } ctx.globalAlpha = 1; const p = along(pts, Math.min(1, u)); hand(p[0], p[1] + 16, true, u > 1 ? (1.15 - u) * 6.6 : Math.min(1, u * 14)); }
    if (h === 'snore' && !s.held && vis.moved < 260) { const go = s.mask > 0.22; vis.hint = damp(vis.hint, go ? 1 : 0, 6, 1 / 60); hand(s.x + 4, s.y + 24 + vis.hint * 44, go, 0.95); }
    if (h === 'freeze' && s.state !== 'sleep' && vis.warnN < 4) { const k = 1 + sin(T * 7) * 0.05; J(200, 440, 0, () => { E(A.rgba('#1b0c10', 0.55), 0, 0, 50, 50, { w: 0, g: 0 }); E(null, 0, 0, 50, 50, { w: 3.4, k: s.speed > G.STILL ? C.nar : C.safran }); hand(3, 0, false, 1, true); }, k); }
    if (s.rings.some((r) => r.on) && app.idx === 5) { const r = s.rings.find((q) => q.on); hand(r.x - 2, r.y - 4 + Math.abs(sin(T * 6)) * 12, sin(T * 6) < 0.4, 0.95); }
  };
  const along = (p, u) => { const n = p.length - 1, i = Math.min(n - 1, Math.floor(u * n)), k = u * n - i; return [lerp(p[i][0], p[i + 1][0], k), lerp(p[i][1], p[i + 1][1], k)]; };

  // Gosterge: dedenin goz kapagi. Ses birikince aralanir, delikler dolar.
  const pelmet = (act, h) => W.pelmet(v, topY() + h, T, act);
  const hud = (s) => {
    const y = topY() + 30, o = vis.eye, w = 58, sh = vis.red * sin(T * 44) * 1.6; J(200 + sh, y, 0, () => {
      S(A.rgba('#2a0f18', 0.96), 'M-84 0Q-84 -25 -56 -25H56Q84 -25 84 0Q84 34 56 34H-56Q-84 34 -84 0Z', { w: 2.4, k: C.safran, g: 0 });
      ctx.save(); ctx.beginPath(); ctx.moveTo(-34, 0); ctx.quadraticCurveTo(0, -2 - o * 34, 34, 0); ctx.quadraticCurveTo(0, 2 + o * 26, -34, 0); ctx.closePath(); ctx.fillStyle = A.mix('#fff6dd', '#ff9a7a', clamp(o - 0.5, 0, 0.6)); ctx.fill(); ctx.clip(); const lx = clamp((s.x - 200) / 200, -1, 1) * 13; dot(lx, 0, 11, C.kahve); dot(lx, 0, 6, A.INK); dot(lx - 3, -3, 2, '#fff'); ctx.restore();
      L(`M-34 0Q0 ${-2 - o * 34} 34 0Q0 ${2 + o * 26} -34 0Z`, '#dd8f5e', 3.6); if (o < 0.35) for (const q of [-20, -7, 7, 20]) L(`M${q} ${4 + o * 8}l${q * 0.14} 6`, '#dd8f5e', 2.4); J(0, -14 - o * 6, 0, () => S(C.beyaz, 'M-26 3Q-20 -7 0 -7Q20 -7 26 3Q0 -2 -26 3Z', { w: 1.6 }));
      for (let i = 0; i < 19; i++) { const x = -63 + i * 7, on = i / 19 < s.wake - 0.001; dot(x, 24, on ? 2.8 : 1.7, on ? A.mix('#ffd45e', '#ff3b1c', i / 18) : A.rgba('#ffe7a8', 0.35)); }
      const n = clamp(vis.noise * s.prox() / 1.1, 0, 1); if (n > 0.02) { const bad = vis.noise * s.prox() > s.mask; seg(-63, 30, -63 + 126 * n, 30, bad ? '#ff4a26' : '#fff6dd', 2.2); }
      if (app.duty) { E(C.kirmizi, 128, 0, 23, 23, { w: 2.4 }); ring(128, 0, 18.5, 16, 1.1); A.text(String(app.duty.n), 128, 9, 26, C.krem, { k: A.INK, w: 4 }); }
      else for (let i = 0; i < 3; i++) { const k = vis.lost[i]; if (k < 1) J(108 + i * 21, -4 + k * 30, k * 1.5, () => { ctx.globalAlpha = 1 - k; A.star(C.safran, 0, 0, 9.5, { w: 2 }); ctx.globalAlpha = 1; }); if (k > 0) A.star(null, 108 + i * 21, -4, 8, { w: 1.6, k: A.rgba('#ffe7a8', 0.45) }); }
      if (s.L.b) { const on = !s.bead || (s.bead.got && vis.beadT >= 1); ctx.globalAlpha = on ? 1 : 0.3; J(129, 21, 0, () => W.bead(7.5), on && vis.beadT === 1 ? 1.12 : 1); ctx.globalAlpha = 1; }
    });
    if (vis.beadT > 0 && vis.beadT < 1) { const u = smooth(0, 1, vis.beadT); J(lerp(vis.beadAt[0], 329, u), lerp(vis.beadAt[1], y + 21, u), u * 6, () => W.bead(lerp(16, 7.5, u))); }
    if (app.phase === 'play' && !app.paused) button('pause', 32, y - 2, 19, 'dur', C.mor, () => { app.paused = true; s.up(); au.quiet(); G.haptic.drag(0); });
  };
  const panel = (y, h, w = 320) => { R(A.rgba('#1b0c10', 0.4), 200 - w / 2 + 3, y + 6, w, h, 20, { w: 0, g: 0 }); R('#7a1d24', 200 - w / 2, y, w, h, 20, { w: 3, g: [200, y + h / 2, Math.hypot(w, h) * 0.62] }); R(null, 200 - w / 2 + 9, y + 9, w - 18, h - 18, 13, { w: 1.4, k: A.rgba('#ffe7a8', 0.5) }); dots(200 - w / 2 + 24, y + 15, 200 + w / 2 - 24, y + 15, 22, 1.5); dots(200 - w / 2 + 24, y + h - 15, 200 + w / 2 - 24, y + h - 15, 22, 1.5); };
  const drawPause = () => { btns.length = 0; shade(0.55); panel(210, 250, 290); A.text('Mola', 200, 270, 40, C.krem, { k: A.INK }); button('res', 200, 328, 34, 'oyna', C.yesil, () => (app.paused = false)); button('ret', 118, 328, 25, 'tekrar', C.civit, () => go(() => { app.paused = false; again(); })); button('map', 282, 328, 25, 'harita', C.mor, () => go(() => { app.paused = false; setScr('map'); toCurrent(); })); toggles(408); };
  const toggles = (y) => { button('snd', 164, y, 22, 'ses', C.turkuaz, () => { G.save.sound = !G.save.sound; au.setOn(G.save.sound); G.store(); au.tick(3); }); button('hap', 236, y, 22, 'titre', C.turkuaz, () => { G.save.haptic = !G.save.haptic; G.store(); G.haptic.hit(0.7); }); };
  const drawResult = (s) => {
    const k = G.easeOutBack(clamp(app.pt * 2.2, 0, 1)), n = s.stars(), uns = vis.unlock || [], ui = uns.length ? Math.max(0, Math.floor((app.pt - 1.5) / 2.6)) % uns.length : 0, un = uns[ui]; shade(0.5 * Math.min(1, app.pt * 3)); btns.length = 0; ctx.save(); ctx.translate(0, (1 - k) * 500); const y = un ? 130 : 176; panel(y, un ? 420 : 320);
    for (let i = 0; i < 3; i++) { const q = clamp((app.pt - 0.45 - i * 0.38) * 4, 0, 1), x = 200 + (i - 1) * 78, yy = y + 74 - (i === 1 ? 12 : 0); A.star(A.rgba('#1b0c10', 0.5), x, yy, 32, { w: 2, g: 0 }); if (i < n && q > 0) J(x, yy, (1 - q) * 2, () => { A.star(C.safran, 0, 0, 34, { w: 3 }); A.rosette(0, 1, 8); }, G.easeOutBack(q)); }
    if (s.L.b) { const on = G.save.beads[app.idx]; ctx.globalAlpha = on ? 1 : 0.3; J(334, y + 44, app.gotBead ? sin(T * 3) * 0.15 : 0, () => W.bead(12)); ctx.globalAlpha = 1; }
    A.text(app.pick, 200, y + 146, 31, C.krem, { k: A.INK, w: 5 }); A.text(`Sessizlik  %${Math.round(s.silence() * clamp(app.pt / 1.3, 0, 1))}`, 200, y + 175, 21, C.safran);
    if (un) { const z = G.easeOutBack(clamp((app.pt - 1.5 - (app.pt > 1.5 ? Math.floor((app.pt - 1.5) / 2.6) * 2.6 * (uns.length > 1) : 0)) * 2.5, 0, 1)); if (z > 0) J(200, y + 238, 0, () => { if (un.k === 'ruya') { W.bubble(un.id, -72, -4, 1.05, T, false); A.text('Yeni rüya', 64, -14, 16, C.safran, { f: 'b' }); A.wrap(un.ad, 130, 22).forEach((l, i) => A.text(l, 64, 10 + i * 22, 22, C.krem)); } else if (un.k === 'sapka') { J(-84, 14, sin(T * 3) * 0.06, () => D.head(T, { open: 0.6, browUp: 0.5, hat: { id: un.id } }), 1.05); A.text('Yeni başlık', 50, -14, 16, C.safran, { f: 'b' }); A.wrap(un.ad, 150, 24).forEach((l, i) => A.text(l, 50, 13 + i * 24, 24, C.krem)); } else { S(C.nar, 'M-120 -34H-60V34H-120Z', { g: [-90, 0, 44] }); A.itemIn(G.LEVELS[un.act * 6].item, -90, 0, 24, T); A.text('Yeni perde açıldı', 44, -10, 16, C.safran, { f: 'b' }); A.text(un.ad, 44, 22, 30, C.krem); } }, z); }
    const by = y + (un ? 340 : 240); const last = app.idx === 23; button('next', 200, by, 36, 'sonraki', C.yesil, () => (last && !G.save.ended ? go(() => { G.save.ended = true; G.store(); setScr('end'); app.said = 0; }) : last ? go(() => { setScr('map'); toCurrent(); }) : go(() => start(app.idx + 1)))); button('ret', 112, by + 4, 25, 'tekrar', C.civit, () => go(() => start(app.idx))); button('map', 288, by + 4, 25, 'harita', C.mor, () => go(() => { setScr('map'); toCurrent(); }));
    ctx.restore(); if (k < 0.99 && app.pt < 0.6) btns.length = 0;
  };

  // Perde kapaliyken gorev karti
  const drawIntro = () => { const Lv = app.sim.L, k = clamp(app.pt * 3, 0, 1) * (app.phase === 'intro' ? 1 : 1 - clamp(app.pt * 5, 0, 1)); if (k <= 0) return; ctx.globalAlpha = k; const y = 270; E(A.rgba('#ffd98a', 0.2), 200, y, 118, 118, { w: 0, g: 0 }); E(W.THEME[0].wall, 200, y, 92, 92, { w: 4 }); ring(200, y, 84, 40, 1.8, 0, TAU, C.kirmizi); A.itemIn(Lv.item, 200, y + sin(T * 2) * 3, 62, T); const ls = A.wrap(Lv.is, 330, 36); ls.forEach((l, i) => A.text(l, 200, y + 146 + i * 38, 36, C.krem, { k: A.INK, w: 6 })); A.text(app.duty ? `Gece nöbeti, ${app.duty.n + 1}. eşya` : `${G.ACTS[actOf(app.idx)].ad}, ${G.ACTS[actOf(app.idx)].alt.toLocaleLowerCase('tr')}`, 200, y - 122, 18, C.safran, { f: 'b', k: A.INK, w: 4 }); ctx.globalAlpha = 1; };

  // --- Uyanma sahnesi ---
  const balloon = (text, y, k, tail) => { const ls = A.wrap(text, 270, 25), h = ls.length * 28 + 34; J(200, y, 0, () => { S(A.rgba('#1b0c10', 0.35), `M-150 5H150V${h + 5}H-150Z`, { w: 0 }); ctx.beginPath(); ctx.roundRect(-154, 0, 308, h, 20); ctx.fillStyle = '#fff3d6'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = A.INK; ctx.stroke(); S('#fff3d6', `M${tail - 14} ${h - 2}L${tail + 6} ${h + 26}L${tail + 16} ${h - 2}`, { w: 3, g: 0 }); ctx.fillStyle = '#fff3d6'; ctx.fillRect(tail - 14, h - 6, 30, 6); ls.forEach((l, i) => A.text(l, 0, 34 + i * 28, 25, A.INK)); }, k); return h; };
  const drawRx = (dt) => {
    const act = actOf(app.idx), t = app.t; useRoom(act, null); pelmet(act, 20); const kind = app.rx.kind, pose = D.RX[kind](t); const rise = G.easeOutBack(clamp(t * 1.8, 0, 1));
    E(A.rgba('#fff2c4', 0.25), 200, 380, 190, 190, { w: 0, g: 0 }); J(200, 590 + (1 - rise) * 330, 0, () => D.big(t, pose), 1.18);
    // koltuk sirti onde
    J(200, 596, 0, () => { S(C.kahve, `M-210 140V24Q-190 -14 -120 -8Q0 -30 120 -8Q190 -14 210 24V140Z`, { g: [0, 40, 210], w: 3 }); S(C.kirmizi, 'M-196 140V32Q-176 4 -116 8Q0 -12 116 8Q176 4 196 32V140Z', { g: [0, 50, 200] }); for (let i = -2; i <= 2; i++) A.rosette(i * 74, 58 - (i ? 0 : 4), 13); dots(-176, 26, 176, 26, 26, 2); });
    const th = W.THEME[act]; W.light(v, act, { t: T, x: 200, y: 330, dim: 0.1, red: 0.25 * Math.max(0, 1 - t), flash: 0 });
    if (kind === 'terlik' && t > 1.0) { const u = clamp((t - 1.0) / 0.42, 0, 1); if (u < 1) J(lerp(300, 210, u), lerp(260, 330, u) - sin(u * Math.PI) * 90, u * 14, D.terlik, lerp(1.2, 6, u * u)); else { const f = t - 1.42; if (!app.hitT) { app.hitT = 1; au.splat(); G.haptic.hit(1, 0.4); shake = 1; } J(205, 345 + f * f * 150, 0.5, D.terlik, 6); } }
    if (app.spoke && t > 0.5) balloon(app.rx.text, Math.max(topY() + 14, 34), G.easeOutBack(clamp((t - 0.5) * 3.4, 0, 1)), 40);
    if (!app.spoke && t > 0.5) { app.spoke = true; au.speak(app.rx.text, kind === 'uyukla' ? 0.4 : 1); if (kind === 'takke' || kind === 'halay' || kind === 'asker') au.boing(); if (kind === 'terlik') au.whoosh(); }
    if (app.duty && t > 0.9) { const d = app.duty, k = G.easeOutBack(clamp((t - 0.9) * 3, 0, 1)), y = botY() - 158; J(200, y, 0, () => { R('#7a1d24', -112, -25, 224, 50, 14, { w: 3 }); dots(-96, -18, 96, -18, 18, 1.2); dots(-96, 18, 96, 18, 18, 1.2); A.text(d.rec ? `Yeni rekor: ${d.n} eşya!` : `${d.n} eşya, rekor ${G.save.duty}`, 0, 8, 23, d.rec ? C.safran : C.krem, { k: A.INK, w: 4 }); }, k); }
    if (kind === 'uyukla' && t > 2.7 && (app.rs || 0) < T) { app.rs = T + 2.42; au.snore(1.2, 1, 0.9); }
    if (t > 1.1) { const k = G.easeOut(clamp((t - 1.1) * 3, 0, 1)), y = botY() - 62 + (1 - k) * 160; button('ret', 200, y, 38, 'tekrar', C.yesil, () => go(again)); button('map', 300, y + 6, 26, 'harita', C.mor, () => go(() => { setScr('map'); toCurrent(); })); button('def', 100, y + 6, 26, 'defter', C.civit, () => go(() => { app.tab = 1; setScr('book'); })); if (!app.duty && app.failN >= 3) plate('pamuk', 200, y - 76, 270, 46, 'Kulağına pamuk tıka', C.turkuaz, () => go(() => start(app.idx, 0, undefined, 0, true))); }
  };
  // --- Final: dede fili gorur ---
  const END = [[0.8, 'Hımm...'], [3.4, 'Ha, sen miydin?'], [6.2, 'Kapıyı kapat, uyuyoruz.']];
  const drawEnd = () => {
    const t = app.t, slp = smooth(8.6, 9.6, t); useRoom(3, null); J(318, 496, 0, () => A.item('fil', T, { tilt: 0, mood: 0, walk: 0, amp: 0, roll: 0, noise: 0 }), -2.6, 2.6);
    const p = D.RX.saskin(0.001); p.aL = 0.25; p.aR = 0.25; p.eL = p.eR = 0.2; p.lean = slp * 0.12; p.headR = slp * 0.36; p.neck = -slp * 10; const sn = slp > 0.9 ? 0.5 + 0.5 * sin(T * 2.2) : 0, tk = END.some(([a]) => t > a && t < a + 1.2) ? Math.max(0, sin(T * 17)) * 0.6 : 0; p.face = { open: lerp(t < 3 ? 0.45 : 0.9, 0, slp), brow: t < 3 ? 0.4 : -0.5, browUp: t > 3 && t < 8 ? 0.7 : 0, mouth: slp > 0.9 ? sn * 0.4 : tk, look: t > 1.6 ? 0.9 : 0, puff: sn }; J(118, 606, 0, () => D.big(T, p), 1.02);
    J(200, 606, 0, () => { S(C.kahve, `M-210 140V24Q-190 -14 -120 -8Q0 -30 120 -8Q190 -14 210 24V140Z`, { g: [0, 40, 210], w: 3 }); S(C.kirmizi, 'M-196 140V32Q-176 4 -116 8Q0 -12 116 8Q176 4 196 32V140Z', { g: [0, 50, 200] }); for (let i = -2; i <= 2; i++) A.rosette(i * 74, 58, 13); });
    W.light(v, 3, { t: T, x: 180, y: 380, dim: slp * 0.5, red: 0, flash: 0 });
    END.forEach(([a, s], i) => { if (t > a && t < a + 2.5) balloon(s, 60, G.easeOutBack(clamp((t - a) * 4, 0, 1)), -30); if (t > a && app.said === i) { app.said++; au.speak(s, 0.5); } });
    if (slp > 0.9 && (app.rs || 0) < T) { app.rs = T + 2.85; au.snore(1.3, 2, 1); }
    if (t > 10.5) { const k = clamp((t - 10.5) * 1.5, 0, 1); ctx.globalAlpha = k; A.text('Son', 200, 92, 66, C.krem, { k: A.INK, w: 10 }); A.text(`${total()} / 72 yıldız`, 200, 131, 23, C.safran, { k: A.INK, w: 5 }); A.text('Fil de uyudu. Sakın kimse kıpırdamasın.', 200, 159, 18, C.krem, { f: 'b', k: A.INK, w: 5 }); ctx.globalAlpha = 1; button('map', 200, botY() - 60, 34, 'harita', C.yesil, () => go(() => { setScr('map'); toCurrent(); })); }
  };

  // --- Kapak ---
  let poke = 0, tph = 0;
  const drawTitle = (dt) => {
    const act = actOf(nextLevel()); useRoom(act, null); const P = 4.2, prev = tph; tph = (tph + dt / P) % 1; const inh = tph < 0.5; if (tph < prev && au.on && poke <= 0) { au.snore(P * 0.5, 1, 0.8, 0.5); } if (prev < 0.55 && tph >= 0.55 && poke <= 0) au.exhale(P * 0.35, 0.8); poke = Math.max(0, poke - dt);
    const br = inh ? sin(tph * Math.PI) : cos((tph - 0.5) * Math.PI), tall = v.top > 60 ? 1 : 0, dy = 520 + tall * 10; const pk = poke > 0 ? 1 : 0;
    J(200, dy, 0, () => D.lying(T, { yer: G.ACTS[act].yer, breath: br, twitch: pk, headX: pk * sin(T * 24) * 1.4, headR: 0, face: { open: pk * (poke > 0.5 ? 0.7 : 0.3), one: true, brow: pk * 0.8, look: 0.4, mouth: inh ? sin(tph * TAU) * 0.45 : 0, puff: inh ? 0 : sin((tph - 0.5) * TAU) } }), 1.72);
    btns.push({ id: 'dede', x: 170, y: dy - 95, w: 300, h: 150, fn: () => { poke = 1.4; au.grunt(); G.haptic.hit(0.6, 0.2); } });
    const th = W.THEME[act]; W.light(v, act, { t: T, x: 190, y: 330, dim: pk * 0.5, red: 0, flash: 0 });
    if (!pk) W.bubble(G.DREAMS[Math.floor(T / 7) % 12].id, 282, dy - 232, 1.12, T);
    W.motes(T, act, v); pelmet(act, 34);
    // Baslik harfleri horultuyla titrer
    const ty = topY() + (tall ? 92 : 78), word = (w, y, size) => { ctx.font = `${size}px Rakkas, Georgia, serif`; let tw = 0; const ws = [...w].map((c) => ctx.measureText(c).width); ws.forEach((q) => (tw += q)); let x = 200 - tw / 2; [...w].forEach((c, i) => { const am = inh ? sin(tph * TAU) * 2.4 : 0, k = Math.min(1, Math.max(0, app.t * 3 - i * 0.09)); J(x + ws[i] / 2, y + (1 - G.easeOutBack(k)) * -90 + sin(T * 34 + i * 1.9) * am * 0.5, sin(T * 29 + i * 2.3) * am * 0.012, () => { A.text(c, 2, 5, size, A.rgba('#1b0c10', 0.55), { k: A.rgba('#1b0c10', 0.55), w: size * 0.17 }); A.text(c, 0, 0, size, C.krem, { k: '#7a1420', w: size * 0.2 }); A.text(c, 0, 0, size, C.krem); }); x += ws[i]; }); };
    word('Dedeyi', ty + 74, 84); word('Uyandırma', ty, 74);
    const by = botY() - 74; button('play', 200, by, 44, 'oyna', C.yesil, () => { au.tick(2); go(() => (Object.keys(G.save.stars).length ? (setScr('map'), toCurrent()) : start(0))); }); button('def', 96, by + 8, 27, 'defter', C.civit, () => go(() => { app.tab = G.save.newHat ? 2 : 0; setScr('book'); })); if (G.save.newHat) E(C.nar, 116, by - 12 + sin(T * 5) * 1.5, 7, 7, { w: 2 }); button('snd', 288, by + 8, 24, 'ses', C.turkuaz, () => { G.save.sound = !G.save.sound; au.setOn(G.save.sound); G.store(); au.tick(3); }); button('hap', 348, by + 8, 24, 'titre', C.turkuaz, () => { G.save.haptic = !G.save.haptic; G.store(); G.haptic.hit(0.7); });
  };

  // --- Perdeler (bolum secimi) ---
  const ACT_H = 330; const headH = () => topY() + v.top + 62;
  const toCurrent = () => { const i = Math.min(nextLevel() || app.idx, 23); scroll = clamp(actOf(i) * ACT_H - 90, 0, 1e9); };
  const bg = (act) => { const T_ = W.THEME[act]; ctx.fillStyle = T_.deep; ctx.fillRect(-v.side - 2, -v.top - 2, 404 + v.side * 2, 704 + v.top + v.bot); };
  const header = (title, back) => { const y = -v.top - 2, h = headH(); ctx.fillStyle = '#5a1420'; ctx.fillRect(-v.side - 2, y, 404 + v.side * 2, h); dots(-v.side + 6, y + h - 8, 394 + v.side, y + h - 8, Math.round((400 + v.side * 2) / 11), 1.8, C.safran); seg(-v.side - 2, y + h, 402 + v.side, y + h, A.INK, 4); A.text(title, 200, y + h - 25, 32, C.krem, { k: A.INK, w: 5 }); button('back', 34, y + h - 35, 20, 'geri', C.mor, back); };
  const drawMap = () => {
    bg(0); const y0 = -v.top + headH() - scroll; scrollMax = 4 * ACT_H + 172 - (700 + v.bot + v.top - headH());
    for (let a = 0; a < 4; a++) {
      const y = y0 + a * ACT_H + 14, T_ = W.THEME[a], open = unlocked(a * 6); if (y > 720 + v.bot || y < -v.top - ACT_H) continue;
      const g = ctx.createRadialGradient(200, y + 150, 20, 200, y + 150, 230); g.addColorStop(0, open ? T_.hi : A.mix(T_.wall, T_.edge, 0.7)); g.addColorStop(0.65, open ? T_.wall : A.mix(T_.wall, T_.deep, 0.8)); g.addColorStop(1, open ? T_.low : T_.deep); ctx.beginPath(); ctx.roundRect(12, y, 376, ACT_H - 18, 18); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = A.INK; ctx.stroke(); A.glow = T_.glow; dots(28, y + 9, 372, y + 9, 34, 1.5, open ? C.kirmizi : A.rgba('#ffe7a8', 0.2)); dots(28, y + ACT_H - 27, 372, y + ACT_H - 27, 34, 1.5, open ? C.kirmizi : A.rgba('#ffe7a8', 0.2));
      A.text(G.ACTS[a].ad, 32, y + 45, 32, C.krem, { a: 'left', k: A.INK, w: 5 }); const tw = (ctx.font = '32px Rakkas, Georgia, serif', ctx.measureText(G.ACTS[a].ad).width); A.text(G.ACTS[a].alt, 44 + tw, y + 44, 18, C.krem, { a: 'left', f: 'b', k: A.INK, w: 4 }); const n = [0, 1, 2, 3, 4, 5].reduce((q, k) => q + (G.save.stars[a * 6 + k] || 0), 0); A.star(C.safran, 320, y + 37, 10, { w: 2 }); A.text(`${n}/18`, 336, y + 44, 18, C.krem, { a: 'left', k: A.INK, w: 4 });
      for (let k = 0; k < 6; k++) { const i = a * 6 + k, x = 76 + (k % 3) * 124, yy = y + 112 + Math.floor(k / 3) * 120, un = unlocked(i), done = G.save.stars[i], cu = un && !done, p = press && press.btn === 'l' + i ? 0.93 : 1; if (un) btns.push({ id: 'l' + i, x, y: yy, w: 108, h: 108, clip: headH() - v.top, fn: () => { au.tick(k); go(() => start(i)); } });
        J(x, yy, 0, () => { if (cu) { ctx.globalAlpha = 0.5 + 0.3 * sin(T * 4); E(C.krem, 0, -4, 52, 52, { w: 0, g: 0 }); ctx.globalAlpha = 1; } A.scallop(un ? (done ? A.mix(T_.edge, C.kirmizi, 0.35) : C.nar) : A.rgba('#1b0c10', 0.45), 0, -4, 43, 22, 1.8, { w: 2.6, g: un ? undefined : 0 }); if (un) { E('#ffe3a0', 0, -4, 34, 34, { w: 1.8 }); ring(0, -4, 38.6, 24, 1.1); } ctx.drawImage(thumb(G.LEVELS[i].item, !un), -34, -38, 68, 68); if (un) stars(0, 43, 9.5, done || 0); if (un && done) { ctx.globalAlpha = G.save.beads[i] ? 1 : 0.28; J(35, -34, 0, () => W.bead(9)); ctx.globalAlpha = 1; } }, p); }
    }
    { const y = y0 + 4 * ACT_H + 14, on = G.save.stars[5] > 0; if (y < 720 + v.bot) { R(on ? '#28346e' : '#1a1024', 12, y, 376, 132, 18, { w: 3, g: on ? [200, y + 66, 210] : 0 }); A.glow = on ? '#ffe2a0' : 'rgba(255,231,168,.2)'; dots(28, y + 9, 372, y + 9, 34, 1.5); dots(28, y + 123, 372, y + 123, 34, 1.5); if (on) { E('#ffe2a0', 70, y + 66, 32, 32, { w: 2.4 }); E('#28346e', 58, y + 60, 27, 27, { w: 0, g: 0 }); J(76, y + 72, -0.2, () => D.head(T, { open: 0, puff: 0.5 + 0.5 * sin(T * 1.5) }), 0.72); } A.text('Gece Nöbeti', 116, y + 50, 32, on ? C.krem : A.rgba('#f6deac', 0.45), { a: 'left', k: A.INK, w: 5 }); if (on) { A.text('Eşya bitmez, uyku tek.', 116, y + 74, 17, C.krem, { a: 'left', f: 'b' }); A.text(`Rekor ${G.save.duty} eşya`, 116, y + 101, 20, C.safran, { a: 'left' }); button('duty', 336, y + 72, 27, 'oyna', C.yesil, () => go(() => duty())); btns[btns.length - 1].clip = headH() - v.top; } else A.text('Papağanı çıkarınca açılır.', 116, y + 80, 17, A.rgba('#f6deac', 0.6), { a: 'left', f: 'b' }); } }
    A.glow = '#ffe7a8'; header('Perdeler', () => go(() => setScr('title'))); const y = -v.top + headH() - 37; A.star(C.safran, 322, y - 10, 9, { w: 2 }); A.text(`${total()}/72`, 337, y - 4, 17, C.krem, { a: 'left' }); J(322, y + 14, 0, () => W.bead(7)); A.text(`${G.beadCount()}/24`, 337, y + 20, 17, C.krem, { a: 'left' });
  };

  // --- Defter: ruyalar ve tepkiler ---
  const drawHats = (h0, y0) => {
    const n = G.beadCount(); G.save.newHat = false; scrollMax = 60 + 3 * 150 + 60 - (700 + v.bot - y0 - scroll); J(84, y0 + 20, 0, () => W.bead(11)); A.text(`${n} / 24 nazar boncuğu`, 212, y0 + 27, 24, '#7a1420');
    A.text('Boncukları bölümlerde topla, başlığa dokun, giydir.', 200, y0 + 516, 16, '#3a1c22', { f: 'b' });
    G.HATS.forEach((h, i) => {
      const x = 74 + (i % 3) * 126, y = y0 + 118 + Math.floor(i / 3) * 150, on = n >= h.n, me = G.save.hat === h.id; if (on) btns.push({ id: 'h' + i, x, y, w: 118, h: 140, clip: h0 + 56, fn: () => { G.save.hat = h.id; G.store(); au.boing(); G.haptic.hit(0.4, 0.4); } });
      J(x, y, 0, () => { R(me ? '#ffe3a0' : on ? '#f3d9a4' : '#d3b27a', -58, -66, 116, 138, 14, { w: me ? 3.6 : 2, k: me ? C.kirmizi : A.INK, g: 0 }); if (on) J(0, 8, me ? sin(T * 2.4) * 0.05 : 0, () => D.head(T, { open: me ? 0.8 : 0, brow: -0.2, hat: { id: h.id } }), 1.08); else { ctx.globalAlpha = 0.3; J(0, 26, 0, () => D.hats[h.id](), 1.5); ctx.globalAlpha = 1; J(-13, 53, 0, () => W.bead(8)); A.text(String(h.n), 10, 60, 21, '#5a3a22'); } if (on) A.text(h.ad, 0, 64, 17, '#7a1420'); }, press && press.btn === 'h' + i ? 0.95 : 1);
    });
  };
  const drawBook = () => {
    ctx.fillStyle = '#e9c98c'; ctx.fillRect(-v.side - 2, -v.top - 2, 404 + v.side * 2, 704 + v.top + v.bot); const h0 = -v.top + headH(), y0 = h0 + 62 - scroll; A.glow = '#ffe7a8';
    if (app.tab === 2) drawHats(h0, y0); else if (!app.tab) { scrollMax = 12 * 98 + 90 - (700 + v.bot - h0);
      G.DREAMS.forEach((d, i) => { const y = y0 + i * 98 + 44, on = G.LEVELS.some((l, k) => l.dream === i && G.save.stars[k]); if (y < h0 - 60 || y > 760 + v.bot) return; if (on) { W.bubble(d.id, 78, y, 1.16, T, false); A.text(d.ad, 148, y - 6, 24, '#7a1420', { a: 'left' }); A.wrap(d.not, 226, 16.5, 'b').forEach((l, k) => A.text(l, 148, y + 16 + k * 18, 16.5, '#3a1c22', { a: 'left', f: 'b' })); } else { ctx.globalAlpha = 0.35; E('#7a5a3a', 78, y, 52, 34, { w: 2.4 }); ctx.globalAlpha = 1; A.text('?', 78, y + 14, 40, '#5a3a22'); A.text('Henüz görmedi', 148, y + 6, 20, A.rgba('#3a1c22', 0.7), { a: 'left' }); } seg(24, y + 49, 376, y + 49, A.rgba('#7a1420', 0.25), 1.4); }); }
    else { const all = G.LEVELS.map((l, i) => ['L' + i, l.uyan]).concat(G.REACTIONS.map((r, i) => ['g' + i, r[1]])), seen = all.filter((r) => G.save.seen.includes(r[0])); let y = y0 + 26; A.text(`${seen.length} / ${all.length} uyanış`, 200, y, 24, '#7a1420'); y += 18; if (!seen.length) A.wrap('Dede daha hiç uyanmadı. Buraya söyledikleri yazılacak.', 300, 19, 'b').forEach((l, i) => A.text(l, 200, y + 26 + i * 24, 19, '#3a1c22', { f: 'b' })); for (const r of seen) { const ls = A.wrap(r[1], 290, 18.5, 'b'), h = ls.length * 22 + 20; if (y > h0 - 80 && y < 760 + v.bot) { J(38, y + h / 2 + 2, 0, () => D.head(0, { open: 0.9, brow: 0.6 }), 0.52); ls.forEach((l, i) => A.text(l, 66, y + 23 + i * 22, 18.5, '#3a1c22', { a: 'left', f: 'b' })); seg(24, y + h + 3, 376, y + h + 3, A.rgba('#7a1420', 0.25), 1.4); } y += h + 6; } scrollMax = y + scroll + 40 - (700 + v.bot); }
    ctx.fillStyle = '#d9b06a'; ctx.fillRect(-v.side - 2, h0, 404 + v.side * 2, 56); seg(-v.side, h0 + 56, 400 + v.side, h0 + 56, A.INK, 2); plate('t0', 72, h0 + 28, 120, 38, 'Rüyalar', app.tab ? '#9b6a4a' : C.kirmizi, () => { app.tab = 0; scroll = 0; au.tick(1); }); plate('t2', 328, h0 + 28, 120, 38, 'Başlıklar', app.tab === 2 ? C.kirmizi : '#9b6a4a', () => { app.tab = 2; scroll = 0; au.tick(3); }); plate('t1', 200, h0 + 28, 120, 38, 'Uyanışlar', app.tab === 1 ? C.kirmizi : '#9b6a4a', () => { app.tab = 1; scroll = 0; au.tick(2); }); header('Dede Defteri', () => go(() => setScr('title')));
  };

  // --- Girdi: tek parmak ---
  const hitBtn = (x, y) => { for (let i = btns.length - 1; i >= 0; i--) { const b = btns[i]; if (b.clip !== undefined && y < b.clip) continue; if (b.w ? Math.abs(x - b.x) < b.w / 2 && Math.abs(y - b.y) < b.h / 2 : dist(x, y, b.x, b.y) < b.r + 6) return b; } return null; };
  cv.addEventListener('pointerdown', (e) => { e.preventDefault(); if (press) return; au.init(); const [x, y] = toWorld(e.clientX, e.clientY); try { cv.setPointerCapture(e.pointerId); } catch (er) { /* sentetik olay */ } press = { id: e.pointerId, x, y, sx: x, sy: y, btn: null, moved: 0 }; if (curCb) return; const b = hitBtn(x, y); if (b) { press.btn = b.id; return; } if (app.scr === 'play') { if (app.phase === 'intro') app.pt = Math.max(app.pt, 1.6); else if (app.phase === 'play' && !app.paused) { press.game = app.sim.down(x, y) === 'item'; press.off = !press.game; onEvents(app.sim); } } });
  cv.addEventListener('pointermove', (e) => { if (!press || e.pointerId !== press.id) return; const [x, y] = toWorld(e.clientX, e.clientY), dx = x - press.x, dy = y - press.y; press.x = x; press.y = y; press.moved += Math.hypot(dx, dy); if (!press.game && !press.off && !press.btn && app.scr === 'play' && app.phase === 'play' && !app.paused && !curCb) { press.game = true; app.sim.down(-999, -999); } if (press.game && app.phase === 'play' && !app.paused) app.sim.move(dx, dy); else if ((app.scr === 'map' || app.scr === 'book') && !press.game) { if (press.moved > 9) { press.btn = null; scroll -= dy; scrollV = -dy * 60; } } });
  const end = (e) => { if (!press || e.pointerId !== press.id) return; const p = press; press = null; if (p.game && app.sim) app.sim.up(); if (p.btn && e.type === 'pointerup' && !curCb) { const b = hitBtn(p.x, p.y); if (b && b.id === p.btn) { G.haptic.hit(0.35, 0.6); b.fn(); } } };
  cv.addEventListener('pointerup', (e) => { au.init(); end(e); }); cv.addEventListener('pointercancel', end); cv.addEventListener('contextmenu', (e) => e.preventDefault()); document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  const sleep = () => { if (app.scr === 'play' && app.phase === 'play') { app.paused = true; app.sim.up(); au.quiet(); } press = null; G.haptic.drag(0); au.suspend(); };
  document.addEventListener('visibilitychange', () => (document.hidden ? sleep() : au.resume())); G.pause = sleep; G.resume = () => au.resume();
  addEventListener('resize', resize);
  // iOS guvenli alani sayfa acildiktan sonra bildirebilir ve 'resize' gondermez.
  if (globalThis.ResizeObserver) new ResizeObserver(() => { const b = v.st; resize(); if (v.st !== b) G.native('alan', { info: `guvenli ${Math.round(v.st * v.s)}` }); }).observe(probe, { box: 'border-box' });

  // --- Kare ---
  let lastT = 0, avg = 16, trial = 0, was = 0, lock = false;
  const frame = (now) => {
    requestAnimationFrame(frame); const dt = Math.min(0.05, (now - lastT) / 1000 || 0.016), raw = now - lastT; lastT = now; G.tick(dt);
    // Cihaz yetisemezse kare hizini korumak icin cozunurluk kademeli duser.
    // Ise yaramazsa (Dusuk Guc Modu kareyi 30'a kilitler) geri alinir: bosuna bulaniklasmasin.
    if (raw > 200) return; avg += (raw - avg) * 0.06;
    if (trial > 0) { if (--trial === 0 && avg > was * 0.93) { quality = Math.min(1, quality + 0.15); lock = true; resize(); } return; }
    slow = Math.max(0, slow + (raw > 21 ? 1 : -0.7)); if (slow > 50 && quality > 0.6 && !lock) { was = avg; trial = 80; quality -= 0.15; slow = 0; resize(); }
  };
  G.tick = (dt) => {
    if (!app.paused) T += dt; app.t += dt; btns.length = 0; shake = Math.max(0, shake - dt * 2.6); if (!press) { scroll += scrollV * dt; scrollV *= Math.exp(-4 * dt); } else scrollV *= Math.exp(-14 * dt); scroll = clamp(scroll, 0, Math.max(0, scrollMax));
    if (cur !== curTo) { cur = curTo > cur ? Math.min(1, cur + dt * 3) : Math.max(0, cur - dt * 2.2); if (cur === 1 && curCb) { const f = curCb; curCb = null; curTo = 0; f(); } }
    au.update(); A.use(ctx); const z = v.s * v.dpr, [sx, sy] = shakeXY(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#2a0a16'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.setTransform(z, 0, 0, z, (v.side + sx) * z, (v.top + sy) * z);
    if (app.scr === 'play') { updatePlay(dt); drawPlay(); } else if (app.scr === 'title') drawTitle(dt); else if (app.scr === 'map') drawMap(); else if (app.scr === 'book') drawBook(); else if (app.scr === 'rx') drawRx(dt); else if (app.scr === 'end') drawEnd();
    ctx.setTransform(z, 0, 0, z, v.side * z, v.top * z); const e = cur < 0.5 ? 2 * cur * cur : 1 - Math.pow(2 - 2 * cur, 2) / 2, act = app.scr === 'play' ? actOf(app.idx) : 0; if (e > 0 || app.scr === 'play' || v.side > 20) W.curtain(v, e, T, act);
    if (app.scr === 'play' && (app.phase === 'intro' || (app.phase === 'play' && app.pt < 0.3)) && cur > 0.6) drawIntro();
  };
  G.loadSave(); resize(); if (globalThis.__UD_TEST__) G.tst = { vis, duty };
  const boot = () => { resize(); if (G.hasNative()) au.init(); if (globalThis.__UD_START__ >= 0) { start(globalThis.__UD_START__, 5); app.pt = 1.7; } G.native('ready', { info: `yazi tipi ${document.fonts.check('40px Rakkas', 'ş')} tuval ${cv.width}x${cv.height} guvenli ${Math.round(v.st * v.s)}` }); requestAnimationFrame(frame); };
  Promise.race([Promise.all([document.fonts.load('40px Rakkas', 'Uyandırma ş'), document.fonts.load('800 20px "Alegreya Sans"', 'Sessizlik ş')]), new Promise((r) => setTimeout(r, 1500))]).then(boot, boot);
})();
