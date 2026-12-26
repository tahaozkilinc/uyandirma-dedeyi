// Ortak yardimcilar. Tarayicida ve Node'da (testler) ayni dosya calisir.
(() => {
  const G = (globalThis.G = globalThis.G || {});
  G.TAU = Math.PI * 2;
  G.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  G.lerp = (a, b, t) => a + (b - a) * t;
  G.smooth = (a, b, v) => { const t = G.clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  G.damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  G.dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  G.easeOutBack = (t) => { const c = 1.9; t -= 1; return 1 + (c + 1) * t * t * t + c * t * t; };
  G.easeOut = (t) => 1 - Math.pow(1 - t, 3);
  // Tohumlu rastgelelik: bir bolum ayni tohumla hep ayni davranir (testler icin).
  G.rng = (seed) => {
    let s = seed >>> 0 || 1;
    return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  };

  // Kayit: iOS'ta kabuk UserDefaults'tan enjekte eder, webde localStorage kullanilir.
  const KEY = 'uyandirma-dedeyi-1';
  const fresh = () => ({ stars: {}, best: {}, seen: [], bag: [], sound: true, haptic: true, ended: false, fails: 0, duty: 0, beads: {}, hat: 'takke', newHat: false });
  G.save = fresh();
  G.loadSave = () => {
    let raw = null;
    try { raw = globalThis.__UD_SAVE__ || localStorage.getItem(KEY); } catch (e) { /* depolama kapali */ }
    try { if (raw) Object.assign(G.save, JSON.parse(raw)); } catch (e) { /* bozuk kayit: bastan basla */ }
  };
  G.store = () => {
    const s = JSON.stringify(G.save);
    G.native('save', { data: s });
    try { localStorage.setItem(KEY, s); } catch (e) { /* depolama kapali */ }
  };
  G.resetSave = () => { const { sound, haptic } = G.save; G.save = Object.assign(fresh(), { sound, haptic }); G.store(); };

  G.hasNative = () => !!(globalThis.webkit && webkit.messageHandlers && webkit.messageHandlers.dede);
  G.native = (type, data) => { if (G.hasNative()) webkit.messageHandlers.dede.postMessage(Object.assign({ type }, data)); };

  // Titresim. Yerelde Core Haptics, webde (destek varsa) navigator.vibrate.
  if (globalThis.addEventListener) addEventListener('error', (e) => G.native('error', { info: `${e.message} ${e.filename}:${e.lineno}` }));
  let lastCont = 0, lastContT = 0;
  G.haptic = {
    hit(i, sharp = 0.5) {
      if (!G.save.haptic) return;
      if (G.hasNative()) G.native('hit', { i: G.clamp(i, 0, 1), s: sharp });
      else if (navigator.vibrate) try { navigator.vibrate(Math.round(6 + i * 26)); } catch (e) { /* desteklenmiyor */ }
    },
    // Surekli surtunme hissi: parmak hizlandikca elde "tirtir" buyur.
    drag(i) {
      if (!G.hasNative()) return;
      if (!G.save.haptic) i = 0;
      const now = performance.now();
      if (i === lastCont || (now - lastContT < 45 && i !== 0)) return;
      if (Math.abs(i - lastCont) < 0.03 && i !== 0) return;
      lastCont = i; lastContT = now;
      G.native('drag', { i });
    },
  };
})();
