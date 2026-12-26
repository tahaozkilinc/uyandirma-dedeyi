// Ses: tamami calisma aninda sentezlenir. Horlama, gicirti, tekir miyavi, hicaz ninni...
(() => {
  const G = globalThis.G, { clamp, lerp } = G;
  const U = (G.au = { on: false });
  let x, master, sfx, mus, amb, verb, noiseBuf, brownBuf, pluckCache = new Map(), last = {};
  const now = () => x.currentTime;
  U.init = (ctx) => {
    if (x && !ctx) { if (x.state !== 'running') x.resume().catch(() => {}); return; }
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext; if (!ctx && !AC) return;
    x = U.x = ctx || new AC({ latencyHint: 'interactive' });
    const comp = x.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.18;
    master = x.createGain(); master.gain.value = G.save.sound ? 0.9 : 0; master.connect(comp); comp.connect(x.destination);
    noiseBuf = mkNoise(2, false); brownBuf = mkNoise(3, true);
    // Kucuk bir salonun yankisi
    verb = x.createConvolver(); const ir = x.createBuffer(2, x.sampleRate * 0.9, x.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3.4) * (i < 400 ? i / 400 : 1); } verb.buffer = ir;
    const vg = gain(0.32); verb.connect(vg); vg.connect(master);
    sfx = gain(1.5); sfx.connect(master); sfx.connect(verb); mus = gain(0.5); mus.connect(master); mus.connect(verb); amb = gain(1); amb.connect(master);
    loops(); U.on = true; if (!ctx) x.resume().catch(() => {});
  };
  const gain = (v) => { const g = x.createGain(); g.gain.value = v; return g; };
  const mkNoise = (s, brown) => { const b = x.createBuffer(1, x.sampleRate * s, x.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (brown) { l = (l + 0.02 * w) / 1.02; d[i] = l * 3.5; } else d[i] = w; } if (brown) for (let i = 0; i < 2000; i++) d[i] = lerp(d[d.length - 2000 + i], d[i], i / 2000); return b; };
  const filt = (type, f, q = 1) => { const n = x.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; };
  const chain = (...n) => { for (let i = 0; i < n.length - 1; i++) n[i].connect(n[i + 1]); return n[0]; };
  const env = (g, t, a, peak, d) => { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
  const nz = (t, dur, f, q, peak, a = 0.003, type = 'bandpass', out = sfx) => { const s = x.createBufferSource(); s.buffer = noiseBuf; const g = gain(0), b = filt(type, f, q); chain(s, b, g, out); env(g, t, a, peak, dur); s.start(t, Math.random() * 1.2); s.stop(t + a + dur + 0.05); return b; };
  const tone = (t, f, dur, peak, type = 'sine', f2, a = 0.003, out = sfx) => { const o = x.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + a + dur); const g = gain(0); chain(o, g, out); env(g, t, a, peak, dur); o.start(t); o.stop(t + a + dur + 0.05); return o; };

  // Telli calgi (Karplus-Strong) - kanun/ud arasi
  const pluck = (f, t, v = 0.5, out = mus, damp = 0.996) => {
    const k = f.toFixed(1) + damp; let b = pluckCache.get(k);
    if (!b) { const sr = x.sampleRate, n = Math.round(sr / f), len = Math.floor(sr * 1.9); b = x.createBuffer(1, len, sr); const d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (0.5 + 0.5 * Math.sin(Math.PI * i / n)); for (let i = n; i < len; i++) d[i] = damp * 0.5 * (d[i - n] + d[i - n + 1 > 0 ? i - n + 1 : 0]); for (let i = 0; i < 3000; i++) d[len - 1 - i] *= i / 3000; pluckCache.set(k, b); }
    const s = x.createBufferSource(); s.buffer = b; const g = gain(v); chain(s, filt('lowpass', 2600, 0.4), g, out); s.start(t);
  };
  // Hicaz: 1 b2 3 4 5 b6 b7
  const HZ = [0, 1, 4, 5, 7, 8, 10], note = (i, root = 146.83) => { const o = Math.floor(i / 7), k = ((i % 7) + 7) % 7; return root * Math.pow(2, o + HZ[k] / 12); };

  // --- Surekli donguler ---
  let dragG, dragF, drag2G, creakG, creakO, creakF, tensG, heartT = 0, roomG, windG, rainG;
  const loops = () => {
    const nl = (buf) => { const s = x.createBufferSource(); s.buffer = buf; s.loop = true; s.start(); return s; };
    dragG = gain(0); dragF = filt('bandpass', 500, 0.8); chain(nl(noiseBuf), dragF, dragG, sfx);
    drag2G = gain(0); chain(nl(brownBuf), filt('lowpass', 220, 0.7), drag2G, sfx);
    creakO = x.createOscillator(); creakO.type = 'sawtooth'; creakO.frequency.value = 30; creakF = filt('bandpass', 700, 9); creakG = gain(0); chain(creakO, creakF, creakG, sfx); creakO.start();
    // Gerilim: yakin aralikli iki alcak ses + dalgalanma
    tensG = gain(0); const tf = filt('lowpass', 420, 2); tf.connect(tensG); tensG.connect(master); for (const f of [73.4, 77.8, 110.2]) { const o = x.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; const g = gain(0.33); chain(o, g, tf); o.start(); }
    roomG = gain(0); chain(nl(brownBuf), filt('lowpass', 300, 0.3), roomG, amb);
    windG = gain(0); chain(nl(noiseBuf), filt('bandpass', 520, 1.6), windG, sfx);
    rainG = gain(0); chain(nl(noiseBuf), filt('highpass', 2400, 0.3), filt('lowpass', 7000, 0.3), rainG, amb);
  };
  const to = (p, v, k = 0.05) => p.setTargetAtTime(v, now(), k);

  U.setOn = (v) => { if (x) to(master.gain, v ? 0.9 : 0, 0.03); };
  U.suspend = () => { if (x && x.state === 'running') x.suspend(); };
  U.resume = () => { if (x) x.resume().catch(() => {}); };

  const MAT = { paper: [2600, 0.5, 0.2], wood: [420, 1.1, 0.9], glass: [1700, 1.4, 0.35], metal: [1100, 1.8, 0.5], clay: [620, 0.9, 0.8], rubber: [900, 2.4, 0.3], hoof: [300, 1, 0.9] };
  let stepAcc = 0;
  // Her kare: hizdan surtunme sesi
  U.drag = (sim, dt) => {
    if (!U.on) return; const it = sim.it, sp = sim.speed, k = clamp(sp / 170, 0, 1.4), m = MAT[it.mat], soft = sim.surf === 'hali' ? 0.4 : 1;
    const live = sim.done ? 0 : 1;
    to(dragG.gain, live * clamp((sp - 12) / 260, 0, 1) * 0.16 * soft * (0.5 + it.loud * 0.5)); to(dragF.frequency, m[0] * (0.6 + k * 0.7)); dragF.Q.value = m[1];
    to(drag2G.gain, live * k * m[2] * 0.45 * Math.min(1.4, it.mass * 0.4) * soft);
    const cr = sim.surf === 'gicir' && sp > 6 && live; to(creakG.gain, cr ? clamp(0.05 + sp / 500, 0, 0.42) : 0, 0.02); to(creakO.frequency, 16 + sp * 0.5 + Math.sin(sim.t * 7) * 7, 0.05); to(creakF.frequency, 520 + sp * 4 + Math.sin(sim.t * 3) * 180, 0.08);
    stepAcc += sp * dt; const stride = it.walk ? 30 : it.wobble ? 26 : 1e9;
    if (stepAcc > stride && live) { stepAcc = 0; const v = clamp(sp / 220, 0.03, 0.6); it.walk ? (tone(now(), it.mass > 3 ? 70 : 190, 0.09, v * 0.7, 'sine', it.mass > 3 ? 42 : 90), nz(now(), 0.03, 1400, 1, v * 0.18)) : tone(now(), it.id === 'cay' ? 3100 + Math.random() * 500 : it.id === 'boysaati' ? 700 : 2100 + Math.random() * 400, 0.1, v * 0.13); }
  };
  U.quiet = () => { if (!U.on) return; for (const g of [dragG, drag2G, creakG, tensG, windG]) to(g.gain, 0, 0.03); };
  U.wind = (v) => { if (U.on) to(windG.gain, v * 0.16, 0.15); };
  U.tension = (wake, state) => { if (!U.on) return; to(tensG.gain, state === 'sleep' ? Math.max(0, wake - 0.35) * 0.16 : 0.085 + wake * 0.09, state === 'sleep' ? 0.4 : 0.12); };
  U.heart = (dt, rate, v) => { if (!U.on || v < 0.02) return false; heartT -= dt; if (heartT <= 0) { heartT = 60 / rate; const t = now(); tone(t, 98, 0.13, v * 0.6, 'triangle', 48); tone(t + 0.16, 84, 0.15, v * 0.42, 'triangle', 42); return true; } return false; };

  // --- Dede ---
  // Horultu: kucuk dil titresimi (genlik modulasyonlu testere) + genizden hava
  U.snore = (dur, beat = 1, amp = 1, v = 1) => {
    if (!U.on) return; const t = now(), out = gain(1.0 * v * amp); out.connect(sfx);
    const o = x.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(58, t); o.frequency.linearRampToValueAtTime(84 * amp, t + dur * 0.6); o.frequency.linearRampToValueAtTime(66, t + dur);
    const n = x.createBufferSource(); n.buffer = noiseBuf; n.loop = true; const am = gain(0.5), lfo = x.createOscillator(), lg = gain(0.5); lfo.type = 'triangle'; lfo.frequency.setValueAtTime(21, t); lfo.frequency.linearRampToValueAtTime(31, t + dur); lfo.connect(lg); lg.connect(am.gain);
    const g = gain(0), f1 = filt('bandpass', 320, 2.2), f2 = filt('bandpass', 950, 3), ng = gain(0.75), og = gain(0.9), g2 = gain(1.0);
    f1.frequency.setValueAtTime(260, t); f1.frequency.linearRampToValueAtTime(480, t + dur * 0.8);
    o.connect(og); og.connect(am); n.connect(ng); ng.connect(am); am.connect(f1); am.connect(f2); f1.connect(g); f2.connect(g2); g2.connect(g); g.connect(out);
    g.gain.setValueAtTime(0, t); for (let b = 0; b < beat; b++) { const a = t + dur * b / beat, d = dur / beat; g.gain.linearRampToValueAtTime(beat > 1 && b % 2 ? 0.6 : 0.95, a + d * 0.42); g.gain.linearRampToValueAtTime(b < beat - 1 ? 0.18 : 0, a + d * 0.99); }
    for (const s of [o, n, lfo]) { s.start(t); s.stop(t + dur + 0.05); }
  };
  U.exhale = (dur, v = 1) => { if (!U.on) return; const t = now(), b = nz(t, dur * 0.7, 1500, 5, 0.085 * v, dur * 0.25); b.frequency.setValueAtTime(1900, t); b.frequency.exponentialRampToValueAtTime(900, t + dur); if (Math.random() < 0.55) tone(t + dur * 0.12, 1250 + Math.random() * 250, dur * 0.4, 0.018 * v, 'sine', 760, 0.12); };
  // Ses yolu: testere + iki formant. Dedenin anlasilmaz ama tavri belli konusmasi.
  const FM = { a: [760, 1250], e: [520, 1800], i: [320, 2250], o: [500, 880], u: [340, 760] };
  FM['ı'] = [400, 1300]; FM['ö'] = [430, 1500]; FM['ü'] = [310, 1700];
  const vow = (t, dur, ch, f, v, out = sfx) => { const F = FM[ch] || FM.a, o = x.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 1.06, t); o.frequency.linearRampToValueAtTime(f * 0.9, t + dur); const g = gain(0); for (const [i, q] of [[0, 1], [1, 0.45]]) { const b = filt('bandpass', F[i], 6), gg = gain(q); chain(o, b, gg, g); } g.connect(out); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.02); g.gain.setValueAtTime(v, t + dur * 0.6); g.gain.linearRampToValueAtTime(0, t + dur); o.start(t); o.stop(t + dur + 0.02); };
  U.speak = (text, mood = 1) => {
    if (!U.on) return; let t = now() + 0.05; const s = text.toLocaleLowerCase('tr'); let i = 0;
    for (const ch of s) { if (FM[ch]) { const f = (112 + 34 * mood * Math.sin(i * 1.7) + (s.includes('!') ? 22 : 0)) * (0.95 + Math.random() * 0.1), d = 0.085 + Math.random() * 0.03; vow(t, d, ch, f, 0.95); t += d; i++; } else if ('.,?!:'.includes(ch)) t += 0.13; else if (ch === ' ') t += 0.035; else { if ('sşzcçf'.includes(ch)) nz(t, 0.045, ch === 'ş' || ch === 'ç' ? 2700 : 4800, 1.4, 0.07); else if ('tkpdbg'.includes(ch)) nz(t, 0.02, 1500, 1, 0.09); t += 0.028; } if (t > now() + 4.4) break; }
  };
  U.grunt = () => { if (!U.on) return; const t = now(); vow(t, 0.2, 'ı', 96, 0.9); vow(t + 0.24, 0.34, 'u', 128, 0.8); nz(t, 0.12, 700, 1, 0.18); };
  U.huh = () => { if (!U.on) return; const t = now(); vow(t, 0.16, 'ı', 150, 0.7); vow(t + 0.15, 0.22, 'ı', 205, 0.7); };
  U.smack = () => { if (!U.on) return; const t = now(); for (const d of [0, 0.17, 0.36]) { nz(t + d, 0.04, 1100, 2, 0.4); tone(t + d, 420, 0.05, 0.07, 'sine', 240); } };

  // --- Carpma ve surprizler ---
  const HIT = {
    wood: (t, v) => { tone(t, 190, 0.13, v * 0.9, 'sine', 95); tone(t, 415, 0.06, v * 0.35, 'triangle'); nz(t, 0.05, 1100, 0.8, v * 0.5); },
    soft: (t, v) => { tone(t, 95, 0.13, v * 0.7, 'sine', 55); nz(t, 0.09, 350, 0.7, v * 0.5, 0.004, 'lowpass'); },
    glass: (t, v) => { for (const [f, a] of [[1870, 0.4], [2960, 0.3], [4410, 0.2], [6130, 0.1]]) tone(t, f * (0.98 + Math.random() * 0.04), 0.5, v * a * 0.6); nz(t, 0.03, 5200, 1, v * 0.4); },
    metal: (t, v) => { for (const [f, a] of [[410, 0.4], [873, 0.35], [1391, 0.3], [2220, 0.2], [3510, 0.12]]) tone(t, f, 0.85, v * a * 0.6, 'triangle'); nz(t, 0.04, 3000, 0.8, v * 0.5); },
    clay: (t, v) => { tone(t, 300, 0.09, v * 0.7, 'triangle', 180); nz(t, 0.16, 2600, 0.6, v * 0.25); },
    chime: (t, v) => { [1175, 1397, 1760, 2093, 2349].forEach((f, i) => tone(t + i * 0.06 + Math.random() * 0.03, f, 1.2, v * 0.2)); },
    duck: (t, v) => { const o = tone(t, 620, 0.16, v * 0.35, 'square', 1050, 0.02); tone(t + 0.17, 980, 0.14, v * 0.26, 'square', 560, 0.02); },
    kedi: (t, v) => { const o = x.createOscillator(), g = gain(0), f = filt('bandpass', 900, 2.6); o.type = 'sawtooth'; o.frequency.setValueAtTime(480, t); o.frequency.linearRampToValueAtTime(820, t + 0.13); o.frequency.exponentialRampToValueAtTime(400, t + 0.55); f.frequency.setValueAtTime(800, t); f.frequency.linearRampToValueAtTime(1900, t + 0.16); f.frequency.linearRampToValueAtTime(700, t + 0.55); chain(o, f, g, sfx); env(g, t, 0.05, v * 0.9, 0.55); o.start(t); o.stop(t + 0.7); },
    robot: (t, v) => { tone(t, 880, 0.1, v * 0.3, 'square', 660); tone(t + 0.13, 520, 0.18, v * 0.3, 'square', 330); HIT.wood(t, v * 0.5); },
    tavuk: (t, v) => { for (let i = 0; i < 5; i++) { const q = t + i * 0.095 + (i > 3 ? 0.05 : 0); vow(q, i > 3 ? 0.26 : 0.055, i > 3 ? 'a' : 'o', i > 3 ? 620 : 430 + i * 25, v * 0.9); } },
    kaplumbaga: (t, v) => { HIT.clay(t, v * 0.7); tone(t + 0.05, 240, 0.2, v * 0.2, 'triangle', 170); },
    papagan: (t, v) => { for (const [d, f] of [[0, 1500], [0.16, 1850], [0.34, 1300]]) { const o = tone(t + d, f, 0.13, v * 0.25, 'sawtooth', f * 0.7, 0.015); } nz(t, 0.4, 2600, 3, v * 0.3, 0.02); },
    dis: (t, v) => { for (let i = 0; i < 9; i++) { nz(t + i * 0.052, 0.018, 2600 + (i % 2) * 900, 5, v * 0.9); tone(t + i * 0.052, 1700, 0.02, v * 0.2); } },
    keci: (t, v) => { const o = x.createOscillator(), l = x.createOscillator(), lg = gain(46), g = gain(0), f = filt('bandpass', 1150, 2), a = gain(1); o.type = 'sawtooth'; o.frequency.value = 330; l.frequency.value = 11; l.connect(lg); lg.connect(o.frequency); chain(o, f, g, sfx); env(g, t, 0.04, v, 0.75); o.start(t); l.start(t); o.stop(t + 0.9); l.stop(t + 0.9); },
    deve: (t, v) => { const o = x.createOscillator(), l = x.createOscillator(), lg = gain(22), g = gain(0), f = filt('lowpass', 900, 4); o.type = 'sawtooth'; o.frequency.setValueAtTime(130, t); o.frequency.linearRampToValueAtTime(88, t + 0.9); l.frequency.value = 17; l.connect(lg); lg.connect(o.frequency); chain(o, f, g, sfx); env(g, t, 0.08, v * 0.8, 0.95); o.start(t); l.start(t); o.stop(t + 1.1); l.stop(t + 1.1); },
    fil: (t, v) => { const o = x.createOscillator(), o2 = x.createOscillator(), g = gain(0), f = filt('bandpass', 1100, 1.2); for (const [q, m] of [[o, 1], [o2, 1.503]]) { q.type = 'sawtooth'; q.frequency.setValueAtTime(260 * m, t); q.frequency.linearRampToValueAtTime(560 * m, t + 0.16); q.frequency.linearRampToValueAtTime(500 * m, t + 0.5); q.frequency.exponentialRampToValueAtTime(230 * m, t + 0.95); q.connect(f); q.start(t); q.stop(t + 1.1); } chain(f, g, sfx); env(g, t, 0.05, v * 0.7, 0.95); nz(t, 0.7, 2400, 0.8, v * 0.2, 0.05); },
  };
  U.hit = (kind, v) => { if (!U.on) return; const t = now(); if (last[kind] && t - last[kind] < 0.05) return; last[kind] = t; (HIT[kind] || HIT.wood)(t, clamp(v, 0.06, 1.1) * 0.8); };
  U.ring = (k, loud) => {
    if (!U.on) return; const t = now(), v = loud ? 0.32 : 0.07;
    if (!loud) { for (let i = 0; i < 3; i++) for (let j = 0; j < 6; j++) nz(t + i * 0.62 + j * 0.045, 0.025, 260, 1.4, 1.2); if (k === 'caydanlik') nz(t, 1.9, 3000, 2, 0.05, 1.2); return; }
    if (k === 'telefon') for (let i = 0; i < 16; i++) { tone(t + i * 0.045, i % 2 ? 1480 : 1760, 0.07, v * 0.55, 'triangle'); tone(t + i * 0.045, i % 2 ? 2960 : 3520, 0.05, v * 0.2); }
    else if (k === 'caydanlik') { const o = tone(t, 1700, 0.85, v * 0.45, 'sine', 2500, 0.15); tone(t, 1713, 0.85, v * 0.4, 'triangle', 2530, 0.15); nz(t, 0.9, 4200, 1.4, v * 0.35, 0.1); }
    else { nz(t, 0.5, 1800, 0.5, v * 0.5, 0.02); [4, 5, 4, 2, 1, 0].forEach((n, i) => tone(t + 0.1 + i * 0.11, note(n, 293), 0.13, v * 0.45, 'square')); }
  };
  U.thunder = () => { if (!U.on) return; const t = now(); for (const [d, f, v, l] of [[0, 900, 0.5, 0.25], [0.08, 260, 1, 1.2], [0.5, 120, 1.1, 2.0]]) { const s = x.createBufferSource(); s.buffer = brownBuf; const g = gain(0); chain(s, filt('lowpass', f, 0.6), g, sfx); env(g, t + d, 0.05, v, l); s.start(t + d, Math.random()); s.stop(t + d + l + 0.2); } };

  // --- Arayuz ve muzik ---
  U.tick = (n = 0) => { if (U.on) pluck(note(7 + n), now(), 0.5, sfx, 0.985); };
  U.star = (i) => { if (!U.on) return; const t = now(); [0, 2, 4].forEach((k, j) => pluck(note(7 + i * 2 + k), t + j * 0.05, 0.6, sfx)); tone(t, note(14 + i * 2), 0.7, 0.08); };
  U.win = () => { if (!U.on) return; const t = now(); [0, 2, 3, 4, 7, 9, 11].forEach((n, i) => pluck(note(n + 7), t + i * 0.09, 0.55, sfx)); };
  U.alarm = () => { if (!U.on) return; const t = now(); [0, 1, 6, 8].forEach((n) => { const o = tone(t, note(n, 98), 1.1, 0.16, 'sawtooth', null, 0.01); }); tone(t, 70, 0.7, 0.8, 'sine', 32); nz(t, 0.35, 900, 0.5, 0.4); };
  U.boing = () => { if (!U.on) return; const t = now(), o = tone(t, 160, 0.5, 0.3, 'triangle', 520, 0.01); };
  U.whoosh = () => { if (!U.on) return; const t = now(), b = nz(t, 0.3, 600, 1.2, 0.4, 0.1); b.frequency.linearRampToValueAtTime(2600, t + 0.3); };
  U.splat = () => { if (!U.on) return; const t = now(); tone(t, 130, 0.2, 0.9, 'sine', 50); nz(t, 0.12, 1700, 0.6, 0.8); };
  U.curtain = () => { if (!U.on) return; const b = nz(now(), 0.5, 700, 0.7, 0.14, 0.16); };

  // Ninni: menude tam, oyunda seyrek. Dede kipirdaninca susar: sessizlik gerilimdir.
  const TUNE = [[4, 2], [5, 1], [4, 1], [3, 2], [2, 2], [3, 1], [2, 1], [1, 2], [0, 4], [2, 2], [3, 1], [4, 1], [5, 2], [4, 2], [3, 1], [1, 1], [2, 2], [0, 4], [7, 2], [6, 1], [5, 1], [4, 3], [5, 1], [4, 1], [3, 1], [2, 1], [1, 1], [0, 4]];
  let mi = 0, mt = 0, mode = 'menu', tick = 0;
  U.mode = (m, act = 0) => { mode = m; if (!U.on) return; U.quiet(); to(mus.gain, m === 'menu' ? 0.55 : m === 'game' ? 0.26 : 0.0001, 0.3); to(roomG.gain, m === 'game' ? 0.05 : 0.02, 0.5); to(rainG.gain, m === 'game' && act === 3 ? 0.028 : 0, 0.8); U.act = act; };
  U.duck = (v) => { if (U.on && mode === 'game') to(mus.gain, v ? 0.0001 : 0.26, v ? 0.05 : 0.8); };
  U.update = () => {
    if (!U.on) return; const t = now(); if (mt < t - 1) mt = t + 0.1;
    while (mt < t + 0.25) { const [n, d] = TUNE[mi % TUNE.length], q = mode === 'menu' ? 0.36 : 0.52, s = mode === 'game' && mi % 3 === 1; if (!s) { pluck(note(n + 7), mt, 0.55); if (d > 1) { pluck(note(n + 5), mt + 0.02, 0.18); if (mode === 'menu') pluck(note((n % 2 ? 1 : 0) - 0, 73.4 * 1), mt, 0.5); } } mt += d * q; mi++; }
    if (mode === 'game') { tick -= 1 / 60; if (U.act === 0 || U.act === 3) { const s = Math.floor(t); if (s !== U._s) { U._s = s; nz(t, 0.012, s % 2 ? 2300 : 1800, 6, 0.09, 0.001, 'bandpass', amb); } } if (U.act === 3 && Math.random() < 0.01) { for (let i = 0; i < 3; i++) tone(t + i * 0.055, 4300, 0.03, 0.012, 'sine', null, 0.008, amb); } if (U.act === 2 && Math.random() < 0.006) { const f = 2300 + Math.random() * 900; for (let i = 0; i < 3; i++) tone(t + i * 0.1, f, 0.06, 0.018, 'sine', f * 1.25, 0.01, amb); } if (U.act === 1 && Math.random() < 0.004) tone(t, 1400, 0.05, 0.05, 'sine', 700, 0.003, amb); }
  };
})();
