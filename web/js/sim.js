// Saf oyun simulasyonu: cizim ve ses bilmez, olaylari `ev` kuyruguna yazar.
(() => {
  const G = globalThis.G, { clamp, lerp, dist } = G;
  const FLOOR = { x0: 8, x1: 392, y0: 168, y1: 692 };
  const STILL = 14;           // dede bakarken izin verilen hiz
  // Agir esyada yildiz esikleri biraz genisler: atalet oyuncunun sucu degil.
  G.starLimits = (mass, two) => { const e = Math.max(0, mass - 1) * 0.055, k = two ? 1.6 : 1; return [(0.3 + e) * k, (0.8 + e * 1.4) * k]; };

  class Sim {
    constructor(idx, seed, level, wake) {
      const L = (this.L = level || G.LEVELS[idx]); this.part = 0; this.gust = 0; this.windy = L.p.some((p) => p[0] === 'ruzgar');
      this.idx = idx; this.rand = G.rng(seed || idx * 7919 + 17);
      this.it = Object.assign({ id: L.item }, G.ITEMS[L.item]);
      this.x = L.s[0]; this.y = L.s[1]; this.vx = this.vy = 0;
      this.tx = this.x; this.ty = this.y;
      this.held = false; this.t = 0; this.started = false;
      this.speed = 0; this.noise = 0; this.mask = 0; this.wake = wake || 0; this.total = 0;
      this.tilt = 0; this.tiltV = 0; this.mood = 0; this.moodCd = 0; this.surf = null;
      this.dream = G.DREAMS[L.dream];
      this.phase = 0.86; this.P = this.dream.P; this.amp = 1;
      this.state = 'sleep'; this.stT = 0; this.deep = 0;
      this.nextStir = L.stir ? (L.first || lerp(L.stir[0], L.stir[1], this.rand())) : 1e9;
      this.reacted = false;
      this.obs = L.o.map(([k, x, y, w]) => Object.assign({ k, x, y, hit: 0, dir: 1 }, G.PROPS[k], w ? { w } : {}));
      this.obs.push(Object.assign({ k: 'dede', x: L.d[0], y: L.d[1], hit: 0, dir: 1 }, G.PROPS.dede));
      this.toys = (L.t || []).map(([x, y]) => ({ x, y, on: false, sq: 0 }));
      this.mov = (L.m || []).map(([k, ax, ay, bx, by, v]) => ({ k, ax, ay, bx, by, v, x: ax, y: ay, d: 1, flee: 0, face: Math.sign(bx - ax) || 1, wait: 0, r: k === 'kedi' ? 17 : 16 }));
      this.rings = (L.ring || []).map(([k, x, y, t1, every]) => ({ k, x, y, next: t1, every, on: false, t: 0, n: 0, calm: 0 }));
      this.thunder = 0; this.flash = -1; this.nextStorm = L.storm ? 6 + this.rand() * 4 : 1e9;
      this.ev = []; this.done = null; this.bumpCd = 0; this.ease = 1;   // ease: pamuk destegi, dede daha az duyar
      this.bead = L.b ? { x: L.b[0], y: L.b[1], got: false } : null;
      // Kulak konumu: dede hep basi solda yatar.
      this.ear = { x: L.d[0] - 62, y: L.d[1] - 60 };
    }
    emit(type, d) { this.ev.push(Object.assign({ type }, d)); }

    // Dokunus goreli calisir: ekranin neresinden tutulursa tutulsun esya o kadar oynar.
    down(x, y) {
      for (const r of this.rings) if (r.on && dist(x, y, r.x, r.y - 12) < 48) {
        r.on = false; r.next = this.t + r.every; r.calm = 1; this.emit('hush', { k: r.k, x: r.x, y: r.y }); return 'ring';
      }
      this.held = true; this.tx = this.x; this.ty = this.y; this.started = true; return 'item';
    }
    move(dx, dy) {
      if (!this.held) return;
      this.tx += dx; this.ty += dy;
      const d = dist(this.tx, this.ty, this.x, this.y), M = 64;
      if (d > M) { this.tx = this.x + (this.tx - this.x) * M / d; this.ty = this.y + (this.ty - this.y) * M / d; }
    }
    up() { this.held = false; this.tx = this.x + this.vx * 0.04; this.ty = this.y + this.vy * 0.04; }

    prox() { return clamp(1.45 - dist(this.x, this.y, this.ear.x, this.ear.y) / 420, 0.72, 1.4); }
    addWake(raw, k) {
      const over = Math.max(0, raw * this.prox() - this.mask);
      if (over <= 0) return 0;
      k *= this.ease; this.wake += over * k; this.total += over * k; return over;
    }
    impulse(raw, kind, x, y) {
      const over = this.addWake(raw, 0.42);
      this.noise = Math.max(this.noise, raw);
      this.emit('bump', { kind, amp: raw, over, x, y });
    }

    stepSnore(dt) {
      const D = this.dream, asleep = this.state === 'sleep';
      let m = 0;
      if (asleep) {
        const prev = this.phase; this.phase += dt / this.P;
        if (this.phase >= 1) {
          this.phase -= 1; this.P = D.P * (1 + (this.rand() * 2 - 1) * D.jit) * (this.deep > 0 ? 1.25 : 1);
          this.amp = 0.92 + this.rand() * 0.12 + (this.deep > 0 ? 0.2 : 0);
          if (this.deep > 0) this.deep--;
          this.emit('snore', { dur: this.P * D.on, beat: D.beat, amp: this.amp, dream: D.id });
        }
        if (prev < D.on + 0.06 && this.phase >= D.on + 0.06) this.emit('exhale', { dur: this.P * (0.9 - D.on) * 0.8 });
        if (this.phase < D.on) {
          const u = this.phase / D.on;
          m = Math.min(1, Math.sin(Math.PI * u) * 1.9) * D.peak * this.amp;
          if (D.beat > 1) m *= 0.45 + 0.55 * Math.min(1, Math.abs(Math.sin(Math.PI * u * D.beat)) * 2);
        }
      }
      if (this.thunder > 0) { this.thunder -= dt; m = Math.max(m, 0.95 * Math.min(1, this.thunder * 1.3)); }
      this.mask = m;
    }
    stepStir(dt) {
      this.stT += dt;
      if (this.state === 'sleep') {
        if (!this.started) return;
        this.nextStir -= dt;
        // Uyku hafiflerse kendiliginden kipirdanir.
        if (this.wake > 0.55 && !this.reacted && this.L.stir) { this.reacted = true; this.nextStir = Math.min(this.nextStir, 0.15); }
        if (this.wake < 0.35) this.reacted = false;
        const quiet = this.phase > this.dream.on;     // horultunun ortasinda uyandirma: haksizlik olmasin
        if (this.nextStir <= 0 && quiet && this.thunder <= 0) { this.state = 'warn'; this.stT = 0; this.emit('warn'); }
      } else if (this.state === 'warn' && this.stT > 0.95) {
        this.state = 'look'; this.stT = 0; this.lookDur = 1.3 + this.rand() * 1.1; this.caught = 0; this.emit('look');
      } else if (this.state === 'look') {
        if (this.speed > STILL) {
          const k = clamp(this.speed / 120, 0.35, 1.3) * dt * 1.05 * this.ease;
          this.wake += k; this.total += k; this.noise = Math.max(this.noise, 0.5);
          if (!this.caught) this.emit('caught'); this.caught = 1;
        }
        if (this.stT > this.lookDur) {
          this.state = 'sleep'; this.stT = 0; this.phase = 0.9; this.deep = this.caught ? 0 : 2;
          const [a, b] = this.L.stir, tired = clamp(1 - (this.t - 40) / 200, 0.65, 1);
          this.nextStir = lerp(a, b, this.rand()) * tired; this.emit('settle', { ok: !this.caught });
        }
      }
    }
    stepItem(dt) {
      const it = this.it, w = 15 / Math.sqrt(it.mass);
      let k = w * w, c = 2 * w * 0.95, sx = 1;
      this.surf = null; let wind = 0;
      // Esinti dalga dalga gelir; dede bakarken diner ki donmak mumkun olsun.
      this.gust = this.state === 'sleep' ? Math.max(0, Math.sin(this.t * 1.5)) : Math.max(0, this.gust - dt * 5);
      for (const p of this.L.p) if (this.x > p[1] && this.x < p[1] + p[3] && this.y > p[2] && this.y < p[2] + p[4]) { if (p[0] === 'ruzgar') wind = p[5] * this.gust; else this.surf = p[0]; }
      if (this.surf === 'su') { k *= 0.4; c *= 0.36; sx = 0.8; }
      else if (this.surf === 'hali') sx = 0.45;
      else if (this.surf === 'gicir') sx = 2.5;
      if (!this.held && this.surf !== 'su') { this.tx = lerp(this.tx, this.x, 1 - Math.exp(-14 * dt)); this.ty = lerp(this.ty, this.y, 1 - Math.exp(-14 * dt)); }
      let ax = (this.tx - this.x) * k - this.vx * c, ay = (this.ty - this.y) * k - this.vy * c;
      if (it.lift && this.held) ay -= 260;
      ax += wind * (it.lift ? 2600 : 1500) / it.mass;
      this.vx += ax * dt; this.vy += ay * dt;
      this.x += this.vx * dt; this.y += this.vy * dt;
      this.collide(); this.collide();   // ikinci gecis: iki engel arasinda sikisinca tasmasin
      this.speed = Math.hypot(this.vx, this.vy);

      // Yuruyus sesi
      const over = Math.max(0, this.speed - it.q * (this.surf === 'gicir' ? 0.55 : 1));
      let n = it.loud * sx * Math.pow(over / 170, 0.9);
      // Devrilme: ani hizlanma egim yaratir, egim tangirdar.
      if (it.wobble) {
        this.tiltV += (-this.tilt * 70 - this.tiltV * 3.2 - clamp(ax, -1500, 1500) * 0.012 * it.wobble) * dt;
        this.tilt = clamp(this.tilt + this.tiltV * dt, -0.6, 0.6);
        if (Math.abs(this.tilt) > 0.2) n += (Math.abs(this.tilt) - 0.2) * 1.6;
      } else this.tilt = G.damp(this.tilt, clamp(this.vx * 0.0012, -0.3, 0.3), 9, dt);
      // Canlilar: surekli hareket sabirsizlastirir, durmak sakinlestirir.
      if (it.mood) {
        this.moodCd -= dt;
        if (this.speed > STILL) this.mood += dt * it.mood * (0.1 + this.speed / 1100);
        else this.mood -= dt * 0.85;
        this.mood = clamp(this.mood, 0, 1.01);
        if (this.mood > 1) { this.mood = 0.35; this.impulse(0.62, it.id, this.x, this.y); this.emit('mood', { id: it.id }); }
      }
      this.noise = n > this.noise ? lerp(this.noise, n, 1 - Math.exp(-30 * dt)) : lerp(this.noise, n, 1 - Math.exp(-7 * dt));
      this.over = this.addWake(n, 1.15 * dt);
      if (this.over <= 0 && this.state === 'sleep') this.wake = Math.max(0, this.wake - 0.045 * dt);
    }
    push(nx, ny, depth, o) {
      this.x += nx * depth; this.y += ny * depth;
      const vn = this.vx * nx + this.vy * ny;
      if (vn < 0) {
        this.vx -= vn * nx * 1.15; this.vy -= vn * ny * 1.15;
        const hit = -vn * Math.sqrt(this.it.mass);
        if (hit > 34 && this.bumpCd <= 0) {
          this.bumpCd = 0.28; if (o) { o.hit = 1; o.dir = Math.sign(-nx) || 1; }
          this.impulse(clamp(0.1 + hit / 330, 0, 0.8) * (o ? o.loud : 0.8), o ? o.snd : 'wood', this.x, this.y);
        }
      }
    }
    collide() {
      const r = this.it.r;
      if (this.x < FLOOR.x0 + r) this.push(1, 0, FLOOR.x0 + r - this.x);
      if (this.x > FLOOR.x1 - r) this.push(-1, 0, this.x - FLOOR.x1 + r);
      if (this.y < FLOOR.y0 + r) this.push(0, 1, FLOOR.y0 + r - this.y);
      if (this.y > FLOOR.y1 - r) this.push(0, -1, this.y - FLOOR.y1 + r);
      for (const o of this.obs) {
        if (o.r) {
          const dx = this.x - o.x, dy = this.y - (o.y - o.r * 0.5), d = Math.hypot(dx, dy) || 1;
          if (d < r + o.r) this.push(dx / d, dy / d, r + o.r - d, o);
        } else {
          const cx = clamp(this.x, o.x - o.w / 2, o.x + o.w / 2), cy = clamp(this.y, o.y - o.h, o.y);
          const dx = this.x - cx, dy = this.y - cy, d = Math.hypot(dx, dy);
          if (d < r) d > 0.01 ? this.push(dx / d, dy / d, r - d, o) : this.push(0, 1, r, o);
        }
      }
    }
    // Oyun bitince sesler, simsek ve gezenler durur; kazanildiysa dede uyumaya devam eder.
    finish(how) {
      this.done = how; this.vx = this.vy = this.speed = this.noise = this.over = this.gust = 0; this.flash = -1; this.held = false;
      for (const m of this.mov) m.wait = 1e9; for (const r of this.rings) r.on = false;
      if (how === 'win' && this.state !== 'sleep') { this.state = 'sleep'; this.stT = 0; this.phase = 0.9; }
      this.emit(how);
    }
    step(dt) {
      if (this.done) { if (this.done === 'win') { this.t += dt; this.stepSnore(dt); } return; }
      this.t += dt; this.bumpCd -= dt;
      this.stepSnore(dt); this.stepStir(dt); this.stepItem(dt);
      for (const o of this.obs) o.hit = Math.max(0, o.hit - dt * 1.6);
      for (const t of this.toys) {
        const on = dist(this.x, this.y, t.x, t.y) < this.it.r + 9;
        if (on && !t.on) { t.sq = 1; this.impulse(0.5, 'duck', t.x, t.y); }
        t.on = on; t.sq = Math.max(0, t.sq - dt * 2);
      }
      for (const m of this.mov) {
        m.flee -= dt; const idle = m.wait > 0;
        const gx = m.d > 0 ? m.bx : m.ax, gy = m.d > 0 ? m.by : m.ay, d = dist(m.x, m.y, gx, gy), v = m.v * (m.flee > 0 ? 3.4 : 1);
        if (idle) m.wait -= dt;
        else if (d < 3) { m.d *= -1; m.wait = m.flee > 0 ? 0 : 0.8 + this.rand(); m.face = Math.sign((m.d > 0 ? m.bx : m.ax) - m.x) || 1; }
        else { m.x += (gx - m.x) / d * v * dt; m.y += (gy - m.y) / d * v * dt; }
        if (m.flee <= -0.6 && dist(m.x, m.y - 8, this.x, this.y) < this.it.r + m.r) {
          m.flee = 1.5; if (idle) m.wait = 0; else { m.d *= -1; m.face *= -1; } this.impulse(0.6, m.k, m.x, m.y);
        }
      }
      for (const r of this.rings) {
        r.calm = Math.max(0, r.calm - dt);
        if (!r.on) { if (this.t > r.next && this.state === 'sleep' && this.started) { r.on = true; r.t = 0; r.n = 0; this.emit('buzz', { k: r.k }); } continue; }
        r.t += dt;                                  // once titrer, sonra calar: kapatmaya vakit var
        if (r.t > 2.1 + r.n * 1.3) { r.n++; const k = 0.17 * this.ease; this.wake += k; this.total += k; this.emit('ring', { k: r.k, n: r.n, x: r.x, y: r.y }); }
      }
      if (this.L.storm) {
        this.nextStorm -= dt;
        if (this.nextStorm <= 0 && this.flash < 0) { this.flash = 0; this.emit('flash'); }
        if (this.flash >= 0) { this.flash += dt; if (this.flash > 1.1) { this.flash = -1; this.thunder = 2.6; this.nextStorm = 11 + this.rand() * 8; this.emit('thunder'); } }
      }
      { const b = this.bead; if (b && !b.got && dist(this.x, this.y, b.x, b.y) < this.it.r + 13) { b.got = true; this.emit('bead', { x: b.x, y: b.y }); } }
      if (this.wake >= 1) { this.wake = 1; this.finish('wake'); }
      else if (dist(this.x, this.y, this.L.g[0], this.L.g[1]) < 24 && this.speed < 60) {
        if (this.L.s2 && !this.part) { this.part = 1; [this.x, this.y] = [this.tx, this.ty] = this.L.s2; this.vx = this.vy = this.speed = this.noise = this.tilt = this.tiltV = 0; this.held = false; this.emit('part'); }
        else this.finish('win');
      }
    }
    stars() { const [a, b] = G.starLimits(this.it.mass, this.L.s2); const n = this.total < a ? 3 : this.total < b ? 2 : 1; return this.ease < 1 ? Math.min(2, n) : n; }
    silence() { return Math.round(100 * clamp(1 - this.total / 2, 0.05, 1)); }
  }
  G.Sim = Sim; G.FLOOR = FLOOR; G.STILL = STILL;
})();
