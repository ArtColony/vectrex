// Fixed-time flight model. The web controls and the film recorder both drive
// the same clock, then hand the widget a snapshot in 960 x 540 tube units.
export const INTRO = 12;
const WAVES = [
  { count: 8, interval: 1.48, flight: 4.2 },
  { count: 14, interval: 1.02, flight: 3.7 },
  { count: 26, interval: .64, flight: 3.1 },
];
export const HZ = 60;
const dt = 1 / HZ;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const sleigh = t => [440 + 208 * Math.sin(t * .59), 362 + 23 * Math.sin(t * 1.31)];
const missilePos = (m, u) => {
  const v = 1 - u;
  return [m.x0 * v * v + 2 * v * u * m.cx + m.tx * u * u,
          m.y0 * v * v + 2 * v * u * m.cy + m.ty * u * u];
};

export function mission(seed = 1, sound = () => {}) {
  let randomState = seed;
  const random = () => {
    randomState = (Math.imul(randomState, 1664525) + 1013904223) >>> 0;
    return randomState / 4294967296;
  };
  const g = {
    mode: 'intro', time: 0, endingFrame: 0, wave: 1, waveTime: 0, launched: 0, score: 0, shields: 3,
    kills: 0, charge: 1, combo: 0, streak: 0, cooldown: 0, hurt: 0, pulseAge: 2,
    missiles: [], bursts: [], aim: [480, 220], firing: false,
    skip() { g.mode = 'play'; g.time = 0; sound('wave'); },
    move(x, y) { g.aim = [clamp(x, 0, 960), clamp(y, 0, 540)]; },
    fire() {
      if (g.mode !== 'play' || g.cooldown > 0) return;
      const [x, y] = g.aim;
      g.bursts.push({x, y, age: 0, size: 62, points: 0});
      g.cooldown = .26;
      sound('shot');
    },
    pulse() {
      if (g.mode !== 'play' || g.charge < 1) return;
      g.charge = g.pulseAge = 0;
      sound('pulse');
    },
    tick,
  };

  function launch(spec) {
    const n = g.launched++;
    const side = g.wave > 1 && n % 5 === 3;
    const pair = g.wave > 1 && n % 4 === 2 && g.missiles.length;
    const prev = g.missiles.at(-1);
    const x0 = side ? (random() < .5 ? -24 : 984) :
      pair ? clamp(prev.x0 + (random() < .5 ? 85 : -85), 50, 910) : 52 + random() * 856;
    const y0 = side ? 195 + random() * 90 : 59;
    const flight = spec.flight - random() * .65;
    const [tx, ty] = sleigh(g.time + flight);
    const cx = side ? (tx + x0) / 2 : clamp(x0 + random() * 310 - 155, 48, 912);
    // Keep the arc below the sleigh until the last part of the approach.
    const cy = side ? 105 + random() * 94 : 138 + random() * 98;
    g.missiles.push({ x0, y0, cx, cy, tx, ty, flight, born: g.time, x:x0, y:y0 });
    sound('launch');
  }

  function tick() {
    // Freeze the last flight coordinates. Only the finale clock advances.
    if (g.mode === 'won' || g.mode === 'lost') {
      g.endingFrame++;
      if (g.mode === 'won') {
        if (g.endingFrame === 72) sound('drop');
        if (g.endingFrame === 139) sound('fanfare');
      } else if (g.endingFrame === 108) sound('lost');
      return;
    }
    g.time += dt;
    if (g.mode === 'intro') {
      const frame = Math.round(g.time * HZ);
      if (frame < 335 && frame % 51 === 1) sound('ping');
      if (frame === 162) sound('identify');
      if (frame >= 342 && frame < 510 && (frame - 342) % 42 === 0) sound('alarm');
      if (frame === 510) sound('siren');
      if (g.time >= INTRO - 1e-6) g.skip();
      return;
    }
    g.waveTime += dt;
    const frame = Math.round(g.time * HZ);
    if (frame % 15 === 1) sound('beat', Math.floor(frame / 15) % 32);
    g.cooldown = Math.max(0, g.cooldown - dt);
    g.hurt = Math.max(0, g.hurt - dt);
    g.charge = Math.min(1, g.charge + dt / 14);
    g.pulseAge += dt;
    g.streak -= dt;
    if (g.streak <= 0) g.combo = 0;
    if (g.firing) g.fire();
    const spec = WAVES[g.wave-1];
    // Salvos on the last wave leave a narrow window for chain reactions.
    const slot = g.wave === 3 ? g.launched - (g.launched % 3) * .72 : g.launched;
    if (g.launched < spec.count && g.waveTime >= 1.65 + spec.interval * slot) launch(spec);
    g.bursts = g.bursts.filter(b => (b.age += dt) < .62);
    const survivors = [];
    for (const m of g.missiles) {
      const u = Math.min(1, (g.time - m.born) / m.flight);
      [m.x, m.y] = missilePos(m, u);
      const hit = g.pulseAge < .58 || g.bursts.some(b =>
        Math.hypot(m.x - b.x, m.y - b.y) <= 18 + radius(b));
      if (hit) {
        g.kills++;
        g.combo = Math.min(5, g.combo + 1);
        g.streak = 1.85;
        const points = 100 * g.combo;
        g.score += points;
        g.bursts.push({x:m.x, y:m.y, age:0, size:92, points});
        sound('hit', g.combo);
      } else if (u >= 1) {
        g.shields--;
        g.hurt = .85;
        g.combo = 0;
        if (!g.shields) {
          g.mode = 'lost';
          sound('boom');
          return;
        }
        sound('hurt');
      } else survivors.push(m);
    }
    g.missiles = survivors;
    if (!survivors.length && g.launched === spec.count) {
      if (g.wave === WAVES.length) {
        g.mode = 'won';
        g.score += 500 * g.shields;
        sound('won');
      } else {
        g.wave++;
        g.waveTime = g.launched = 0;
        sound('wave');
      }
    }
  }
  return g;
}

const radius = b => b.size * (1 - (1 - b.age / .62) ** 3);

export function draw(player, g) {
  const put = (name, value) => player.setSignal(name, value);
  put('phase', {intro:1, play:2, won:3, lost:4}[g.mode]);
  put('elapsed', g.time);
  if (g.mode === 'intro') return;
  const [x, y] = sleigh(g.time);
  if (g.mode !== 'play') {
    put('x',x);
    put('y',y);
    put('ending', g.endingFrame < 4*HZ ? g.endingFrame/HZ : Math.floor(g.endingFrame/4)/15);
    return;
  }
  const [ax, ay] = g.aim;
  const scalars = {x, y, ax, ay, reload:g.cooldown, life:g.shields, score:g.score, wave:g.wave,
    intro:g.waveTime, streak:g.combo, hurt:g.hurt, pulse:g.pulseAge, charge:g.charge};
  for (const [k,v] of Object.entries(scalars)) put(k,v);
  function bank(name, rows) {
    put(name, rows.length);
    rows.flat().forEach((v,i) => put(name + '.' + i, v));
  }
  bank('incoming', g.missiles.map(m => {
    const u = (g.time - m.born) / m.flight;
    const [sx, sy] = missilePos(m, Math.max(0,u-.38));
    const [mx, my] = missilePos(m, Math.max(0,u-.19));
    const [nx, ny] = missilePos(m, u+.005);
    return [m.x, m.y, Math.atan2(ny-m.y, nx-m.x)*180/Math.PI, sx, sy, mx, my];
  }));
  bank('blast', g.bursts.map(b => [b.x, b.y, radius(b), b.age/.62, b.points]));
}
