// Dede, torun, kedi ve digerleri. Hepsi eklemli golge kuklasi.
(() => {
  const G = globalThis.G, A = G.A, { TAU, lerp, clamp } = G, C = A.C, sin = Math.sin, cos = Math.cos;
  const { S, E, R, L, J, dot, dots, ring, seg, limb } = A;
  const D = (G.D = {});

  // Basliklar: orijin tepenin ortasi, kenar y=3, genislik 46
  D.hats = {
    takke: () => { S(C.kirmizi, 'M-23 3Q-22 -20 0 -20Q22 -20 23 3Q0 -5 -23 3Z', { g: [0, -8, 24] }); dots(-16, -4, 16, -4, 8, 1.5); ring(0, -4, 11, 5, 1.3, Math.PI * 1.15, Math.PI * 1.85); dot(0, -20, 2.4, C.safran); },
    gece: () => { S(C.civit, 'M-23 2Q-20 -25 2 -28Q28 -30 37 -4L31 -1Q25 -15 15 -14Q22 -7 23 2Q0 -6 -23 2Z', { g: [0, -10, 32] }); for (const [x, y] of [[-10, -10], [2, -19], [14, -21], [6, -9]]) A.star(C.safran, x, y, 3.4, { w: 0.8 }); S(C.krem, 'M-25 5Q-26 -3 -20 -4Q0 -10 21 -4Q27 -3 25 5Q0 -4 -25 5Z', { w: 1.8 }); A.scallop(C.krem, 35, 0, 5.5, 7, 1.2, { w: 1.6 }); },
    hasir: () => { E('#dcae55', 0, 1, 39, 8); S('#e9c26c', 'M-21 0Q-20 -23 0 -23Q20 -23 21 0Q0 5 -21 0Z', { g: [0, -10, 24] }); L('M-16 -14Q0 -9 16 -14M-10 -20Q0 -16 10 -20', A.rgba('#7a4a1a', 0.6), 1.3); S(C.kirmizi, 'M-21 -1Q-21 -6 -20 -8Q0 -3 20 -8Q21 -6 21 -1Q0 5 -21 -1Z', { w: 1.5 }); dots(-30, 3, 30, 3, 13, 1, '#7a4a1a'); },
    asci: () => { S(C.beyaz, 'M-19 -4Q-34 -8 -29 -21Q-25 -32 -13 -28Q-6 -40 6 -35Q14 -38 20 -29Q32 -28 29 -16Q28 -7 19 -4Z', { g: [0, -18, 34] }); L('M-10 -8L-13 -20M1 -8V-24M11 -8L15 -20', A.rgba('#7a5a3a', 0.5), 1.5); S(C.beyaz, 'M-22 3Q-22 -6 -20 -9Q0 -15 20 -9Q22 -6 22 3Q0 -5 -22 3Z'); dots(-15, -5, 15, -5, 6, 1.4, C.kirmizi); },
    huni: () => { S(C.gri, 'M-26 2Q-12 -16 -4 -22L-3 -42L4 -44L5 -22Q13 -16 27 2Q0 -8 -26 2Z', { g: [0, -14, 32] }); L('M-5 -21Q0 -19 5 -21', A.INK, 1.6); L('M-14 -7Q-8 -14 -6 -17', '#fff', 2); dots(-17, -2, 17, -2, 8, 1.3); },
    kaptan: () => { S(C.beyaz, 'M-29 -13Q-26 -28 0 -29Q26 -28 29 -13Q22 -5 20 -5H-20Q-22 -5 -29 -13Z', { g: [0, -16, 32] }); S(C.civit, 'M-22 2Q-22 -5 -21 -9Q0 -14 21 -9Q22 -5 22 2Q0 -6 -22 2Z', { w: 1.8 }); S(A.INK, 'M-20 2Q0 -7 20 2Q14 9 0 8Q-14 9 -20 2Z', { g: 0 }); L('M-11 4Q0 -1 11 4', A.rgba('#ffffff', 0.5), 1.4); E(C.safran, 0, -15, 6, 6, { w: 1.6 }); L('M0 -19V-11M-3 -13Q0 -10 3 -13', A.INK, 1.4); },
    karpuz: () => { S('#3f8f4f', 'M-26 4Q-27 -26 0 -27Q27 -26 26 4Q0 -7 -26 4Z', { g: [0, -10, 30] }); L('M-15 -1Q-19 -15 -9 -24M0 -4Q-3 -16 0 -26M15 -1Q19 -15 9 -24', '#1f5230', 3.4); L('M-26 4Q0 -7 26 4', A.INK, 5.4); L('M-24 3.4Q0 -7 24 3.4', '#f3f0c8', 2.4); L('M0 -27q1 -7 7 -8', A.INK, 3.6); },
    tencere: () => { L('M-24 -11h-10M24 -11h10', A.INK, 7); L('M-25 -11h-8M25 -11h8', C.nar, 3.6); S('#5f93a8', 'M-23 2L-22 -25Q0 -31 22 -25L23 2Q0 -6 -23 2Z', { g: [0, -12, 30] }); E('#7fb2c4', 0, -26, 21, 4.6, { w: 1.6 }); L('M-24 2Q0 -7 24 2', A.INK, 5); L('M-22 1.6Q0 -7 22 1.6', '#a9d2dc', 2); A.rosette(0, -13, 5); L('M-17 -19V-8', '#fff', 2); },
    tac: () => { S(C.safran, 'M-23 3L-27 -21L-14 -10L-9 -28L0 -13L9 -28L14 -10L27 -21L23 3Q0 -5 -23 3Z', { g: [0, -10, 30] }); for (const [x, y, k] of [[-27, -22, C.nar], [-9, -29, C.turkuaz], [9, -29, C.turkuaz], [27, -22, C.nar]]) E(k, x, y, 3, 3, { w: 1.4 }); E(C.kirmizi, 0, -7, 4, 4.6, { w: 1.5 }); dot(-11, -5, 2, C.turkuaz); dot(11, -5, 2, C.turkuaz); },
  };

  // Bas: merkez (0,0), yaricap ~26.
  // f: open goz, look bakis, brow kas(-1 uzgun..1 kizgin), mouth 0..1, puff biyik, hat {y,r}, blush
  D.head = (t, f) => {
    const o = f.open || 0, look = f.look || 0, b = f.brow || 0, m = f.mouth || 0, p = f.puff || 0;
    E(C.deri, 25, 3, 6, 8); L('M24 0q4 3 0 7', A.INK, 1.4);
    E(C.beyaz, 22, -6, 6, 8, { w: 1.6 }); E(C.beyaz, -20, -6, 5, 7, { w: 1.6 });
    S(C.deri, 'M-22 -6Q-22 -28 1 -28Q24 -28 24 -4Q26 16 14 25Q2 32 -10 25Q-22 17 -22 -6Z', { g: [0, 0, 32] });
    E(A.rgba('#d1452f', 0.35 + (f.blush || 0) * 0.4), 14, 8, 5, 3.6, { w: 0, g: 0 });
    // agiz, biyigin altinda
    if (m > 0.04) { const h = 3 + m * 12; S('#4a0f16', `M-9 14Q-1 11 8 14Q10 ${14 + h} 0 ${15 + h}Q-10 ${14 + h} -9 14Z`, { w: 1.8, g: 0 }); if (m > 0.35) { E(C.nar, 0, 12 + h, 5, h * 0.24, { w: 0, g: 0 }); if (!f.noTeeth) R(C.beyaz, -4, 14, 3.4, 3, 0.8, { w: 0.8, g: 0 }); } }
    // gozler
    const ey = -5;
    for (const [x, s] of [[-10, 1], [9, 1]]) {
      const oo = f.one && x > 0 ? o * 0.08 : o;
      if (oo > 0.08) A.eye(x, ey, 6 * s + oo * 1.6, oo, look);
      else { L(`M${x - 6} ${ey - 1}Q${x} ${ey + 5} ${x + 6} ${ey - 1}`, A.INK, 2.2); L(`M${x - 5} ${ey + 1}l-2 3M${x + 5} ${ey + 1}l2 3`, A.INK, 1.4); }
      if (oo > 0.08 && oo < 0.75) L(`M${x - 8} ${ey - 5 * oo}Q${x} ${ey - 9 * oo} ${x + 8} ${ey - 5 * oo}`, A.INK, 2.2);
    }
    // kaslar: beyaz calilar
    const by = -14 - o * 4 - (f.browUp || 0) * 6;
    J(-11, by, b * 0.42, () => S(C.beyaz, 'M-10 2Q-8 -6 0 -5Q8 -6 9 1Q2 4 -10 2Z', { w: 1.7 }));
    J(10, by, -b * 0.42, () => S(C.beyaz, 'M-9 1Q-8 -6 0 -5Q8 -6 10 2Q2 4 -9 1Z', { w: 1.7 }));
    // burun
    S('#d9744a', 'M-4 -6Q-13 4 -9 9Q-1 14 7 9Q11 4 4 -6', { g: [-2, 4, 12] }); L('M-6 9q2 -2 3 0M3 9q2 -2 3 0', A.INK, 1.5);
    // palabiyik: nefesle kabarir
    const u = p * 5 + (f.mus || 0) * sin(t * 30) * 2;
    S(C.beyaz, `M-1 11Q-10 6 -17 ${12 - u * 0.4}Q-24 ${14 - u} -30 ${7 - u * 1.5}Q-28 ${22 - u * 0.7} -14 21Q-5 21 -1 15Q3 21 12 21Q27 ${22 - u * 0.7} 29 ${7 - u * 1.5}Q22 ${14 - u} 15 ${12 - u * 0.4}Q8 6 -1 11Z`, { g: [0, 14, 28] });
    L(`M-6 15Q-14 17 -21 ${15 - u * 0.6}M5 15Q13 17 20 ${15 - u * 0.6}`, A.rgba('#7a5a3a', 0.5), 1.2);
    // pamuk: ust uste uyanan oyuncuya destek
    if (f.pamuk) for (const [x, y] of [[-21, 5], [26, 4]]) A.scallop('#fffaf0', x, y, 6.5, 6, 1.6, { w: 1.6 });
    // takke
    const h = f.hat || {};
    if (!h.off) J(1, -20 - (h.y || 0), h.r || 0, D.hats[h.id || G.save.hat] || D.hats.takke);
    else { L('M-6 -27q-2 -8 3 -10M2 -28q2 -8 6 -7M9 -26q5 -4 8 -2', C.beyaz, 2.4); }
  };

  const sock = (x, y, rot, col, hole) => J(x, y, rot, () => { S(col, 'M-7 6V-6Q-8 -17 0 -18Q6 -18 6 -10V6Z', { g: [0, -4, 14], w: 1.8 }); dots(-4, 2, 4, 2, 3, 1.1); if (hole) { E(C.deri, -1, -16, 3.4, 4, { w: 1.3 }); } });

  // Yatan dede + mobilya. Orijin: tabanin ortasi. s: sim gorunumu
  D.lying = (t, s) => {
    const br = s.breath, yer = s.yer, aw = s.awake || 0;
    let sway = 0;
    if (yer === 'hamak') { sway = sin(t * 0.9) * 0.02; }
    if (yer === 'koltuk') {
      S(C.kahve, 'M-94 -34Q-104 -84 -70 -92Q-40 -110 0 -106Q40 -110 70 -92Q104 -84 94 -34Z', { g: [0, -64, 104] });
      S(C.kirmizi, 'M-84 -34Q-90 -78 -64 -84Q-36 -98 0 -95Q36 -98 64 -84Q90 -78 84 -34Z', { g: [0, -62, 92] });
      for (const x of [-48, 0, 48]) A.rosette(x, -76 - (x ? 0 : 5), 7);
      dots(-74, -56, 74, -56, 19, 1.4); L('M-8 -106Q0 -118 8 -106', A.INK, 5); L('M-8 -106Q0 -118 8 -106', C.safran, 2.4);
    } else if (yer === 'sandalyeler') {
      for (const x of [-66, 0, 66]) { R(C.kahve, x - 24, -86, 48, 9, 4); for (const q of [-19, 19]) limb(x + q, -80, x + q, -4, C.kahve, 4); R(C.turkuaz, x - 19, -74, 38, 26, 3); A.rosette(x, -61, 7); }
    } else {
      limb(-94, -2, -94, -100, C.kahve, 5); limb(94, -2, 94, -100, C.kahve, 5); dot(-94, -106, 6, C.safran); dot(94, -106, 6, C.safran);
      L('M-94 -92L-80 -58M-94 -92L-70 -66M94 -92L80 -58M94 -92L70 -66', A.INK, 1.6);
    }
    J(0, 0, sway, () => {
      if (yer === 'hamak') { S(C.krem, 'M-88 -70Q-50 -28 0 -28Q50 -28 88 -70Q70 -6 0 -4Q-70 -6 -88 -70Z', { g: [0, -34, 88] }); }
      const lift = aw * 20;
      // bacaklar
      A.curve(14, -44, 46, -58 - br * 1.5, 76, -42, C.civit, 19); A.curve(14, -40, 48, -46, 80, -40, C.civit, 18);
      for (let i = 0; i < 5; i++) { const x = 26 + i * 10; seg(x, -58 + Math.abs(i - 2) * 2, x + 2, -35, A.rgba('#fff3d6', 0.45), 2); }
      const tw = s.twitch * sin(t * 24) * 0.12;
      sock(86, -44, 0.32 + tw, C.safran, true); sock(76, -42, 0.1 - tw, C.kirmizi, false);
      // govde: nefesle kabaran gobek
      const g = 25 + br * 6;
      S(C.krem, `M-52 -40Q-50 ${-58 - lift} -30 ${-52 - g * 0.55}Q-6 ${-50 - g} 16 ${-46 - g * 0.36}Q30 -46 24 -32Q-14 -24 -46 -30Z`, { g: [-10, -48, 46] });
      S(C.yesil, `M-42 -36Q-42 ${-58 - lift * 0.5} -28 ${-51 - g * 0.55}Q-6 ${-49 - g} 12 ${-45 - g * 0.38}Q22 -44 18 -32Q-12 -25 -42 -32Z`, { g: [-10, -50, 40] });
      for (let i = 0; i < 4; i++) { const x = -30 + i * 12, y = -42 - g * (0.42 - Math.abs(i - 1.6) * 0.1); L(`M${x} ${y}l4 -5 4 5 -4 5Z`, C.safran, 1.6); }
      dots(-32, -34, 14, -35, 8, 1.2);
      // yastik + bas
      J(-74, -58, -0.5, () => { S(C.krem, 'M-20 -14Q0 -20 20 -14Q25 0 20 14Q0 20 -20 14Q-25 0 -20 -14Z', { g: [0, 0, 26] }); dots(-14, 9, 14, 9, 6, 1.2, C.kirmizi); });
      J(-60 + s.headX, -66 - br * 1.6 - lift, -0.36 + s.headR + aw * 0.3, () => D.head(t, s.face), 0.94);
      // gobege koyulan kol ve sarkan kol
      A.curve(-34, -50 - g * 0.2, -22, -34 - g * 0.1, -4, -46 - g * 0.62, C.krem, 9); E(C.deri, -1, -48 - g * 0.66, 6, 5, { w: 1.8 });
      const dang = sin(t * 0.8) * 0.05;
      J(-40, -40, dang, () => { A.curve(0, 0, -8, 12, -3, 24, C.krem, 9); S(C.deri, 'M-7 24Q-9 34 -3 36Q3 35 2 24Z', { w: 1.8 }); });
      A.rivet(-38, -42);
    });
    if (yer === 'koltuk') {
      R(C.kirmizi, -88, -32, 176, 20, 6, { g: [0, -22, 96] }); dots(-80, -22, 80, -22, 21, 1.5);
      for (const q of [-1, 1]) J(q * 93, 0, 0, () => { S(C.kahve, 'M-12 0V-42Q-15 -58 0 -58Q15 -58 12 -42V0Z', { g: [0, -30, 30] }); A.rosette(0, -45, 6); dots(0, -32, 0, -8, 5, 1.4); });
      R(C.kahve, -84, -13, 168, 9, 2); dots(-76, -8.5, 76, -8.5, 25, 1.1); for (const x of [-78, 78]) S(C.kahve, `M${x - 6} -4h12l-3 8h-6Z`, { w: 1.6 });
    } else if (yer === 'sandalyeler') {
      for (const x of [-66, 0, 66]) { R(C.kirmizi, x - 28, -34, 56, 12, 4); dots(x - 20, -28, x + 20, -28, 7, 1.3); for (const q of [-22, 22]) limb(x + q, -20, x + q, 0, C.kahve, 4); seg(x - 20, -10, x + 20, -10, A.INK, 3); }
    } else J(0, 0, sway, () => { S(C.nar, 'M-90 -72Q-60 -30 0 -27Q60 -30 90 -72Q74 -4 0 0Q-74 -4 -90 -72Z', { g: [0, -20, 90] }); L('M-76 -42Q-40 -12 0 -11Q40 -12 76 -42', C.safran, 3); for (let i = -4; i <= 4; i++) { const x = i * 15; dot(x, -18 - i * i * 0.9, 1.5); L(`M${x} ${-i * i * 1.1}v8`, C.krem, 2); } });
    // terlikler
    if (!s.noSlip) for (const x of [-22, 6]) J(x, 6, 0, () => { S(C.mor, 'M-11 3Q-12 -5 -2 -6Q8 -7 12 3Z', { g: [0, 0, 13], w: 1.6 }); dot(-3, -1.5, 1.3); });
  };

  // Uyanmis dede: buyuk kukla. Orijin: bel. p: poz {aL,eL,aR,eR (kol acilari), prop, face, lean, hop}
  D.big = (t, p) => {
    J(0, -(p.hop || 0), p.lean || 0, () => {
      const arm = (sx, a, e, prop) => J(sx, -92, 0, () => {
        const q = Math.sign(sx), ex = sin(a) * 52 * q, ey = -cos(a) * 52 * -1, fx = ex + sin(a + e) * 48 * q, fy = ey + cos(a + e) * 48;
        limb(0, 0, ex, ey, C.krem, 22); limb(ex, ey, fx, fy, C.krem, 19); A.rivet(ex, ey);
        J(fx, fy, -(a + e) * q, () => { if (prop) prop(q); E(C.deri, 0, 6, 12, 12); L('M-5 13v-6M0 15v-7M5 13v-6', A.INK, 1.6); });
      });
      if (p.backL) arm(-50, p.aL, p.eL, p.propL);
      S(C.krem, 'M-62 6Q-74 -70 -44 -104Q0 -122 44 -104Q74 -70 62 6Z', { g: [0, -46, 84] });
      S(C.yesil, 'M-54 8Q-64 -66 -38 -102L-8 -62L0 8ZM54 8Q64 -66 38 -102L8 -62L0 8Z', { g: [0, -40, 76] });
      for (const q of [-1, 1]) for (let i = 0; i < 4; i++) L(`M${q * 34 - 8} ${-66 + i * 19}l8 -8 8 8 -8 8Z`, C.safran, 2.6);
      dots(0, -44, 0, 0, 4, 2.6, C.kirmizi); dots(-50, 0, -8, 0, 7, 2); dots(8, 0, 50, 0, 7, 2);
      J(p.headX || 0, -146 - (p.neck || 0), p.headR || 0, () => D.head(t, p.face), 2.05);
      if (!p.backL) arm(-50, p.aL, p.eL, p.propL);
      arm(50, p.aR, p.eR, p.propR);
      A.rivet(-50, -92); A.rivet(50, -92);
    });
  };
  D.terlik = () => { S(C.mor, 'M-13 8Q-16 40 -9 56Q0 62 9 56Q16 40 13 8Z', { g: [0, 30, 34] }); S(C.safran, 'M-14 28Q0 20 14 28L12 52Q0 58 -12 52Z', { g: [0, 40, 18] }); ring(0, 42, 6, 7, 1.7, 0, TAU, C.mor); };
  D.mendil = (t) => { S(C.kirmizi, `M0 4Q${14 + sin(t * 9) * 8} 20 ${20 + sin(t * 9) * 10} 44Q4 38 ${-14 + sin(t * 9 + 1) * 8} 48Q-8 24 0 4Z`, { g: [0, 24, 30] }); dots(-4, 34, 12, 34, 4, 1.7); };
  D.seker = () => { E(C.nar, 0, 20, 10, 8); S(C.nar, 'M-9 20l-10 -7v14ZM9 20l10 -7v14Z', { w: 1.8 }); dots(-4, 20, 4, 20, 3, 1.4); };

  // Tepkiler: her biri zamanla (saniye) poz uretir. Sozler tepkiyle eslesir.
  const base = (o) => Object.assign({ aL: 0.5, eL: 0.5, aR: 0.5, eR: 0.5, lean: 0, hop: 0, face: { open: 1, brow: 0, mouth: 0, look: 0 } }, o);
  const talk = (t) => Math.max(0, sin(t * 17) * 0.5 + sin(t * 11) * 0.4) * (t < 2.6 ? 1 : 0.1);
  const RX = (D.RX = {
    terlik: (t) => { const thr = clamp((t - 1.0) / 0.22, 0, 1), w = t < 1 ? sin(t * 26) * 0.1 : 0; return base({ aR: lerp(2.9, 1.2, thr) + w, eR: lerp(-0.7, 0.2, thr), aL: 0.9, eL: 1.7, lean: lerp(-0.1, 0.12, thr), propR: thr < 0.6 ? D.terlik : null, face: { open: 1, brow: 1, mouth: 0.4 + talk(t) * 0.6, blush: 1, mus: 1 } }); },
    asker: (t) => base({ aR: 2.2, eR: 1.75, aL: 0.12, eL: 0, hop: t < 0.3 ? sin(t / 0.3 * Math.PI) * 22 : 0, headR: sin(t * 40) * 0.01, face: { open: 1, brow: 0.5, mouth: 0.2 + talk(t) * 0.7, look: 0, browUp: 0.5 } }),
    halay: (t) => base({ aR: 2.5 + sin(t * 9) * 0.25, eR: 0.3, aL: 1.7, eL: 0.2, hop: Math.abs(sin(t * 5)) * 22, lean: sin(t * 5) * 0.12, propR: () => D.mendil(t), face: { open: 0.25, brow: -0.6, mouth: 0.5 + sin(t * 10) * 0.3, browUp: 0.6 } }),
    uyukla: (t) => { const s = clamp((t - 1.7) / 0.9, 0, 1), sn = s > 0.9 ? 0.5 + 0.5 * sin(t * 2.6) : 0; return base({ aR: lerp(2.0, 0.15, s), eR: lerp(1, 0.1, s), aL: 0.2, eL: 0.2, lean: s * 0.1, headR: s * 0.42, neck: -s * 12, face: { open: lerp(1, 0, s), brow: lerp(1, -0.3, s), mouth: s > 0.5 ? sn * 0.45 : 0.3 + talk(t) * 0.7, puff: sn } }); },
    nutuk: (t) => base({ aR: 1.9, eR: 0.9 + sin(t * 8) * 0.25, aL: 0.9, eL: 1.8, lean: sin(t * 2) * 0.05, headR: sin(t * 4) * 0.05, face: { open: 0.8, brow: 0.7, mouth: talk(t) } }),
    saskin: (t) => base({ aR: 1.2, eR: 1.3, aL: 1.2, eL: 1.3, headR: sin(t * 3) * 0.12, face: { open: 1.15, brow: -0.8, browUp: 1, mouth: 0.25 + talk(t) * 0.4, look: sin(t * 3.4), hat: { r: 0.3, y: 2 } } }),
    ikram: (t) => base({ aR: 0.95, eR: 1.05 + sin(t * 3) * 0.08, aL: 0.4, eL: 1.8, lean: 0.06, propR: D.seker, face: { open: 0.55, brow: -0.5, mouth: 0.3 + talk(t) * 0.4, blush: 1, look: 0.4 } }),
    takke: (t) => { const v = Math.max(0, sin(clamp(t / 1.5, 0, 1) * Math.PI)) * 60; return base({ aR: 2.7, eR: 0.35, aL: 2.7, eL: 0.35, hop: Math.abs(sin(t * 12)) * 5, face: { open: 1.2, brow: -0.9, browUp: 1, mouth: 0.9 * (t < 1.7 ? 1 : 0.3), mus: 1, hat: { y: v, r: t < 1.5 ? t * 8.4 : 0.18 } } }); },
  });
  G.REACTIONS = [
    ['terlik', 'Benim terlik nerede? Hah, buldum!'], ['terlik', 'Ses çıkaranı terlik bulur. Bak, buldu.'], ['terlik', 'Sol terlik uyarı, sağ terlik karar!'],
    ['asker', 'Nöbet yerimi terk etmedim komutanım!'], ['asker', 'Adana 1961/3, emret! Kaç kişiyiz?'], ['asker', 'Uyumuyordum! Göz kapağı talimi!'],
    ['halay', 'Damat nerede? Halay niye durdu?'], ['halay', 'Davulu duydum, kalktım. Oynamadan yatmam!'], ['halay', 'Mendil bende, sıra sizde!'],
    ['uyukla', 'Bak bu evde bir daha... biri... çıt... hhorrr.'], ['uyukla', 'Sana iki çift lafım v... vvv... hhorrr.'], ['uyukla', 'Uyandım! Tamamen uyandım! Uya... hhorrr.'],
    ['nutuk', 'Biz senin yaşındayken sessizliği okula taşırdık!'], ['nutuk', 'Bir: ayıp. İki: ayıp. Üç: çay var mı?'], ['nutuk', 'Bu evin parkesi bile senden saygılı!'], ['nutuk', 'Rüyanın en güzel yerinde reklam girdi!'],
    ['saskin', 'Bayram mı geldi? Hangi bayram?'], ['saskin', 'Sabah mı oldu? Yoksa dün mü?'], ['saskin', 'Ben neredeyim? Sen kaçıncı torundun?'], ['saskin', 'Deprem mi? Sen mi? Aynı şey.'],
    ['ikram', 'Gel şeker al. Kaç yaşında bu, bilmem.'], ['ikram', 'Uyandırdın ama elin boş dönme.'], ['ikram', 'Al bunu, babana söyleme. Uykumu da söyleme.'],
    ['takke', 'Aman! Rüyamda da sen yapmıştın!'], ['takke', 'Kalbim! Yok yok, düdüklüymüş. Hâlâ ses var!'], ['takke', 'Takkem uçtu, aklım peşinden gitti!'],
  ];

  // Torun: esyayi bekleyen cocuk. m: bekle, donma, endise, sevinc
  D.torun = (t, m, k) => {
    const j = m === 'sevinc' ? Math.abs(sin(t * 8)) * 13 : 0, sh = m === 'endise' ? sin(t * 34) * 0.9 : 0;
    J(sh, -j, 0, () => {
      const a = m === 'sevinc' ? 2.6 : m === 'donma' ? 1.4 : 0.6 + sin(t * 2.4) * 0.08;
      limb(-5, -14, -6, -2, C.civit, 6); limb(5, -14, 6, -2, C.civit, 6); E(C.beyaz, -8, 0, 6, 3.4, { w: 1.6 }); E(C.beyaz, 8, 0, 6, 3.4, { w: 1.6 });
      S(C.turkuaz, 'M-11 -12Q-13 -32 0 -34Q13 -32 11 -12Z', { g: [0, -22, 16] }); for (const x of [-6, 0, 6]) seg(x, -29 + Math.abs(x) * 0.5, x, -14, A.rgba('#fff3d6', 0.55), 1.8);
      for (const q of [-1, 1]) { const hx = q * (11 + sin(a) * 11), hy = -28 + cos(a) * 12 - (m === 'endise' ? 8 : 0), ex = m === 'endise' ? q * 5 : hx; limb(q * 9, -28, ex, hy, C.turkuaz, 5); E(C.deri, ex, hy, 3.6, 3.6, { w: 1.5 }); }
      J(0, -46, m === 'bekle' ? sin(t * 1.3) * 0.06 : 0, () => {
        E(C.deri, 0, 0, 15, 14); S(C.koyu, 'M-16 1Q-20 -17 -6 -17L-9 -23L-1 -18L5 -24L6 -17Q19 -16 16 1Q12 -8 2 -7Q-10 -6 -16 1Z', { g: [0, -10, 20] });
        const op = m === 'sevinc' ? 0 : m === 'bekle' ? (sin(t * 0.9) > 0.985 ? 0 : 0.9) : 1.15;
        if (m === 'sevinc') L('M-9 1Q-6 -4 -3 1M3 1Q6 -4 9 1', A.INK, 2); else { A.eye(-6, 0, 4, op, k); A.eye(6, 0, 4, op, k); }
        if (m === 'sevinc') S('#4a0f16', 'M-5 5Q0 4 5 5Q4 12 0 12Q-4 12 -5 5Z', { w: 1.5 }); else if (m === 'donma') L('M-3 8H3', A.INK, 1.8); else if (m === 'endise') L('M-5 9l2.5 -2 2.5 2 2.5 -2 2.5 2', A.INK, 1.6); else L('M-3 7Q0 9 3 7', A.INK, 1.6);
        dot(-10, 5, 1.8, A.rgba('#d1452f', 0.5)); dot(10, 5, 1.8, A.rgba('#d1452f', 0.5));
      });
    });
  };

  // Gezenler
  const M = (D.mover = {});
  M.kedi = (t, m) => { const run = m.flee > 0, sp = m.wait > 0 ? 0 : run ? 20 : 7, w = t * sp, a = m.wait > 0 ? 0 : run ? 8 : 4; for (const [x, p] of [[-10, 0], [-6, 3], [8, 1.6], [12, 4.6]]) { const s = sin(w + p) * a; limb(x, -11, x + s, -1 - Math.max(0, cos(w + p)) * a * 0.5, C.koyu, 3.6); } L(`M-14 -16Q-26 ${-18} -24 ${-30 + sin(t * 3) * 4}`, A.INK, 6); L(`M-14 -16Q-26 ${-18} -24 ${-30 + sin(t * 3) * 4}`, C.koyu, 3); S('#4d2630', `M-16 -13Q-14 ${run ? -30 : -24} 2 -22Q16 -22 15 -12Q10 -6 -10 -7Q-16 -8 -16 -13Z`, { g: [0, -14, 18] }); dots(-9, -15, 5, -15, 4, 1.2); J(16, -24, sin(t * 1.4) * 0.08, () => { S('#4d2630', 'M-9 -5L-9 -15L-3 -10H3L9 -15L9 -4Q9 7 0 7Q-9 7 -9 -5Z', { g: [0, -2, 14] }); A.eye(-3.6, -2, 3, run ? 1.2 : 0.7, 0.3, '#f2c94c'); A.eye(4, -2, 3, run ? 1.2 : 0.7, 0.3, '#f2c94c'); dot(0.4, 2, 1.2, C.nar); L('M-6 3l-8 -1M7 3l8 -1', C.krem, 0.9); }); };
  M.robot = (t, m) => { E(C.gri, 0, -6, 19, 9); S('#5c6478', 'M-19 -7Q-17 -19 0 -19Q17 -19 19 -7Q0 3 -19 -7Z', { g: [0, -11, 20] }); A.eye(6, -11, 3.6, m.flee > 0 ? 1.2 : 0.6, 0.5); A.eye(-3, -11, 3.6, m.flee > 0 ? 1.2 : 0.6, 0.5); dot(-12, -9, 1.8, sin(t * 6) > 0 ? C.nar : C.koyu); J(16, 1, t * 9, () => L('M-5 0H5M0 -5V5', C.safran, 1.8)); };
  M.tavuk = (t, m) => { const w = t * (m.flee > 0 ? 24 : 9), bob = m.wait > 0 ? Math.max(0, sin(t * 7)) * 9 : Math.abs(sin(w)) * 2; L(`M-3 -8l${sin(w) * 5} 8M3 -8l${-sin(w) * 5} 8`, C.safran, 2.6); S(C.beyaz, 'M-18 -22Q-10 -14 2 -20Q14 -20 13 -10Q8 -4 -4 -5Q-16 -6 -18 -22Z', { g: [-2, -12, 18] }); J(-3, -12, m.flee > 0 ? sin(t * 30) * 0.5 : 0, () => { S(C.krem, 'M-8 -3Q0 -6 6 0Q-2 6 -8 -3Z', { w: 1.5 }); }); J(11, -20 + bob, m.wait > 0 ? 0.3 : 0, () => { S(C.beyaz, 'M-6 8Q-6 -8 1 -8Q8 -8 6 8Z', { g: [0, 0, 10] }); S(C.kirmizi, 'M-4 -7Q-5 -13 -1 -11Q1 -15 3 -10Q6 -12 5 -6Z', { w: 1.4 }); S(C.safran, 'M6 -3l7 2 -7 3Z', { w: 1.3 }); A.eye(2, -2, 2.4, 1, 0.3); dot(6, 4, 2, C.kirmizi); }); };
  M.kaplumbaga = (t, m) => { const w = t * 3; for (const [x, p] of [[-11, 0], [10, 2]]) limb(x, -5, x + sin(w + p) * 3, 0, C.yesil, 5); E(C.yesil, 21, -9 + sin(w) * 0.8, 6.5, 5.5); A.eye(23, -11 + sin(w) * 0.8, 2.2, 0.6, 0.3); S('#7a5a2a', 'M-18 -5Q-16 -24 0 -24Q16 -24 18 -5Z', { g: [0, -12, 20] }); A.rosette(0, -13, 6); dots(-13, -8, 13, -8, 6, 1.3); };

  // Calanlar
  const K = (D.ringer = {});
  const shake = (r, t) => (r.on ? sin(t * 70) * (r.t < 2.1 ? 1 : 2.4) : 0);
  const table = () => { for (const x of [-10, 10]) limb(x, -14, x * 1.3, 0, C.kahve, 3); E(C.kahve, 0, -15, 17, 5.5); dots(-11, -15, 11, -15, 6, 1.1); };
  K.telefon = (t, r) => { table(); J(shake(r, t), -17, 0, () => { S(C.kirmizi, 'M-14 0Q-12 -12 -7 -13H7Q12 -12 14 0Z', { g: [0, -6, 15] }); E(C.krem, 0, -6, 5, 4.4, { w: 1.4 }); ring(0, -6, 3, 6, 0.7, 0, TAU, A.INK); J(0, -15 - (r.on && r.t > 2.1 ? Math.abs(sin(t * 30)) * 4 : 0), 0, () => S(C.kirmizi, 'M-16 2Q-17 -5 -9 -5H9Q17 -5 16 2Q10 4 8 -1H-8Q-10 4 -16 2Z', { g: [0, -2, 16] })); }); };
  K.caydanlik = (t, r) => { table(); J(shake(r, t), -17, 0, () => { if (r.on) for (let i = 0; i < 3; i++) dot(18 + ((t * 40 + i * 9) % 26), -14 - ((t * 40 + i * 9) % 26) * 0.5, 2 + ((t * 40 + i * 9) % 26) * 0.14, 'rgba(255,243,214,.7)'); S(C.gri, 'M-11 0Q-15 -13 0 -14Q15 -13 11 0Z', { g: [0, -7, 14] }); L('M10 -7L18 -13', A.INK, 5); L('M10 -7L18 -13', C.gri, 2.4); L('M-10 -11Q-20 -9 -11 -2', A.INK, 2.6); dot(0, -16, 2.6, C.kirmizi); }); };
  K.radyo = (t, r) => { table(); J(shake(r, t), -17, 0, () => { R(C.kahve, -16, -20, 32, 20, 4); E(C.krem, -6, -10, 6.5, 6.5, { w: 1.6 }); ring(-6, -10, 3.6, 7, 0.9, 0, TAU, A.INK); dot(8, -13, 2.6, C.safran); dot(8, -6, 2.6, C.nar); L('M10 -20l7 -13', A.INK, 1.8); }); };
})();
