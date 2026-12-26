// Odalar, engeller, ruya baloncuklari, isik.
(() => {
  const G = globalThis.G, A = G.A, { TAU, lerp, clamp } = G, C = A.C, sin = Math.sin, cos = Math.cos;
  const { S, E, R, L, J, dot, dots, ring, seg, limb } = A;
  const W = (G.W = {});
  // isik: perdenin rengi. Her perde kendi saatine sahip.
  W.THEME = [
    { hi: '#ffd98a', wall: '#f3b255', low: '#d97f35', floor: '#e59a4a', line: '#b0602a', edge: '#5a1420', deep: '#2a0a16', glow: '#ffe9ae', lx: 200, ly: 330 },
    { hi: '#e9f0b4', wall: '#a9cfa0', low: '#5fa48f', floor: '#d8c07c', line: '#8f8a4e', edge: '#144047', deep: '#0a1f2a', glow: '#fbf3c0', lx: 205, ly: 330 },
    { hi: '#ffd7a0', wall: '#f79b78', low: '#d65c74', floor: '#d98a62', line: '#95454a', edge: '#4a1746', deep: '#210b2b', glow: '#ffe6b8', lx: 230, ly: 310 },
    { hi: '#8fa6dc', wall: '#50649f', low: '#33407c', floor: '#5c5a93', line: '#34356a', edge: '#141338', deep: '#090818', glow: '#ffe2a0', lx: 190, ly: 350 },
  ];
  const grad = (y0, y1, st) => { const g = A.c.createLinearGradient(0, y0, 0, y1); st.forEach(([p, k]) => g.addColorStop(p, k)); return g; };
  const frame = (x, y, w, h, fn) => { R(C.kahve, x, y, w, h, 3); R(C.krem, x + 5, y + 5, w - 10, h - 10, 1, { w: 1.4 }); dots(x + 2.6, y + 2.6, x + w - 2.6, y + 2.6, Math.round(w / 7), 0.8); dots(x + 2.6, y + h - 2.6, x + w - 2.6, y + h - 2.6, Math.round(w / 7), 0.8); A.c.save(); A.c.beginPath(); A.c.rect(x + 6, y + 6, w - 12, h - 12); A.c.clip(); J(x + w / 2, y + h / 2, 0, fn); A.c.restore(); };
  const windowAt = (x, y, w, h, night) => {
    const c = A.c; R(C.kahve, x, y, w, h, 4); c.fillStyle = grad(y, y + h, night ? [[0, '#101a45'], [1, '#33498c']] : [[0, '#fff0c0'], [1, '#ffd07a']]); c.fillRect(x + 6, y + 6, w - 12, h - 12);
    if (night) { E('#ffe9b0', x + w * 0.68, y + h * 0.32, 10, 10, { w: 0 }); E('#1a2656', x + w * 0.68 - 5, y + h * 0.32 - 2, 9, 9, { w: 0, g: 0 }); for (let i = 0; i < 8; i++) dot(x + 12 + (i * 37) % (w - 24), y + 12 + (i * 23) % (h * 0.5), 0.9 + (i % 3) * 0.4, '#fff0c8'); }
    S(night ? '#1a2450' : '#e0913f', `M${x + 6} ${y + h - 6}v-14l8 -7 8 7v-10h12v6l9 -12 9 12v8h${Math.max(4, w - 70)}v10Z`, { w: 0 });
    seg(x + w / 2, y + 4, x + w / 2, y + h - 4, A.INK, 3); seg(x + 4, y + h * 0.42, x + w - 4, y + h * 0.42, A.INK, 3);
    for (const q of [0, 1]) { const X = q ? x + w + 6 : x - 6, s = q ? -1 : 1; S(night ? C.mor : C.nar, `M${X} ${y - 6}h${s * w * 0.36}Q${X + s * w * 0.3} ${y + h * 0.55} ${X + s * w * 0.06} ${y + h * 0.62}Q${X + s * w * 0.18} ${y + h * 0.8} ${X + s * w * 0.12} ${y + h + 10}h${-s * w * 0.16}Z`, { g: [X, y + h * 0.4, h * 0.7] }); dots(X + s * 6, y + 2, X + s * w * 0.3, y + 2, 4, 1.3); }
    seg(x - 14, y - 7, x + w + 14, y - 7, A.INK, 5); seg(x - 14, y - 7, x + w + 14, y - 7, C.safran, 2);
  };

  // Kisa ekranda duvar susleri gostergenin altina sigacak kadar kuculur; yer yoksa cizilmez.
  W.wallK = (v) => { const k = Math.min(1, (116 + v.top - v.st - 84) / 104); return k < 0.5 ? 0 : k; };
  // Durağan oda: tuvale bir kez cizilir.
  W.room = (act, L_, v) => {
    const c = A.c, T = W.THEME[act], x0 = -v.side - 2, x1 = 402 + v.side, y0 = -v.top - 2, y1 = 702 + v.bot, H = 150, w = x1 - x0;
    A.glow = T.glow;
    c.fillStyle = grad(y0, H, [[0, T.low], [0.45, T.wall], [1, T.hi]]); c.fillRect(x0, y0, w, H - y0);
    if (act === 2) {
      // Balkon: gokyuzu, sehir silueti, korkuluk
      c.fillStyle = grad(y0, H, [[0, '#8a3f7c'], [0.45, '#f07f6c'], [0.8, '#ffc27a'], [1, '#ffe3a0']]); c.fillRect(x0, y0, w, H - y0);
      E('#fff0b8', 292, 72, 30, 30, { w: 0, g: 0 }); for (const [x, y, s] of [[70, 8, 1], [330, -30, 1.3], [180, -60, 0.9]]) J(x, y, 0, () => S(A.rgba('#fff0c8', 0.5), 'M-34 6Q-36 -6 -20 -6Q-12 -18 2 -10Q16 -16 20 -4Q36 -4 34 6Z', { w: 0 }), s);
      S('#8f4560', `M${x0} 150V104h30v-14h22v20h16V78l14 -12 14 12v30h26V92h34v22h18V86h10V70h6v16h10v28h30V98h26v16h22V84h30v26h24V96h${w}V150Z`, { w: 0 }); S('#6b2f52', `M${x0} 150v-24h50v-10h28v14h40v-18h20v20h60v-12h36v10h50v-20h24v22h${w}v18Z`, { w: 0 });
      for (let x = x0 + 4; x < x1; x += 22) { seg(x, 104, x, 152, A.INK, 4.4); seg(x, 104, x, 152, C.yesil, 2); L(`M${x} 122q11 -14 22 0q-11 14 -22 0`, A.INK, 2.6); L(`M${x} 122q11 -14 22 0q-11 14 -22 0`, C.yesil, 1.2); }
      seg(x0, 103, x1, 103, A.INK, 9); seg(x0, 103, x1, 103, C.yesil, 5.4); dots(x0 + 6, 103, x1 - 6, 103, Math.round(w / 12), 1.2);
      if (W.wallK(v) > 0.9) { L(`M${x0} 26Q200 62 ${x1} 18`, A.INK, 1.6); for (const [x, y, k] of [[56, 40, C.krem], [104, 45, C.kirmizi], [340, 34, C.turkuaz]]) J(x, y, 0, () => { S(k, 'M-13 0L-20 10L-13 15L-11 11V32H11V11L13 15L20 10L13 0Q0 6 -13 0Z', { g: [0, 14, 24] }); dots(-6, 26, 6, 26, 4, 1.1); seg(-9, -3, -9, 3); seg(9, -3, 9, 3); }); }
    } else {
      // Duvar kagidi: delik islemeli
      for (let j = 0, y = H - 26; y > y0; y -= 34, j++) for (let x = x0 + (j % 2) * 20; x < x1 + 20; x += 40) act === 1 ? (() => { c.strokeStyle = A.rgba(T.low, 0.45); c.lineWidth = 1; c.strokeRect(x, y - 17, 40, 34); dot(x + 20, y, 2, A.rgba(T.edge, 0.12)); })() : A.rosette(x, y, 6, A.rgba(act === 3 ? '#b9c6f2' : '#fff2c4', act === 3 ? 0.13 : 0.32));
      const put = (cx, fn) => { const k = W.wallK(v); if (k) J(cx, 116, 0, () => { c.translate(-cx, -116); fn(); }, k); };
      if (act === 0) { put(79, () => windowAt(36, 14, 86, 92, false)); put(193, () => frame(166, 22, 54, 66, () => { E(C.turkuaz, 0, 8, 40, 40, { w: 0 }); J(0, 8, 0, () => D_mini(0)); })); put(266, () => frame(246, 40, 40, 34, () => { E('#e7a15a', 0, 0, 30, 30, { w: 0 }); A.itemIn('keci', 0, 2, 11, 0); })); put(338, () => clock(338, 52)); }
      if (act === 1) { put(95, () => { shelf(20, 62, 150); A.itemIn('cay', 48, 46, 13, 0); A.itemIn('kapak', 88, 48, 15, 0); A.itemIn('tursu', 132, 45, 15, 0); }); put(251, () => windowAt(214, 10, 74, 84, false)); put(343, () => { for (const [i, x] of [318, 342, 366].entries()) { seg(x, 14, x, 26, A.INK, 2); J(x, 26, 0, () => { seg(0, 0, 0, 34, A.INK, 5); seg(0, 0, 0, 34, C.gri, 2.4); i === 1 ? S(C.gri, 'M-7 32h14v14h-14Z', { w: 1.6 }) : E(C.gri, 0, 42, 8, 10, { w: 1.8 }); if (i === 1) dots(-4, 39, 4, 39, 3, 1); }); } seg(304, 14, 382, 14, A.INK, 5); seg(304, 14, 382, 14, C.safran, 2); }); }
      if (act === 3) { put(203, () => windowAt(150, 8, 106, 98, true)); put(67, () => frame(40, 26, 54, 64, () => { E(C.mor, 0, 8, 40, 40, { w: 0 }); J(0, 8, 0, () => D_mini(1)); })); put(338, () => clock(338, 50)); }
      R(act === 1 ? C.turkuaz : C.kahve, x0 - 4, H - 22, w + 8, 24, 0); dots(x0 + 4, H - 10, x1 - 4, H - 10, Math.round(w / 9), 1.6); seg(x0, H - 17, x1, H - 17, A.rgba('#ffe7a8', 0.3), 1.4);
    }
    // Zemin
    c.fillStyle = grad(H, y1, [[0, A.mix(T.floor, T.hi, 0.35)], [0.5, T.floor], [1, A.mix(T.floor, T.edge, 0.35)]]); c.fillRect(x0, H + 2, w, y1 - H);
    seg(x0, H + 2, x1, H + 2, A.INK, 3);
    if (act === 1 || act === 2) { const q = act === 1 ? 50 : 58; for (let j = 0, y = H + 2; y < y1; y += q, j++) for (let x = Math.floor(x0 / q) * q, i = 0; x < x1; x += q, i++) { if ((Math.round(x / q) + j) % 2) { c.fillStyle = A.rgba(act === 1 ? T.low : T.edge, act === 1 ? 0.3 : 0.13); c.fillRect(x, y, q, q); } c.strokeStyle = A.rgba(T.line, 0.4); c.lineWidth = 1.2; c.strokeRect(x, y, q, q); ring(x + q / 2, y + q / 2, q * 0.2, 4, 1.8, 0, TAU, A.rgba(T.line, 0.35)); } }
    else { const rnd = G.rng(act * 91 + 5); for (let y = H + 2, j = 0; y < y1; y += 27, j++) { seg(x0, y, x1, y, A.rgba(T.line, 0.65), 1.5); for (let x = x0 + rnd() * 90; x < x1; x += 90 + rnd() * 80) { seg(x, y, x, y + 27, A.rgba(T.line, 0.65), 1.5); dot(x - 4, y + 5, 1, A.rgba(T.line, 0.8)); dot(x + 4, y + 22, 1, A.rgba(T.line, 0.8)); } for (let k = 0; k < 4; k++) { const x = x0 + rnd() * w, z = 20 + rnd() * 40; L(`M${x.toFixed(0)} ${(y + 8 + rnd() * 12).toFixed(0)}q${(z / 2).toFixed(0)} ${(rnd() * 6 - 3).toFixed(0)} ${z.toFixed(0)} 0`, A.rgba(T.line, 0.25), 1); } } }
    // Pencereden yere vuran isik
    if (act !== 2) { const [a, b] = act === 0 ? [44, 114] : act === 1 ? [220, 282] : [158, 248], k = act === 1 ? -70 : 70, g = grad(H, 430, [[0, A.rgba(act === 3 ? '#c4d4ff' : '#fff6cc', act === 3 ? 0.3 : 0.5)], [1, 'rgba(255,240,190,0)']]), m = (a + b) / 2; if (W.wallK(v)) for (const [p, q] of [[a, m - 3], [m + 3, b]]) { c.fillStyle = g; c.beginPath(); c.moveTo(p, H + 3); c.lineTo(q, H + 3); c.lineTo(m + (q - m) * 1.7 + k, 430); c.lineTo(m + (p - m) * 1.7 + k, 430); c.closePath(); c.fill(); } }
    if (L_) for (const p of L_.p) patch(p, T);
  };
  const D_mini = (n) => { S(n ? C.kirmizi : C.yesil, 'M-20 40Q-18 14 0 14Q18 14 20 40Z', { w: 1.6 }); J(0, 0, 0, () => G.D.head(0, { open: n ? 0 : 0.8, brow: n ? 0 : 0.4, hat: { id: 'takke' } }), 0.6); };
  const clock = (x, y) => { E(C.kahve, x, y, 25, 25); E(C.krem, x, y, 19, 19, { w: 1.6 }); ring(x, y, 15, 12, 1.3, 0, TAU, C.koyu); A.star(C.safran, x, y - 28, 6, { w: 1.4 }); };
  const shelf = (x, y, w) => { R(C.kahve, x, y, w, 9, 2); dots(x + 6, y + 4.5, x + w - 6, y + 4.5, Math.round(w / 9), 1.2); for (const q of [x + 14, x + w - 14]) S(C.kahve, `M${q - 5} ${y + 9}h10l-5 14Z`, { w: 1.6 }); };
  const patch = ([k, x, y, w, h], T) => {
    const c = A.c; if (k === 'ruzgar') return;
    if (k === 'hali') {
      c.save(); R(C.kirmizi, x, y, w, h, 4, { w: 2.2, g: [x + w / 2, y + h / 2, Math.max(w, h) * 0.7] }); R(C.civit, x + 7, y + 7, w - 14, h - 14, 2, { w: 1.4, g: [x + w / 2, y + h / 2, Math.max(w, h) * 0.6] }); R(C.kirmizi, x + 15, y + 15, w - 30, h - 30, 2, { w: 1.4 });
      dots(x + 11, y + 11, x + w - 11, y + 11, Math.round(w / 8), 1.3); dots(x + 11, y + h - 11, x + w - 11, y + h - 11, Math.round(w / 8), 1.3); dots(x + 11, y + 19, x + 11, y + h - 19, Math.round(h / 8), 1.3); dots(x + w - 11, y + 19, x + w - 11, y + h - 19, Math.round(h / 8), 1.3);
      const n = Math.max(1, Math.round(Math.max(w, h) / 62)); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, X = w > h ? x + 15 + (w - 30) * u : x + w / 2, Y = w > h ? y + h / 2 : y + 15 + (h - 30) * u, q = Math.min(w, h, 90) * 0.24; J(X, Y, 0, () => { S(C.safran, `M0 ${-q}L${q * 1.15} 0L0 ${q}L${-q * 1.15} 0Z`, { w: 1.4 }); S(C.kirmizi, `M0 ${-q * 0.6}L${q * 0.7} 0L0 ${q * 0.6}L${-q * 0.7} 0Z`, { w: 1.2 }); A.rosette(0, 0, q * 0.27); }); }
      for (let X = x + 4; X < x + w; X += 7) { seg(X, y - 1, X, y - 6, C.krem, 1.6); seg(X, y + h + 1, X, y + h + 6, C.krem, 1.6); } c.restore();
    } else if (k === 'gicir') {
      // Gicirdayan tahta: farkli renk, kalkik uc, catlak, oynak civi
      const n = Math.max(2, Math.round(h / 25)), q = h / n, wood = A.mix(T.floor, '#5a2a18', 0.42);
      for (let i = 0; i < n; i++) { const o = (i % 2 ? 7 : -3), r = (i % 2 ? 1 : -1) * 0.018; J(x + w / 2 + o, y + q * (i + 0.5), r, () => { R(wood, -w / 2, -q / 2 + 1, w, q - 2.5, 2, { w: 2.2, g: [0, 0, w * 0.6] }); L(`M${-w * 0.3} ${-q / 2 + 2}l7 6 -3 5 9 ${q * 0.3}`, A.INK, 1.5); L(`M${w * 0.1} 0q14 -4 ${w * 0.3} 1`, A.rgba('#1b0c10', 0.45), 1.2); for (const s of [-1, 1]) { dot(s * (w / 2 - 6), -q * 0.2, 2, A.INK); dot(s * (w / 2 - 6) - 0.6, -q * 0.2 - 0.6, 0.9); } }); }
    } else {
      const X = x + w / 2, Y = y + h / 2; J(X, Y, 0, () => { S(A.rgba('#4fa7b8', 0.72), `M${-w * 0.5} 0Q${-w * 0.5} ${-h * 0.42} ${-w * 0.2} ${-h * 0.4}Q${w * 0.05} ${-h * 0.58} ${w * 0.28} ${-h * 0.36}Q${w * 0.54} ${-h * 0.3} ${w * 0.48} ${h * 0.08}Q${w * 0.5} ${h * 0.45} ${w * 0.12} ${h * 0.42}Q${-w * 0.2} ${h * 0.56} ${-w * 0.34} ${h * 0.34}Q${-w * 0.52} ${h * 0.3} ${-w * 0.5} 0Z`, { w: 1.8 }); L(`M${-w * 0.3} ${-h * 0.12}q${w * 0.12} ${-h * 0.14} ${w * 0.24} 0M${w * 0.06} ${h * 0.16}q${w * 0.12} ${-h * 0.14} ${w * 0.24} 0`, 'rgba(255,255,255,.75)', 2.4); dots(-w * 0.1, h * 0.26, w * 0.1, h * 0.26, 3, 2, 'rgba(255,255,255,.7)'); });
    }
  };

  // Engeller. o.hit carpinca 1'den sonumlenir: sallanma.
  const P = {
    sehpa: () => { for (const x of [-36, 36]) limb(x, -26, x, -2, C.kahve, 5); R(C.kahve, -46, -40, 92, 18, 5); dots(-38, -31, 38, -31, 13, 1.5); A.scallop(C.krem, 0, -42, 15, 10, 2, { w: 1.6 }); ring(0, -42, 9, 8, 1.2, 0, TAU, C.nar); },
    masa: () => { for (const x of [-54, 54]) limb(x, -34, x, -2, C.kahve, 6); S(C.krem, 'M-66 -54H66V-32L55 -22L44 -32L33 -22L22 -32L11 -22L0 -32L-11 -22L-22 -32L-33 -22L-44 -32L-55 -22L-66 -32Z', { g: [0, -40, 70] }); dots(-58, -46, 58, -46, 15, 1.7, C.kirmizi); A.itemIn('tursu', -30, -64, 14, 0); E(C.turkuaz, 22, -56, 18, 6); E(C.nar, 18, -60, 6, 6, { w: 1.6 }); E(C.yesil, 28, -60, 6, 6, { w: 1.6 }); },
    sandalye: () => { for (const x of [-15, 15]) limb(x, -50, x, -2, C.kahve, 4.5); R(C.nar, -21, -26, 42, 13, 4); R(C.kahve, -19, -58, 38, 16, 4); A.rosette(0, -50, 5.5); dots(-14, -19.5, 14, -19.5, 6, 1.3); },
    puf: () => { S(C.turkuaz, 'M-27 -6Q-31 -30 0 -32Q31 -30 27 -6Q0 4 -27 -6Z', { g: [0, -16, 30] }); L('M0 -31Q-14 -18 -13 -3M0 -31Q14 -18 13 -3', A.INK, 1.4); dots(-22, -13, 22, -13, 9, 1.6); dot(0, -32, 3, C.safran); },
    kutu: () => { R('#b98548', -24, -34, 48, 34, 2); S('#cf9b5b', 'M-24 -34L-33 -44L-6 -42L0 -34ZM24 -34L33 -44L6 -42L0 -34Z', { w: 1.8 }); L('M-24 -16H24', A.INK, 1); L('M-10 -8h20M-10 -12l3 -5 3 5', A.INK, 1.6); },
    vazo: () => { for (const [a, k] of [[-0.35, C.nar], [0, C.safran], [0.35, C.pembe]]) J(0, -34, a, () => { seg(0, 0, 0, -22, C.yesil, 3); A.scallop(k, 0, -26, 6.5, 6, 1.6, { w: 1.5 }); dot(0, -26, 1.8); }); S(C.civit, 'M-7 -38Q-5 -31 -12 -24Q-18 -12 -8 0H8Q18 -12 12 -24Q5 -31 7 -38Z', { g: [0, -16, 20] }); dots(-10, -20, 10, -20, 6, 1.3); A.rosette(0, -11, 4.5); },
    lamba: () => { E(C.kahve, 0, -3, 12, 5); limb(0, -5, 0, -72, C.safran, 3); S(C.nar, 'M-13 -98H13L23 -68H-23Z', { g: [0, -76, 28] }); dots(-18, -73, 18, -73, 8, 1.6); A.rosette(0, -84, 5); L('M12 -68v12', A.INK, 1.4); dot(12, -55, 2, C.safran); },
    saksi: () => { for (const [a, l] of [[-0.9, 34], [-0.45, 46], [0, 52], [0.45, 45], [0.9, 33]]) J(0, -22, a, () => { S(C.yesil, `M0 0Q-9 ${-l * 0.55} 0 ${-l}Q9 ${-l * 0.55} 0 0Z`, { w: 1.7, g: [0, -l / 2, l * 0.6] }); dots(0, -l * 0.25, 0, -l * 0.75, 4, 1); }); S(C.nar, 'M-16 -22H16L11 0H-11Z', { g: [0, -12, 18] }); R(C.nar, -18, -27, 36, 7, 2); dots(-10, -11, 10, -11, 5, 1.5); },
    kova: () => { L('M-15 -28Q0 -50 15 -28', A.INK, 2.6); S(C.gri, 'M-17 -29H17L12 0H-12Z', { g: [0, -14, 20] }); E('#4fa7b8', 0, -29, 17, 5); L('M-15 -18H15', A.INK, 1.4); dots(-10, -10, 10, -10, 6, 1.4); },
    can: (t, o) => { E(C.kahve, 0, -3, 10, 4); limb(0, -4, 0, -78, C.kahve, 3); limb(0, -78, 14, -78, C.kahve, 3); J(0, -72, 0, () => { E(C.safran, 0, 0, 15, 4.5, { w: 1.6 }); for (let i = -2; i <= 2; i++) J(i * 6, 3, sin(t * 2 + i) * 0.06 + o.hit * sin(t * 26 + i) * 0.6, () => { seg(0, 0, 0, 6, A.INK, 1); R(C.krem, -2, 6, 4, 20 - Math.abs(i) * 3, 1.5, { w: 1.4 }); }); }); },
    sise: () => { S(C.yesil, 'M-4 -40H4V-28Q11 -23 10 -14V0H-10V-14Q-11 -23 -4 -28Z', { g: [0, -14, 20] }); R(C.krem, -8, -16, 16, 9, 1, { w: 1.2 }); dots(-4, -11.5, 4, -11.5, 3, 1, C.kirmizi); R(C.safran, -4, -44, 8, 5, 1, { w: 1.4 }); },
    paravan: (t, o) => { const n = Math.max(3, Math.round(o.w / 38)), q = o.w / n; for (let i = 0; i < n; i++) { const x = -o.w / 2 + i * q, a = i % 2 ? 4 : 0; S(i % 2 ? C.mor : C.kirmizi, `M${x} ${-a}V${-52 - a}Q${x + q / 2} ${-68 - a} ${x + q} ${-52 - (4 - a)}V${-(4 - a)}Z`, { g: [x + q / 2, -32, q] }); A.rosette(x + q / 2, -40, 7.5); L(`M${x + 7} ${-10 - 2}H${x + q - 7}V-24H${x + 7}Z`, A.INK, 1); dots(x + 9, -18, x + q - 9, -18, 4, 1.4); } for (let i = 0; i <= n; i++) { const x = -o.w / 2 + i * q; seg(x, 0, x, -54, A.INK, 4.4); seg(x, -2, x, -53, C.safran, 1.8); dot(x, -57, 3, C.safran); } },
  };
  W.prop = (o, t) => J(o.x, o.y, o.hit * sin(t * 30) * 0.13 * (o.w ? 0.25 : 1), () => { E('rgba(27,12,16,.28)', 0, 0, (o.w ? o.w / 2 : o.r) + 5, 6, { w: 0, g: 0 }); P[o.k](t, o); });
  // Esinti: kagit kesme kivrimlar ve savrulan yapraklar
  W.wind = ([, x, y, w, h, d], t, g) => { const c = A.c; for (let i = 0; i < 5; i++) { const u = ((t * 0.42 + i * 0.37) % 1), X = d > 0 ? x + u * w : x + w - u * w, Y = y + h * (0.12 + 0.19 * i) + sin(t * 2 + i) * 4; c.globalAlpha = (0.16 + g * 0.8) * sin(u * Math.PI); L(`M${(X - 26 * d).toFixed(1)} ${Y.toFixed(1)}q${13 * d} -5 ${26 * d} 0q${9 * d} 3 ${8 * d} -5q${-2 * d} -6 ${-8 * d} -2`, '#fff3d6', 2.6); if (i % 2) J(X + 20 * d, Y + 12, t * 4 + i, () => S(C.nar, 'M-6 0Q0 -6 6 0Q0 5 -6 0Z', { w: 1.3 })); } c.globalAlpha = 1; };
  W.duck = (d, t) => J(d.x, d.y, 0, () => { S(C.safran, 'M-12 -8Q-10 0 0 0Q12 0 10 -7Q8 -10 4 -9Q8 -20 -1 -20Q-8 -19 -5 -10Q-8 -8 -12 -8Z', { g: [0, -9, 13], w: 1.7 }); S(C.nar, 'M-7 -15l-6 2 6 2Z', { w: 1.3 }); dot(-2, -15, 1.4, A.INK); }, 1 + d.sq * 0.25, 1 - d.sq * 0.35);

  // Ruyalar: -40..40 x -26..26 icinde minik sahneler
  const dr = {
    koyun: (t) => { limb(-6, 16, -6, 2, C.kahve, 2); limb(8, 16, 8, 2, C.kahve, 2); seg(-12, 6, 14, 6, C.kahve, 3); for (const i of [0, 1]) { const u = (t * 0.32 + i * 0.5) % 1; J(-46 + u * 92, 9 - Math.sin(Math.PI * clamp((u - 0.25) * 2, 0, 1)) * 24, (u - 0.5) * 0.5, () => { seg(-5, 4, -5, 9, A.INK, 2); seg(5, 4, 5, 9, A.INK, 2); A.scallop(C.beyaz, 0, 0, 9, 8, 1.6, { w: 1.5 }); E(C.koyu, 9, -3, 4.5, 4, { w: 1 }); }); } },
    balik: (t) => { const u = sin(t * 0.9); S('#4fa7b8', 'M-44 10Q-30 6 -16 10T12 10T44 10V30H-44Z', { w: 1.4 }); S(C.kahve, 'M-36 6H-10L-15 13H-31Z', { w: 1.4 }); J(-23, 0, 0, () => G.D.head(0, { open: 0.7 }), 0.24); L(`M-16 2L6 -16V${u * 5 - 2}`, A.INK, 1.2); J(16, 6 + u * 4, -0.3, () => { S(C.turkuaz, 'M-20 0Q-4 -15 16 -2L26 -10V10L16 2Q-4 14 -20 0Z', { w: 1.6, g: [0, 0, 24] }); A.eye(-10, -2, 3, 1); dots(-2, 0, 12, 0, 4, 1.2); }); },
    corba: (t) => { E(C.krem, 0, 14, 30, 6); S(C.turkuaz, 'M-26 0H26Q22 18 0 18Q-22 18 -26 0Z', { w: 1.6, g: [0, 6, 28] }); E(C.nar, 0, 0, 26, 6, { w: 1.6 }); dots(-18, 9, 18, 9, 7, 1.4); J(6 + sin(t * 2) * 8, -4 - Math.abs(cos(t * 2)) * 8, 0.6, () => { seg(0, 0, 0, -20, A.INK, 4); seg(0, 0, 0, -20, C.gri, 2); E(C.gri, 0, 2, 5, 4, { w: 1.4 }); }); },
    tren: (t) => { seg(-44, 17, 44, 17, A.INK, 3); J(sin(t) * 3, sin(t * 16) * 0.7, 0, () => { R(C.koyu, -30, -14, 18, 24, 2); R(C.krem, -26, -10, 10, 9, 1, { w: 1 }); R(C.kirmizi, -12, -6, 32, 16, 5); R(C.koyu, 8, -18, 7, 13, 1); for (const x of [-22, -4, 12]) { E(C.safran, x, 11, 6, 6, { w: 1.6 }); J(x, 11, t * 7, () => seg(-5, 0, 5, 0, A.INK, 1.2)); } }); for (let i = 0; i < 3; i++) { const u = (t * 0.7 + i / 3) % 1; dot(12 - u * 34, -20 - u * 10, 3 + u * 5, A.rgba('#fff3d6', 1 - u)); } },
    hali: (t) => { J(0, sin(t * 1.6) * 5, sin(t * 1.1) * 0.08, () => { const w = (x) => sin(t * 5 + x) * 2.5; S(C.kirmizi, `M-32 ${(8 + w(0)).toFixed(1)}Q0 ${(2 + w(2)).toFixed(1)} 32 ${(8 + w(4)).toFixed(1)}L26 ${(16 + w(4)).toFixed(1)}Q0 ${(10 + w(2)).toFixed(1)} -26 ${(16 + w(0)).toFixed(1)}Z`, { w: 1.6 }); S(C.yesil, 'M-9 6Q-9 -8 0 -8Q9 -8 9 6Z', { w: 1.4 }); J(0, -14, 0, () => G.D.head(0, { open: 0 }), 0.36); }); for (const i of [0, 1]) { const x = 44 - ((t * 16 + i * 46) % 92); dot(x, -14 + i * 30, 4, '#fff3d6'); dot(x + 6, -14 + i * 30, 5, '#fff3d6'); } },
    mac: (t) => { const u = (t * 0.55) % 1; R(null, 8, -18, 32, 30, 1, { w: 2.4 }); for (let i = 1; i < 5; i++) { seg(8 + i * 6.4, -18, 8 + i * 6.4, 12, A.rgba('#1b0c10', 0.5), 0.8); seg(8, -18 + i * 6, 40, -18 + i * 6, A.rgba('#1b0c10', 0.5), 0.8); } J(-26 + clamp(u * 2, 0, 1) * 50, 10 - Math.sin(clamp(u * 2, 0, 1) * 2.2) * 20, u * 12, () => { E(C.beyaz, 0, 0, 7, 7); A.star(A.INK, 0, 0, 3.6, { w: 0 }); }); J(-32, 12, u < 0.15 ? -0.9 : 0.1, () => { limb(0, -16, 0, 0, C.krem, 5); S(C.mor, 'M-4 -2h11q3 6 -2 6h-9Z', { w: 1.4 }); }); if (u > 0.55) A.text('GOL!', -17, -8, 13, C.kirmizi, { k: C.krem }); },
    gemi: (t) => { J(0, sin(t * 1.5) * 3, sin(t * 1.2) * 0.1, () => { S(C.kahve, 'M-28 4H28Q22 18 14 18H-14Q-24 16 -28 4Z', { w: 1.6 }); seg(0, 4, 0, -24, A.INK, 2.4); S(C.krem, 'M3 -22Q24 -12 22 0H3Z', { w: 1.5 }); S(C.kirmizi, 'M-3 -18Q-18 -10 -18 0H-3Z', { w: 1.5 }); dots(-18, 10, 18, 10, 6, 1.3); }); S('#4fa7b8', `M-46 14Q-34 ${9 + sin(t * 2) * 3} -22 14T2 14T26 14T50 14V30H-46Z`, { w: 1.4 }); },
    dugun: (t) => { for (let i = 0; i < 4; i++) { const h = Math.abs(sin(t * 5 + i * 0.4)) * 6; J(-28 + i * 18, 12 - h, 0, () => { limb(-2, 0, -4, 6, C.koyu, 2.4); limb(2, 0, 5, 5, C.koyu, 2.4); S([C.kirmizi, C.yesil, C.civit, C.mor][i], 'M-6 2Q-6 -12 0 -12Q6 -12 6 2Z', { w: 1.4 }); E(C.deri, 0, -17, 4.6, 4.6, { w: 1.4 }); limb(6, -8, 12, -9 + sin(t * 5 + i) * 2, C.krem, 2); }); } J(34, -8, sin(t * 9) * 0.6, () => S(C.nar, 'M0 0L9 -8L10 3Z', { w: 1.2 })); },
    saat: (t) => { for (const [x, y, s] of [[-20, 0, 0], [16, -6, 2]]) { const m = 6 + sin(t * 1.4 + s) * 4; S(C.safran, `M${x - 14} ${y}Q${x - 14} ${y - 14} ${x} ${y - 14}Q${x + 14} ${y - 14} ${x + 14} ${y}Q${x + 15} ${(y + 12 + m).toFixed(1)} ${x + 7} ${(y + 12 + m).toFixed(1)}Q${x + 4} ${y + 8} ${x - 2} ${(y + 10).toFixed(1)}Q${x - 14} ${y + 10} ${x - 14} ${y}Z`, { w: 1.6, g: [x, y, 20] }); ring(x, y - 2, 8, 8, 0.9, 0, TAU, A.INK); J(x, y - 2, t * (s ? -1.5 : 1), () => seg(0, 0, 0, -6, A.INK, 1.6)); } },
    ay: (t) => { E('#f7e6b0', 0, 34, 44, 24, { w: 1.6 }); dot(-18, 18, 3, '#d8bd76'); dot(14, 22, 4, '#d8bd76'); J(-6, 4 - Math.abs(sin(t * 1.2)) * 7, 0, () => { S(C.beyaz, 'M-8 10Q-9 -4 0 -4Q9 -4 8 10Z', { w: 1.4 }); J(0, -9, 0, () => { G.D.head(0, { open: 0.5 }); }, 0.3); E('rgba(200,235,240,.35)', 0, -9, 12, 12, { w: 1.6, g: 0 }); }); J(22, -8 + sin(t * 1.3) * 4, 0.3, () => A.item('cay', t), 0.6); for (let i = 0; i < 6; i++) dot(-38 + i * 15, -20 + (i * 7) % 12, 1 + (sin(t * 3 + i) > 0.5 ? 0.6 : 0)); },
    kervan: (t) => { S(C.safran, 'M-46 16Q-20 4 6 14T46 12V30H-46Z', { w: 1.4 }); for (let i = 0; i < 3; i++) J(-28 + i * 26, 6 + sin(t * 4 + i) * 1.2, 0, () => A.item('deve', t, { tilt: 0, mood: 0, walk: t * 4 + i, amp: 0.8, roll: 0, noise: 0 }), 0.3); },
    fil: (t) => { J(0, 8 + Math.abs(sin(t * 3)) * -4, sin(t * 3) * 0.08, () => A.item('fil', t, { tilt: 0, mood: 0.4 + 0.4 * sin(t), walk: t * 6, amp: 1, roll: 0, noise: 0 }), 0.46); },
  };
  W.dream = (id, t) => dr[id](t);
  // Ruya baloncugu: alfa ile belirir, kipirdaninca patlar.
  W.bubble = (id, x, y, s, t, tail = true) => J(x, y, 0, () => {
    const c = A.c, col = '#fff1cf'; if (tail) { E(col, -34, 38, 4, 4, { w: 1.8, g: 0 }); E(col, -28, 29, 6.5, 6.5, { w: 1.8, g: 0 }); }
    c.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, q = 1 + Math.abs(sin(a * 4.5 + 0.4)) * 0.13; c[i ? 'lineTo' : 'moveTo'](cos(a) * 48 * q, sin(a) * 30 * q); } c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = 2.4; c.strokeStyle = A.INK; c.lineJoin = 'round'; c.stroke();
    c.save(); c.beginPath(); c.ellipse(0, 0, 47, 29, 0, 0, TAU); c.clip(); const g = A.glow; A.glow = '#ffe7a8'; dr[id](t); A.glow = g; c.restore();
  }, s);

  // Nazar boncugu
  W.bead = (r = 11) => { L(`M0 ${-r}v-${(r * 0.55).toFixed(1)}`, A.INK, r * 0.34); E(C.safran, 0, -r * 1.35, r * 0.26, r * 0.26, { w: r * 0.13, g: 0 }); E('#1f55b5', 0, 0, r, r, { w: r * 0.19 }); E('#fff8e6', 0, 0, r * 0.62, r * 0.62, { w: 0, g: 0 }); E('#6fc3ec', 0, 0, r * 0.43, r * 0.43, { w: 0, g: 0 }); dot(0, 0, r * 0.22, A.INK); L(`M${-r * 0.62} ${-r * 0.42}Q${-r * 0.42} ${-r * 0.74} ${-r * 0.05} ${-r * 0.78}`, 'rgba(255,255,255,.8)', r * 0.15); };
  // Havada suzulen toz: isigi canli tutar
  W.motes = (t, act, v) => { const c = A.c; c.save(); c.globalCompositeOperation = 'screen'; for (let i = 0; i < 16; i++) { const x = ((i * 97 + t * (4 + i % 4) + sin(t * 0.5 + i) * 14) % 420) - 10, y = 640 - ((i * 143 + t * (6 + i % 5)) % (560 + Math.min(80, v.top))), a = 0.5 + 0.5 * sin(t * 0.9 + i * 1.7); dot(x, y, 1.1 + (i % 3) * 0.6, A.rgba(act === 3 ? '#a9bdf5' : '#ffefb8', (0.12 + 0.4 * a).toFixed(2))); } c.restore(); };
  // Sacak: sahnenin ustunden sarkan kivrimli kumas. b: alt kenar
  W.pelmet = (v, b, t, act) => {
    const c = A.c, T = W.THEME[act], x0 = -v.side - 16, w = 432 + v.side * 2, y0 = -v.top - 16, n = Math.max(5, Math.round(w / 84)), q = w / n, drop = Math.min(30, (b - y0) * 0.32), y = b - drop;
    c.fillStyle = 'rgba(27,12,16,.28)'; for (let i = 0; i < n; i++) { c.beginPath(); c.ellipse(x0 + q * (i + 0.5), y + 5, q / 2, drop, 0, 0, Math.PI); c.fill(); }
    const g = grad(y0, b, [[0, A.mix('#4a0d18', T.deep, 0.35)], [0.7, A.mix('#8f1f22', T.deep, 0.12)], [1, '#b52a20']]);
    c.fillStyle = g; c.fillRect(x0, y0, w, y - y0 + 1);
    for (let i = 0; i < n; i++) {
      const x = x0 + q * (i + 0.5), d = drop + sin(t * 0.9 + i * 1.3) * 0.8; c.beginPath(); c.ellipse(x, y, q / 2, d, 0, 0, Math.PI); c.fillStyle = g; c.fill();
      for (const k of [-0.28, 0, 0.28]) { c.beginPath(); c.moveTo(x + k * q * 1.4, y0); c.quadraticCurveTo(x + k * q * 1.3, y - 10, x + k * q * 0.9, y + d * 0.8); c.lineWidth = 5; c.strokeStyle = 'rgba(27,8,14,.2)'; c.stroke(); }
      c.beginPath(); c.ellipse(x, y, q / 2, d, 0, 0, Math.PI); c.lineWidth = 7; c.strokeStyle = A.INK; c.stroke(); c.lineWidth = 3.6; c.strokeStyle = C.safran; c.stroke();
      c.beginPath(); for (let j = 1; j < 12; j++) { const a = j / 12 * Math.PI; c.moveTo(x + cos(a) * q / 2, y + sin(a) * d + 3); c.lineTo(x + cos(a) * q / 2, y + sin(a) * d + 8); } c.lineWidth = 1.8; c.strokeStyle = C.safran; c.stroke();
    }
    for (let i = 1; i < n; i++) J(x0 + q * i, y, sin(t * 1.1 + i) * 0.05, () => { E(C.safran, 0, 1, 4.6, 4.6, { w: 1.7 }); S(C.safran, 'M-3 5L-5.5 19Q0 22 5.5 19L3 5Z', { w: 1.6 }); L('M-1.6 10V18M1.8 10V18', A.INK, 0.9); });
  };

  // Perde: sahnenin iki yanindaki ve ustundeki kumas. k: 0 acik, 1 kapali
  W.curtain = (v, k, t, act) => {
    const c = A.c, T = W.THEME[act], x0 = -v.side, x1 = 400 + v.side, y0 = -v.top, y1 = 700 + v.bot, w = x1 - x0;
    const side = (s) => { const open = 9 + v.side * 0.92, W_ = lerp(open, w / 2 + 6, k), n = 7, X = s > 0 ? x0 : x1; for (let i = n - 1; i >= 0; i--) { const b = X + s * W_ * (i + 1) / n, z = sin(t * 0.8 + i) * 2 * (1 - k) ; c.beginPath(); c.moveTo(X - s * 3, y0); c.lineTo(b, y0); c.quadraticCurveTo(b + z, (y0 + y1) / 2, b, y1); c.lineTo(X - s * 3, y1); c.closePath(); c.fillStyle = i % 2 ? A.mix('#8f1f22', T.deep, 0.15) : A.mix('#6a1420', T.deep, 0.25); c.fill(); } seg(X + s * W_, y0, X + s * W_, y1, A.INK, 3); if (k > 0.02 || v.side > 20) dots(X + s * (W_ - 7), y0 + 10, X + s * (W_ - 7), y1 - 10, Math.round((y1 - y0) / 13), 2, C.safran); };
    side(1); side(-1);
  };
  // Duvar saati gercek saati gosterir
  W.hands = (act, t, v) => { const wk = W.wallK(v); if ((act !== 0 && act !== 3) || !wk) return; const d = new Date(), cy = act ? 50 : 52, m = d.getMinutes(); J(338, 116, 0, () => { A.c.translate(-338, -116); J(338, cy, (d.getHours() + m / 60) * TAU / 12, () => seg(0, 0, 0, -8, A.INK, 2.6)); J(338, cy, m * TAU / 60, () => seg(0, 0, 0, -13, A.INK, 1.8)); J(338, cy, d.getSeconds() * TAU / 60, () => seg(0, 3, 0, -14, C.kirmizi, 1)); }, wk); };
  // Isik: perdeye vuran lamba. Tum figurlerin uzerine carpim olarak biner.
  W.light = (v, act, o) => {
    const c = A.c, T = W.THEME[act], x0 = -v.side - 14, y0 = -v.top - 14, w = 428 + 2 * v.side, h = 728 + v.top + v.bot, fl = 1 + sin(o.t * 11) * 0.012 + sin(o.t * 5.3) * 0.015;
    c.save(); c.globalCompositeOperation = 'multiply'; let g = c.createRadialGradient(o.x, o.y, 40, o.x, o.y, lerp(610, 265, o.dark || 0) * fl * (1 - o.dim * (o.dark ? 0.1 : 0.36))); g.addColorStop(0, '#ffffff'); g.addColorStop(0.42, A.mix('#fff3dd', T.edge, 0.12 + o.dim * 0.25)); g.addColorStop(0.8, A.mix(T.edge, '#ffffff', 0.22 - o.dim * 0.1)); g.addColorStop(1, o.dark ? A.mix(T.edge, '#17152f', Math.round(o.dark * 20) / 20) : T.edge); c.fillStyle = g; c.fillRect(x0, y0, w, h);
    c.globalCompositeOperation = 'screen'; g = c.createRadialGradient(o.x, o.y, 0, o.x, o.y, 260 * fl); g.addColorStop(0, A.rgba(act === 3 ? '#ffb347' : T.hi, 0.28 * (1 - o.dim))); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x0, y0, w, h);
    if (o.red > 0.01) { g = c.createRadialGradient(200, 300, 160, 200, 300, 520); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(226,40,20,${0.55 * o.red})`); c.fillStyle = g; c.fillRect(x0, y0, w, h); }
    if (o.flash > 0) { c.fillStyle = `rgba(200,215,255,${o.flash * 0.6})`; c.fillRect(x0, y0, w, h); }
    c.restore();
  };
})();
