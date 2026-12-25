// Thời tiết, sự kiện trên biển, trạm dừng, kỹ năng. Nạp trước sim.js.
const TENT = [-44, -14, 12, 44];                       // chỗ xúc tu Kraken bám trên boong
const fuelMax = () => GEAR.tank.v[S.gear.tank];
const oxyMax = () => GEAR.dive.v[S.gear.dive] * (1 + .1 * skN(S, 'lan')) * (seaIs('san') ? 1.4 : 1);
const windDir = () => (Math.floor(S.wt) & 1) ? 1 : -1;
const nearPost = () => W ? POSTS.findIndex(p => Math.abs(p.x - W.boat.x) < 85) : -1;
const postMul = () => { const i = nearPost(); return i < 0 ? 1 : 1.05 + i * .03; };
const level = () => lvOf(S.xp), points = () => level() - 1 - Object.values(S.sk).reduce((a, b) => a + b, 0);
function addXp(n) { if (dayEv(S.day) === 'gio') n *= 2; const l = level(); S.xp = Math.round((S.xp + n) * 10) / 10; if (level() > l) ev('lvl', -1, level()); }
const rnd = (a, b) => a + Math.random() * (b - a);

/* ---------- Thời tiết ---------- */
const nowH = () => S.day * 24 + S.time;
function rollWx() { if (S.day >= 2 && !S.stats.seen) return 'storm'; const L = Object.keys(WX).filter(k => k !== S.nx && (k !== 'storm' || S.day >= 2)); const ww = k => WX[k].w * (k !== 'storm' ? 1 : S.sy.f.end === 'tra' ? .4 : S.sy.f.end === 'giu' ? 1.7 : 1); let s = 0; for (const k of L) s += ww(k); let r = Math.random() * s; for (const k of L) if ((r -= ww(k)) <= 0) return k; return 'sun'; }
function nextWx() { const was = S.wx; S.wx = S.nx; if (S.wx === 'storm') add(S.stats, 'seen'); S.nx = rollWx(); S.wt = nowH() + (S.wx === 'storm' ? rnd(2.6, 4) : rnd(3, 5.5)); if (was === 'storm' && W.boat.x > 320) { add(S.stats, 'storm'); addXp(60); } ev('wx', -1, S.wx, was); W.warn = 0; }
function leak(n = 1) { const B = W.boat; for (let i = 0; i < n && B.lk.length < 5; i++) { let x = 0; for (let j = 0; j < 9; j++) { x = Math.round(rnd(-46, 46)); if (!B.lk.some(l => Math.abs(l.x - x) < 16)) break; } B.lk.push({ x, t: 0 }); ev('leak', -1, x); } }
function stepWx(dt) {
  const B = W.boat, sea = B.x > 320; if (nowH() >= S.wt) nextWx(); if (S.nx === 'storm' && !W.warn && S.wt - nowH() < 1) { W.warn = 1; ev('msg', -1, 'soon'); }
  if (S.wx === 'wind' && sea) B.v += windDir() * 11 * dt;
  if (S.wx === 'storm' && sea) {
    if ((W.lt -= dt) <= 0) { W.lt = rnd(5, 10); const x = Math.round(B.x + rnd(-150, 150)); W.bolts.push({ x, t: 1.4 }); ev('warn', -1, x); }
    if ((W.wv -= dt) <= 0) { W.wv = rnd(7, 11); B.v -= 45 * B.dir; ev('wave', -1); if (Math.random() < .6 - S.gear.hull * .05) leak(); }
  }
  for (let i = W.bolts.length; i--;) { const b = W.bolts[i]; if ((b.t -= dt) <= 0) { W.bolts.splice(i, 1); ev('bolt', -1, b.x, b.k || 0); if (Math.abs(b.x - B.x) < 50 && (b.k || S.gear.hull < 4)) leak(b.k ? 1 : 1 + (Math.random() < .4)); } }
}
function sink() {
  let lost = 0; for (const k in S.fish) { const n = Math.ceil(S.fish[k] / 2); lost += n; add(S.fish, k, -n); } const c = Math.min(S.coins, Math.round(S.coins * .08)); S.coins -= c; S.time = Math.min(25, S.time + 1.5); S.fuel = fuelMax(); if (S.wx === 'storm') nextWx();
  const on = W.P.map(p => p.on), e = W.ev; resetWorld(); W.ev = e; W.P.forEach((p, i) => p.on = on[i]); ev('sink', -1, lost, c); save();
}
/* ---------- Nút hành động ngoài biển ---------- */
function seaAct() { // dùng được cả khi đang cầm lái
  const B = W.boat, E = W.E, d = E ? Math.abs(E.x - B.x) : 1e9;
  if (S.tm && Math.abs(S.tm - B.x) < 40) return ['Vớt kho báu', 'treas'];
  if (E && E.k === 'cuu' && d < 90) return ['Vớt người', 'save'];
  if (E && E.k === 'buo' && d < 130) return ['Ghé thuyền buôn', 'ui', 'buon'];
  const q = storyAct(); if (q) return q;
  const i = nearPost(); return i >= 0 && Math.abs(B.v) < 60 ? ['Ghé ' + POSTS[i].n, 'ui', 'post'] : null;
}
const SEA = {
  treas() { const z = zoneAt(S.tm), c = 350 * (z + 1); S.tm = 0; S.coins += c; add(S.items, 'ngoc', 1 + z); if (Math.random() < .5) add(S.items, 'tien', 1 + (z >> 1)); add(S.stats, 'treas'); addXp(80); ev('treas', -1, c); },
  save() { const z = zoneAt(W.boat.x); W.E = null; S.res = 130 * (z + 1); ev('msg', -1, 'aboard'); },
  throw(p) { if (p.cdT > 0) return; p.cdT = .45 / (1 + .15 * skN(S, 'gio')); const E = W.E, x = absX(p), T = clamp(Math.abs(E.x - x) / 260, .5, 1.2); p.dir = Math.sign(E.x - x) || 1; W.pj.push({ x, y: -34, vx: (E.x + E.v * T - x) / T, vy: (14 - 85 * T * T) / T, o: p.i }); ev('sfx', p.i, 'throw'); },
  fix() {}, chop() {}, douse() {},
};
function holdTask(p, k, dt) {
  const B = W.boat, sp = 1 + .2 * skN(S, 'gio');
  if (k === 'fix') { const l = B.lk.find(l => Math.abs(l.x - p.x) < 11); if (!l) return; p.as = 2; l.t += dt / 1.5 * sp; if (l.t >= 1) { B.lk.splice(B.lk.indexOf(l), 1); add(S.stats, 'fixed'); addXp(5); ev('sfx', -1, 'fixed'); } }
  else if (k === 'chop') { const E = W.E, i = E.tn.findIndex((h, i) => h > 0 && Math.abs(TENT[i] - p.x) < 14); if (i < 0) return; p.as = 2; E.tn[i] -= dt * 1.1 * sp; if (Math.random() < dt * 5) ev('hit', p.i, Math.round(B.x + TENT[i]), -30); if (E.tn[i] <= 0) { E.tn[i] = 0; ev('sfx', -1, 'snap'); if (E.tn.every(h => h <= 0)) { const c = 1500 + zoneAt(B.x) * 700; S.coins += c; add(S.stats, 'kraken'); add(S.items, 'ngoc', 3); addXp(250); W.E = null; ev('win', -1, 'kra', c); } } }
  else if (k === 'douse') { p.as = 2; W.R.fire -= dt / 2; if (W.R.fire <= 0) { W.R.fire = 0; addXp(10); ev('sfx', -1, 'splash'); } }
}
/* ---------- Sự kiện trên biển ---------- */
function startEv(k, b) {
  const B = W.boat, z = zoneAt(B.x), side = B.x < 700 ? 1 : B.x > WORLD_END - 700 ? -1 : Math.random() < .7 ? B.dir : -B.dir, x = Math.round(B.x + side * rnd(330, 460)), E = { k, x, v: 0, t: 65, hp: 0, mx: 0, l: [], tn: [], cd: 3, pr: 0 };
  if (k === 'thu') E.l = Array.from({ length: 4 + (Math.random() * 3 | 0) }, (_, i) => Math.round(x + side * i * rnd(40, 75)));
  if (k === 'sao') E.l = [x];
  if (k === 'pir') { E.x = Math.round(B.x - side * 420); E.hp = E.mx = 5 + z * 5; E.t = 60; }
  if (k === 'voi') { E.v = side * 26; E.x = Math.round(B.x - side * 60); E.t = 45; }
  if (k === 'loc') { E.v = -side * 46; E.t = 26; }
  if (k === 'kra') { E.x = B.x; E.tn = TENT.map(() => (2.6 + z * .25) * (S.gear.hull >= 7 ? .5 : 1)); E.t = 45; B.v = 0; for (const p of W.P) if (p.st === 'line' || p.st === 'fight') endLine(p); }
  if (b) E.b = b; initEv(E, z); add(S.log, k); W.E = E; ev('evt', -1, k, E.b || 0);
}
function pickEv() { if (W.nx) { const k = W.nx; W.nx = ''; return k; } const z = zoneAt(W.boat.x), n = isNight(), w = S.wx, L = { dan: 3, thu: 2.4, buo: 1.3, cuu: S.res ? 0 : 1.3, voi: z ? 1 : .4, pir: z < 1 ? 0 : (w === 'fog' ? 3.4 : 1.5 + z * .1) * (S.gear.hull >= 6 ? .35 : 1), loc: w === 'storm' || w === 'wind' ? 2.6 : 0, kra: z >= 3 && (n || w === 'storm') ? 1.6 : 0, sao: n && w !== 'storm' && w !== 'rain' ? 1.4 : 0 }; Object.assign(L, storyWeights(z, n, w)); const sv = seaOf(S.day).ev; if (sv) for (const k in sv) L[k] *= sv[k]; let s = 0; for (const k in L) s += L[k]; let r = Math.random() * s; for (const k in L) if ((r -= L[k]) <= 0) return k; return 'dan'; }
function crate(x) { const z = zoneAt(x), r = Math.random(); add(S.stats, 'crate'); addXp(8); if (r < .42) { const c = Math.round(rnd(20, 60) * (z + 1)) * (seaIs('vang') ? 2 : 1); S.coins += c; ev('got', -1, '', c); } else { const k = r < .55 ? 'dau' : r < .68 ? 'sang' : r < .8 ? 'tom' : r < .88 ? 'long' : r < .95 ? 'bdo' : 'ngoc'; add(S.items, k, k === 'tom' ? 3 : 1); ev('got', -1, k); } }
function beatPir(E) { const x = Math.round(E.x), c = 110 * (zoneAt(x) + 1) * (seaIs('cuop') ? 2 : 1); S.coins += c; add(S.stats, 'pirate'); addXp(70); ev('win', -1, 'pir', c); W.E = { k: 'thu', x, v: 0, t: 50, hp: 0, mx: 0, l: [x - 40, x, x + 38], tn: [], cd: 0, pr: 0 }; W.en = 60; }
function stepSea(dt) {
  stepWx(dt); stepStory(); const B = W.boat, E = W.E;
  if (B.lk.length) { B.wtr += (B.lk.length * (S.gear.hull ? 1.4 : 1.8) - GEAR.pump.v[S.gear.pump]) * dt; if (S.gear.pet > 1) { const l = B.lk[0]; l.t += dt * .11; if (l.t >= 1) { B.lk.shift(); ev('sfx', -1, 'fixed'); } } } else B.wtr -= (4 + GEAR.pump.v[S.gear.pump] * 2) * dt; B.wtr = Math.max(0, B.wtr);
  if (docked()) { B.lk = []; }
  if (B.wtr >= 100) return sink();
  const np = nearPost(); if (np >= 0 && !S.vis[np]) { S.vis[np] = 1; addXp(40); ev('vis', -1, np); }
  if (S.res && (docked() || (np >= 0 && Math.abs(B.v) < 60))) { S.coins += S.res; add(S.stats, 'saved'); addXp(35); ev('saved', -1, S.res); S.res = 0; }
  for (let i = W.pj.length; i--;) { const q = W.pj[i]; q.vy += 170 * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.y < -14) continue; const hitP = throwHit(q), hitB = q.o < 0 && Math.abs(q.x - B.x) < 60; if (hitP || hitB) { W.pj.splice(i, 1); ev('boom', q.o, Math.round(q.x)); if (hitB) leak(); else if (E.k === 'pir' && E.hp <= 0) return beatPir(E); } else if (q.y > 2) { W.pj.splice(i, 1); ev('plop', q.o, Math.round(q.x)); } }
  if (W.bc > 0) W.bc -= dt; if (S.bf) { S.bf[1] -= dt; if (S.bf[1] <= 0) { S.bf = 0; ev('msg', -1, 'bfend'); } }
  if (!W.E) { bossStart(); if (!W.E && B.x > 420 && !W.R.on) { W.en -= dt; if (W.en <= 0) { W.en = rnd(38, 70); startEv(pickEv()); } } return; }
  if (!E || W.E !== E) return; E.t -= dt; E.x += E.v * dt; const d = E.x - B.x, ad = Math.abs(d);
  if (stepNew(E, dt)) return;
  if (E.k === 'thu' || E.k === 'sao') { for (let i = E.l.length; i--;) if (Math.abs(E.l[i] - B.x) < 62) { if (E.k === 'sao') { add(S.items, 'sao'); addXp(30); ev('got', -1, 'sao'); } else crate(E.l[i]); E.l.splice(i, 1); } if (E.l.length) E.x = E.l.reduce((a, x) => Math.abs(x - B.x) < Math.abs(a - B.x) ? x : a); else { W.E = null; return; } }
  if (E.k === 'voi' && ad < 130) { E.pr += dt / 6; if (E.pr >= 1) { const c = 90 * (zoneAt(B.x) + 1) * (seaIs('voi') ? 2 : 1); S.coins += c; add(S.items, 'ngoc'); add(S.stats, 'whale'); addXp(40); W.E = null; ev('win', -1, 'voi', c); return; } }
  if (E.k === 'loc') { if (ad > 30) E.v = clamp(E.v - Math.sign(d) * 16 * dt, -58, 58); if (ad < 46) { B.v = -Math.sign(d || 1) * 210; leak(S.gear.hull >= 7 ? 1 : 2); W.E = null; ev('spun', -1); return; } }
  if (E.k === 'pir' && S.gear.hull >= 5 && ad < 118 && Math.abs(B.v) > 120 && !(E.rm > 0)) { E.rm = 2; E.hp -= 14; B.v *= -.4; E.x += Math.sign(d) * 70; ev('boom', 0, Math.round(E.x)); if (E.hp <= 0) return beatPir(E); }
  if (E.rm > 0) E.rm -= dt;
  if (E.k === 'pir') { const want = B.x + (Math.sign(d) || 1) * 150, sp = 128 + zoneAt(B.x) * 26; E.v = clamp((want - E.x) * 1.2, -sp, sp); E.cd -= dt; if (E.cd <= 0 && ad < 260) { E.cd = Math.max(2.1, 3.7 - zoneAt(B.x) * .2); const T = 1.15; W.pj.push({ x: E.x, y: -30, vx: (B.x + B.v * T * .8 - E.x + rnd(-45, 45)) / T, vy: (16 - 85 * T * T) / T, o: -1 }); ev('sfx', -1, 'cannon'); } if (ad > 680) { W.E = null; ev('msg', -1, 'escaped'); return; } if (E.t <= 0) { let n = 0; if (ad < 260) for (const k in S.fish) { const q = Math.ceil(S.fish[k] * .25); n += q; add(S.fish, k, -q); } W.E = null; ev('rob', -1, n); return; } }
  if (E.k === 'kra') { E.x = B.x; E.cd -= dt; if (E.cd <= 0) { E.cd = 5.5; leak(); ev('sfx', -1, 'cannon'); } }
  if (E.t <= 0 || ad > 1300) { W.E = null; ev('msg', -1, 'gone'); }
}
/* ---------- Cuối ngày ---------- */
function contest() { if (dayEv(S.day) !== 'thi' || S.cup) return; S.cup = 1; const rk = RIVAL.filter((_, i) => rivalKg(S, i) > S.dkg).length + 1, r = [0, 600, 300, 120, 30][rk] * (1 + S.gear.hull); S.coins += r; if (rk === 1) add(S.stats, 'cup'); addXp(20 * (5 - rk)); ev('cup', -1, rk, r); }
const canPen = f => f.sz <= 4 && f.r < 2, bornMax = () => Math.ceil(GEAR.farm.v[S.gear.farm] / 8);
function endDay() { contest(); const mx = GEAR.farm.v[S.gear.farm], bm = bornMax(); let n = 0, born = 0; for (const k in S.pen) n += S.pen[k]; for (const k in S.pen) { const b = Math.min(mx - n, bm - born, S.pen[k] >> 1); if (b > 0) { S.pen[k] += b; n += b; born += b; } } if (born) ev('born', -1, born); }
const penN = () => Object.values(S.pen).reduce((a, b) => a + b, 0);
const travelCost = i => { const x = i < 0 ? DOCK : POSTS[i].x; return 10 + Math.round(Math.abs(x - W.boat.x) / 40); };
const atPort = () => docked() || nearPost() >= 0;
const SEACMD = {
  skill(k) { if (SKILL[k] && points() > 0 && skN(S, k) < 5) { S.sk[k] = skN(S, k) + 1; ev('sfx', -1, 'good'); } },
  fuel() { if (nearPost() < 0) return; const n = Math.min(fuelMax() - S.fuel, S.coins / .5), c = Math.ceil(n * .5); if (n <= 0) return; S.fuel += n; S.coins = Math.max(0, S.coins - c); ev('sfx', -1, 'pour'); },
  anchor() { const i = nearPost(); if (i < 0) return; if (W.P.some(p => p.on && (!p.onb || p.st === 'dive'))) return ev('msg', -1, 'allon'); newDay(0, i + 1); },
  travel(i) { i = +i; if (!(i === -1 || (POSTS[i] && S.vis[i])) || !atPort()) return; const c = travelCost(i), x = i < 0 ? DOCK : POSTS[i].x; if (S.coins < c || Math.abs(x - W.boat.x) < 90) return; if (W.P.some(p => p.on && (p.pl === 'r' || p.st === 'dive'))) return ev('msg', -1, 'allon'); S.coins -= c; S.time = Math.min(25.5, S.time + 1 + Math.abs(x - W.boat.x) / 5000); if (W.boat.net) haul(-1); const B = W.boat; B.x = x; B.v = 0; B.lk = []; W.E = null; W.fish = []; W.pj = []; W.t = 0; W.P.forEach((p, k) => { if (p.st !== 'walk') endLine(p); p.onb = 1; p.y = GND; p.x = -8 + k * 14; }); ev('vis', -1, i, 1); },
  use(k) { if (!S.items[k]) return; if (k === 'dau') { if (S.fuel >= fuelMax() - 5) return ev('msg', -1, 'fullf'); add(S.items, k, -1); S.fuel = Math.min(fuelMax(), S.fuel + 100); ev('sfx', -1, 'pour'); } if (k === 'bdo') { if (S.tm) return ev('msg', -1, 'havem'); add(S.items, k, -1); const mx = ZONES[S.gear.hull].x1 - 120; S.tm = Math.round(clamp(W.boat.x + rnd(500, 1500) * (Math.random() < .6 ? 1 : -1), 420, mx)); if (Math.abs(S.tm - W.boat.x) < 200) S.tm = Math.round(clamp(mx - 300, 420, mx)); ev('msg', -1, 'mapped'); } },
  order(i) { i |= 0; const o = orders(S)[i]; if (S.od[0] !== S.day) S.od = [S.day, 0, 0, 0]; if (!o || S.od[i + 1] || (S.fish[o.f.id] || 0) < o.n) return; add(S.fish, o.f.id, -o.n); S.od[i + 1] = 1; S.coins += o.r; add(S.stats, 'order'); addXp(25); ev('sold', -1, o.r); },
  penIn(k) { const f = FI[k]; if (!f || !canPen(f) || !S.fish[k] || penN() >= GEAR.farm.v[S.gear.farm]) return; add(S.fish, k, -1); add(S.pen, k); ev('sfx', -1, 'splash'); },
  penOut(k, n) { n = Math.min(n | 0, S.pen[k] || 0, capN() - holdN()); if (!FI[k] || n <= 0) return ev('msg', -1, 'nohold'); add(S.pen, k, -n); add(S.fish, k, n); ev('sfx', -1, 'splash'); },
  bc(s) { const b = String(s).split(',').map(v => Math.max(0, v | 0)), t = b.reduce((a, v) => a + v, 0); if (b.length !== 6 || t < 1 || t > maxBet() || t > S.coins) return; const d = [0, 0, 0].map(() => Math.random() * 6 | 0); let w = 0; b.forEach((v, i) => { const n = d.filter(x => x === i).length; if (n) w += v * (n + 1); }); pay('bc', d, t, w); },
  slot(n) { n |= 0; if (n < 1 || n > maxBet() || n > S.coins) return; const d = [0, 0, 0].map(() => roll(REEL)), [a, b, c] = d; let w = 0; if (a === b && b === c) w = n * REEL[a][2]; else { const p = a === b || a === c ? a : b === c ? b : -1; if (p >= 2) w = n; } pay('slot', d, n, w); },
  race(i, n) { i |= 0; n |= 0; if (!RACE[i] || n < 1 || n > maxBet() || n > S.coins) return; const r = roll(RACE); pay('race', [r, i, Math.random() * 1e6 | 0], n, r === i ? Math.floor(n * RACE[i][2]) : 0); },
  skin(k, pi) { const s = SKINS[k]; if (!s) { if (k === 'b') S.sb = ''; else S.sp[pi ? 1 : 0] = ''; return; } if (!S.own[k]) { if (S.coins < s.c) return; S.coins -= s.c; S.own[k] = 1; ev('sfx', -1, 'good'); } if (s.k === 'b') S.sb = k; else S.sp[pi ? 1 : 0] = k; },
  deal(k) { const o = deals().find(d => d.k === k); if (!o || !W.E || W.E.k !== 'buo' || S.coins < o.c) return; S.coins -= o.c; add(S.items, k, o.n); ev('sfx', -1, 'coin'); },
};
const maxBet = () => Math.min(20000, Math.round(60 * Math.pow(level(), 1.3) / 10) * 10);
const roll = T => { let r = Math.random(); for (let i = 0; i < T.length; i++) if ((r -= T[i][1]) < 0) return i; return 0; };
function pay(g_, d, t, w) { S.coins += w - t; add(S.stats, 'bet', t); add(S.stats, 'won', w); ev('bet', -1, [g_, d], [t, w]); }
const deals = () => [{ k: 'bdo', n: 1, c: 150 }, { k: 'sang', n: 5, c: 90 }, { k: 'dau', n: 2, c: 80 }, { k: 'long', n: 2, c: 60 }, { k: 'tom', n: 10, c: 45 }];
