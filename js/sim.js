// Luật chơi. Máy chủ phòng (hoặc máy đang chơi chung) chạy phần này; máy khách chỉ nhận trạng thái.
const newSave = () => ({ v: 1, ts: 0, coins: 40, day: 1, time: 6.5, fish: {}, items: { tom: 5 }, gear: { rod: 0, net: 0, cool: 0, dive: 0, spear: 0, hull: 0, eng: 0, lamp: 0, sonar: 0, rest: 0, seat: 0, kit: 0, deco: 0, chef: 0, tank: 0, pump: 0, gun: 0, pet: 0, farm: 0 }, dex: {}, q: 0, stats: {}, bait: 'giun', off: {}, por: {}, traps: [], svc: 0, fuel: 110, wx: 'sun', nx: 'rain', wt: 33, xp: 0, sk: {}, pen: {}, od: [0, 0, 0, 0], vis: {}, home: 0, tm: 0, res: 0, dkg: 0, ach: {}, cup: 0, sho: {}, own: {}, sp: ['', ''], sb: '', sy: { c: 0, s: 0, b: 0, f: {} }, log: {}, disc: {}, bf: 0 });
let S = newSave();
const mkP = i => ({ i, on: 0, st: 'walk', pl: 'w', onb: 0, x: -540 + i * 26, y: GND, dir: 1, pw: 0, hx: 0, hy: 0, ten: 0, ln: 0, sg: 0, bt: 0, oxy: 0, hand: '', ck: 0, fs: -1, as: 0, mv: 0, bag: 0, rdy: 0, sn: 0, in: { x: 0, y: 0, a: 0, b: 0, pa: 0, pb: 0 } });
let W;
function resetWorld() { W = { t: 0, boat: { x: DOCK, v: 0, dir: 1, net: 0, nd: 30, nc: [], wtr: 0, lk: [], auto: 0, bst: 0 }, P: [mkP(0), mkP(1)], fish: [], sp: [], loot: [], R: { on: 0, t: 0, c: [], pass: [] }, ev: [], fid: 1, gen: 0, E: null, en: 24, pj: [], bolts: [], lt: 5, wv: 6, bc: 0, nx: '' }; if (S.home) { W.boat.x = POSTS[S.home - 1].x; W.P.forEach((p, i) => { p.onb = 1; p.x = -10 + i * 14; }); } makeLoot(); }
const holdN = () => { let n = 0; for (const k in S.fish) n += S.fish[k]; return n; };
const capN = () => GEAR.cool.v[S.gear.cool] + (S.gear.hull >= 2 ? 20 : 0) + (seaIs('bang') ? 15 : 0);
const isNight = () => S.time >= 18.5 || S.time < 5.5;
const absX = p => p.onb ? W.boat.x + p.x : p.x;
const docked = () => Math.abs(W.boat.x - DOCK) < 12 && Math.abs(W.boat.v) < 8;
const DECK = 54, HELM = 30, WINCH = -47;
let evId = 0;
function ev(type, who = -1, a = 0, b = 0) { const e = [++evId, type, who, a, b]; W.ev.push(e); if (W.ev.length > 10) W.ev.shift(); onEv(e); }
const add = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; if (o[k] <= 0) delete o[k]; };

function gain(sp, who, how) {
  if (holdN() >= capN()) { ev('full', who); return false; }
  const f = FISH[sp], kg = Math.round((.12 + f.sz ** 2.6 * .55) * (.6 + Math.random() * .9) * 10) / 10 || .1, first = !S.dex[f.id], d = S.dex[f.id] || (S.dex[f.id] = [0, 0]);
  add(S.fish, f.id); d[0]++; const rec = kg > d[1]; if (rec) d[1] = kg;
  S.dkg = Math.round((S.dkg + kg) * 10) / 10; addXp(3 + Math.sqrt(f.p)); add(S.stats, how); if (how !== 'caught') add(S.stats, 'all'); ev(first ? 'new' : 'catch', who, sp, kg);
  if (Math.random() < SHINY * (seaIs('sua') ? 5 : 1)) { const c = f.p * 2; S.coins += c; add(S.sho, f.id); ev('shiny', who, sp, c); } return true;
}
function makeLoot() { W.loot = []; for (let i = 0; i < 130; i++) { const x = 220 + hash(S.day * 71, i) * (WORLD_END - 400), z = zoneAt(x), r = hash(S.day * 13, i + 99), k = r < .42 ? 'oc' : r < .66 ? 'sh' : r < .8 ? 'chai' : r < .8 + z * .03 + .05 ? 'ngoc' : z >= 2 ? 'tien' : 'oc'; W.loot.push({ i, x, y: bed(x) - 5, k }); } }

/* ---------- Ngữ cảnh: nút A / B làm gì lúc này ---------- */
function ctx(p) {
  const o = { a: null, b: null, d: null }, B = W.boat, mate = W.P[1 - p.i];
  if (p.pl === 'r') {
    const Q = W.R;
    if (p.st === 'cook') { o.a = ['Giữ để nấu', 'cook']; return o; }
    if (p.x < 24) o.a = ['Ra ngoài', 'exit'];
    else if (!Q.on) o.a = S.time < 16 ? null : S.svc >= S.day ? null : ['Mở cửa đón khách', 'open'];
    else if (p.x < 56) o.a = p.hand ? null : ['Rót trà đá', 'tea'];
    else if (p.x > 384 && Q.fire) o.a = ['Giữ để dập lửa!', 'douse'];
    else if (p.x > 384) o.a = Q.pass.length < 4 && Q.c.some(c => c.c === 0 && c.d !== 'tra') ? ['Giữ để nấu', 'cook'] : null;
    else if (p.x > 344) o.a = p.hand ? null : Q.pass.length ? ['Lấy món', 'take'] : null;
    else { const c = nearCust(p); if (c && p.hand && c.st === 1 && c.d === p.hand) o.a = ['Bưng cho khách', 'serve']; }
    if (p.hand) o.b = ['Bỏ món', 'drop'];
    return o;
  }
  if (p.sn > 0) return o; const EV = W.E; if (p.st === 'walk' && S.gear.dive && (p.onb || p.x > 45) && !(EV && EV.k === 'ho')) o.d = ['Lặn', 'dive'];
  switch (p.st) {
    case 'walk':
      if (!p.onb && Math.abs(p.x - 14) < 27) { o.a = ['Trò chuyện', 'ui', 'talk']; return o; }
      if (!p.onb) { const b = BUILD.find(b => Math.abs(p.x - b.x) < 40); if (b) o.a = b.id === 'home' ? [p.rdy ? 'Đang chờ bạn…' : 'Về ngủ', 'sleep'] : b.id === 'rest' ? (S.gear.rest ? ['Vào quán', 'enter'] : ['Xem nhà hàng', 'ui', 'rest']) : [{ mark: 'Bán cá', shop: 'Mua dụng cụ', yard: 'Nâng cấp thuyền', board: 'Xem bảng tin', farm: 'Xem bè cá', casino: 'Vào sòng', skin: 'Thử đồ' }[b.id], 'ui', b.id]; if (b && b.id === 'rest' && S.gear.rest) o.b = ['Nâng cấp quán', 'ui', 'rest']; return o; }
      if (EV && EV.k === 'ho' && EV.s && (EV.hp & (1 << p.i))) { o.a = ['Hò dô!', 'beat']; return o; }
      if (mate.on && mate.onb && mate.st === 'fight' && Math.abs(mate.x - p.x) < 60) { o.a = ['Giữ để kéo phụ!', 'assist']; return o; }
      if (B.lk.some(l => Math.abs(l.x - p.x) < 11)) { o.a = ['Giữ để vá thuyền!', 'fix']; return o; }
      if (W.E && W.E.k === 'kra' && W.E.tn.some((h, i) => h > 0 && Math.abs(TENT[i] - p.x) < 14)) { o.a = ['Giữ để chém!', 'chop']; return o; }
      if (Math.abs(p.x - HELM * B.dir) < 11 && !(mate.on && mate.st === 'helm')) o.a = ['Lái thuyền', 'helm'];
      else if (S.gear.net && Math.abs(p.x - WINCH * B.dir) < 13) o.a = [B.net ? 'Chỉnh / kéo lưới' : 'Thả lưới', 'net'];
      else o.a = (W.E && (W.E.k === 'pir' || W.E.k === 'bos') && Math.abs(W.E.x - B.x) < 330 ? [['Ném dừa!', 'Bắn nước!', 'Bắn pháo!', 'Nã đại bác!'][S.gear.gun], 'throw'] : null) || seaAct() || ['Quăng câu', 'cast'];
      { const t = S.traps.find(t => Math.abs(t.x - absX(p)) < 46); if (t) o.b = [t.t > 0 ? 'Lồng chưa đầy' : 'Kéo lồng', 'pull']; else if (S.items.long && B.x > 230) o.b = ['Thả lồng', 'trap']; }
      return o;
    case 'helm': o.a = ['Rời tay lái', 'leave']; o.b = seaAct() || (S.gear.dive ? ['Lặn', 'dive'] : null); if (S.gear.eng >= 2 && S.fuel > 15 && !(B.bst > 0)) o.d = ['Tăng tốc', 'boost']; return o;
    case 'cast': o.a = ['Thả tay để quăng', 'x']; o.b = ['Thôi', 'cancel']; return o;
    case 'line': if (p.bt > 0) o.a = ['GIẬT CẦN!', 'hook']; o.b = ['Thu dây', 'cancel']; return o;
    case 'fight': o.a = ['Giữ để nâng ô', 'reel']; o.b = ['Cắt dây', 'cancel']; return o;
    case 'net': o.a = ['Kéo lưới lên', 'haul']; o.b = ['Rời tời', 'leave']; return o;
    case 'don': o.b = ['Thôi, cởi ra', 'undon']; return o;
    case 'suit': if (p.onb || p.x > 45) o.a = ['Nhảy xuống', 'jump']; o.b = ['Cởi đồ', 'undon']; return o;
    case 'dive': if (p.y < 14 && Math.abs(p.x - B.x) < 80) o.a = ['Lên thuyền', 'up']; else if (p.y < 14 && p.x < 160) o.a = ['Lên bến', 'pier']; else o.a = p.cdS > 0 ? null : [p.am > 0 ? 'Thả để bắn' : 'Giữ để ngắm', 'shoot']; return o;
  }
  return o;
}
const nearCust = p => { let r = null, m = 17; for (const c of W.R.c) { const d = Math.abs(seatX(c.s) - p.x); if (d < m && c.st < 3) { m = d; r = c; } } return r; };
const seatX = s => 80 + s * 34;

function act(p, w) {
  const B = W.boat; if (!w) return; const [, k, arg] = w;
  if (SEA[k]) SEA[k](p, arg);
  else if (k === 'ui') ev('ui', p.i, arg);
  else if (k === 'sleep') { p.rdy = 1; ev('sfx', p.i, 'ok'); }
  else if (k === 'enter') { p.pl = 'r'; p.x = 34; p.hand = ''; ev('sfx', p.i, 'door'); }
  else if (k === 'exit') { p.pl = 'w'; p.x = -440; p.onb = 0; p.y = GND; p.hand = ''; ev('sfx', p.i, 'door'); }
  else if (k === 'open') openRest(p);
  else if (k === 'tea') { p.hand = 'tra'; ev('sfx', p.i, 'pour'); }
  else if (k === 'take') { p.hand = W.R.pass.shift(); ev('sfx', p.i, 'ok'); }
  else if (k === 'cook') { p.st = 'cook'; p.ck = 0; }
  else if (k === 'drop') { if (p.hand !== 'tra') { const c = W.R.c.find(c => c.d === p.hand && c.st === 1 && c.c === 1); if (c) W.R.pass.length < 4 ? W.R.pass.push(p.hand) : c.c = 0; } p.hand = ''; }
  else if (k === 'serve') { const c = nearCust(p); c.st = 2; c.t = 4.5; const tip = c.p > 26 ? 1.3 : c.p > 13 ? 1.1 : 1, v = Math.round((c.d === 'tra' ? 6 + S.gear.deco * 4 : dishPrice(S, FI[c.d])) * tip * (1 + .05 * skN(S, 'bep')) * (c.v ? 4 : 1) * (dayEv(S.day) === 'den' ? 1.5 : 1)); addXp(4); if (c.v) { add(S.stats, 'critic'); ev('star', p.i); } S.coins += v; W.R.got += v; W.R.n++; add(S.stats, 'served'); p.hand = ''; ev('coin', p.i, v, Math.round(seatX(c.s))); }
  else if (k === 'helm') { p.st = 'helm'; p.x = HELM * B.dir; B.auto = 0; }
  else if (k === 'net') { if (!B.net) { B.net = 1; B.nd = 26; B.nc = []; ev('sfx', p.i, 'splash'); } p.st = 'net'; p.x = WINCH * B.dir; }
  else if (k === 'haul') { haul(p.i); p.st = 'walk'; }
  else if (k === 'leave') { if (p.st === 'helm' && S.gear.hull >= 3 && Math.abs(B.v) > 25) { B.auto = Math.sign(B.v); ev('msg', p.i, 'auto'); } p.st = 'walk'; }
  else if (k === 'boost') { B.bst = S.gear.eng >= 4 ? 3.6 : 2.4; S.fuel -= 8; ev('sfx', p.i, 'boost'); }
  else if (k === 'cast') { p.st = 'cast'; p.pw = 0; p.cd = 1; }
  else if (k === 'cancel') endLine(p);
  else if (k === 'hook') { const f = W.fish.find(f => f.i === p.tf); if (!f) return endLine(p); p.st = 'fight'; p.ln = Math.max(24, Math.hypot(p.hx, p.hy + 34)); p.an = Math.atan2(p.hy + 34, p.hx); p.fs = f.s; fightInit(p); f.hk = 1; p.bt = 0; if (S.bait !== 'giun') { add(S.items, S.bait, -1); if (!S.items[S.bait]) S.bait = 'giun'; } ev('sfx', p.i, 'hook'); }
  else if (k === 'dive') { p.st = 'don'; p.ck = 0; p.mv = 0; ev('sfx', p.i, 'ok'); }
  else if (k === 'undon') { p.ck = p.st === 'don' ? 1 - p.ck : 0; p.st = 'doff'; ev('sfx', p.i, 'ok'); }
  else if (k === 'jump') { p.st = 'jump'; p.ck = 0; if (p.onb && docked()) p.dir = 1; if (!p.onb) p.dir = 1; }
  else if (k === 'plunge') { p.st = 'dive'; p.am = 0; p.lo = 0; p.ck = 0; p.mv = 0; p.x = p.onb ? B.x + p.x : Math.max(62, p.x); p.y = 6; p.onb = 0; p.vx = 0; p.vy = 50; p.oxy = oxyMax(); p.bg = []; p.bag = 0; p.cdS = 0; ev('sfx', p.i, 'splash'); }
  else if (k === 'up' || k === 'pier') { const d = Math.sign(p.x - B.x) || 1; surface(p, k === 'pier'); p.ck = 0; p.st = 'climb'; if (p.onb) { p.x = d * DECK; p.dir = -d; } ev('sfx', p.i, 'splash'); }
  else if (k === 'fire') { const ax = Math.cos(p.aa), ay = Math.sin(p.aa), v = 330 * (1 + .35 * p.am); p.cdS = .55; W.sp.push({ x: p.x + ax * 14, y: p.y + ay * 10, vx: ax * v, vy: ay * v, t: .5 + .12 * p.am, o: p.i, pw: p.am >= 1 ? 1 : 0 }); p.am = 0; ev('sfx', p.i, 'spear'); }
  else if (k === 'trap') { add(S.items, 'long', -1); S.traps.push({ x: Math.round(absX(p)), t: 5 }); ev('sfx', p.i, 'splash'); }
  else if (k === 'pull') { const j = S.traps.findIndex(t => Math.abs(t.x - absX(p)) < 46), t = S.traps[j]; if (!t || t.t > 0) return ev('msg', p.i, 'wait'); S.traps.splice(j, 1); add(S.items, 'long'); const z = zoneAt(t.x), c = FISH.filter(f => f.trap && f.z.includes(z)), n = 1 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) gain(pick(c).i, p.i, 'trapped'); }
}
const pick = (a, e = 1) => { let s = 0; for (const f of a) s += f.w ** e; let r = Math.random() * s; for (const f of a) if ((r -= f.w ** e) <= 0) return f; return a[0]; };
const speedMax = d => GEAR.eng.v[S.gear.eng] * (W.boat.net ? .42 : 1) * (seaIs('luu') ? 1.35 : 1) * (1 + .05 * skN(S, 'lai')) * (S.fuel > 0 ? 1 : .35) * (1 - W.boat.wtr / 220) * (S.wx === 'wind' ? 1 + .3 * windDir() * d : 1) * (bufOn('fast') ? 1.25 : 1);
const bufOn = k => !!(S.bf && S.bf[0] === k);
function endLine(p) { const f = W.fish.find(f => f.i === p.tf); if (f) { f.hk = 0; f.tg = -1; f.scare = 2; } p.tf = 0; p.fs = -1; p.bt = 0; p.st = 'walk'; p.ten = 0; p.sg = 0; }
function haul(who) { const B = W.boat; B.net = 0; ev('sfx', who, 'splash'); if (!B.nc.length) ev('msg', who, 'empty'); for (const s of B.nc) if (!gain(s, who, 'netted')) break; B.nc = []; }
function surface(p, pier, lose) {
  if (lose && p.x < 700 && Math.abs(p.x - W.boat.x) > 500) pier = 1; p.st = 'walk'; if (pier) { p.onb = 0; p.x = 70; } else { p.onb = 1; p.x = clamp(p.x - W.boat.x, -DECK + 4, DECK - 4); } p.y = GND;
  let b = p.bg || []; if (lose) { b = b.slice(0, b.length >> 1); ev('msg', p.i, 'faint'); } for (const s of b) if (!gain(s, p.i, 'spear')) break; p.bg = []; p.bag = 0;
}

/* ---------- Cập nhật mỗi khung hình ---------- */
function walkMove(p, dt) { const ix = Math.abs(p.in.x) > .25 ? Math.sign(p.in.x) * Math.min(1, Math.abs(p.in.x) * 1.3) : 0; p.mv = ix ? 1 : 0; if (ix) p.dir = Math.sign(ix); p.x += ix * (p.onb || p.pl === 'r' ? 82 : 124) * dt;
  if (p.pl === 'r') p.x = clamp(p.x, 12, 404);
  else if (p.onb) { if (p.x < -DECK && ix < 0 && docked()) { p.onb = 0; p.x = 88; } p.x = clamp(p.x, -DECK, DECK); }
  else { if (p.x > 90 && ix > 0 && docked()) { p.onb = 1; p.x = -DECK + 1; } else p.x = clamp(p.x, -1165, 92); } }
function diveMove(p, dt) { const sp = (78 + S.gear.dive * 9) * (p.am > .15 ? .3 : 1); p.vx = lerp(p.vx || 0, p.in.x * sp, dt * 4); p.vy = lerp(p.vy || 0, p.in.y * sp, dt * 4); if (Math.abs(p.in.x) > .25) p.dir = Math.sign(p.in.x); p.x = clamp(p.x + p.vx * dt, 50, ZONES[S.gear.hull].x1 + 60); p.y = clamp(p.y + p.vy * dt, 4, Math.min(bed(p.x) - 8, GEAR.dive.md[S.gear.dive])); }
// Các bước lặn: don (mặc đồ) → suit (đứng chờ) → jump (nhảy) → dive → climb (leo thang) → doff (cởi đồ). Số giây mỗi bước:
const DIVT = { don: 1.5, jump: .6, climb: .7, doff: .9 };
// Giữ để ngắm, thả để bắn. Không đẩy cần thì súng tự hướng vào con cá gần nhất phía trước. Giữ đủ lâu thì xiên xa và mạnh hơn.
function aimStep(p, C, dt) {
  const I = p.in; if (!(C.a && C.a[1] === 'shoot')) { p.am = 0; return; } if (!I.a && !I.pa) { if (p.am > 0) act(p, ['', 'fire']); return; }
  p.am = Math.min(1, (p.am || 0) + dt * 1.4); if (Math.hypot(I.x, I.y) > .3) { p.aa = Math.atan2(I.y, I.x); return; }
  let b = null, m = 150; for (const f of W.fish) { const dx = f.x - p.x, d = Math.hypot(dx, f.y - p.y); if (!f.hk && d < m && dx * p.dir > -6) { m = d; b = f; } } p.aa = b ? Math.atan2(b.y - p.y, b.x - p.x) : p.dir > 0 ? 0 : Math.PI;
}
function stepP(p, dt) {
  const I = p.in, B = W.boat, mate = W.P[1 - p.i], C = ctx(p), pd = I.y > .6 && !(p.ly > .6); p.ly = I.y; p.as = 0; if (p.cdT > 0) p.cdT -= dt; if (p.sn > 0) { p.sn = Math.max(0, p.sn - dt); p.mv = 0; return; }
  if (p.rdy && (I.x || p.pl === 'r')) p.rdy = 0;
  if (I.pa && !['cast', 'reel', 'x', 'shoot'].includes(C.a && C.a[1]) && !(p.st === 'cook')) act(p, C.a); else if (I.pa && C.a && C.a[1] === 'cast') act(p, C.a);
  else if (I.pb) act(p, C.b); else if (pd && C.d) act(p, C.d);
  if (p.st === 'walk') { walkMove(p, dt); if (I.a && C.a && C.a[1] === 'assist') { p.as = 1; p.dir = Math.sign(mate.x - p.x) || p.dir; } else if (I.a && C.a) holdTask(p, C.a[1], dt); }
  else if (p.st === 'cook') { const t = W.R.c.find(c => c.c === 0 && c.st === 1 && c.d !== 'tra'); if (!I.a || !t || !W.R.on || W.R.fire || W.R.pass.length >= 4) { p.st = 'walk'; p.ck = 0; } else { p.ck += dt / GEAR.kit.v[S.gear.kit] * (1 + .1 * skN(S, 'bep')); if (p.ck >= 1) { p.ck = 0; t.c = 1; W.R.pass.push(t.d); ev('sfx', p.i, 'ding'); } } }
  else if (p.st === 'helm') { const vm = speedMax(Math.sign(I.x)) * (B.bst > 0 ? 1.7 : 1); if (Math.abs(I.x) > .25) { B.v += (I.x * vm - B.v) * dt * 1.8; const d = Math.sign(I.x); if (d !== B.dir && !W.P.some(q => q.on && ['line', 'fight', 'cast'].includes(q.st))) { B.dir = d; for (const q of W.P) if (q.onb) { q.x = -q.x; if (q.st !== 'walk') q.dir = d; } } } p.dir = B.dir; p.x = HELM * B.dir; p.mv = 0; }
  else if (p.st === 'cast') { if (I.a && p.cd) { p.pw += dt * .95; if (p.pw > 1) p.pw = 1; } else { const e = p.dir * (DECK + 14) - p.x; p.hx = e + p.dir * (14 + p.pw * 110); p.hy = 2; p.st = 'line'; p.lt = 0; p.bt = 0; p.tf = 0; p.fl = .5; ev('sfx', p.i, 'cast'); } }
  else if (p.st === 'line') lineStep(p, dt);
  else if (p.st === 'fight') fightStep(p, mate, dt);
  else if (p.st === 'net') { const m = Math.min(50 + S.gear.net * 80, bed(B.x) - 18); B.nd = clamp(B.nd + I.y * 55 * dt, 14, m); p.x = WINCH * B.dir; p.dir = -B.dir; if (!B.net) p.st = 'walk'; }
  else if (p.st === 'suit') { walkMove(p, dt); if (!p.onb && p.x < 46) p.x = 46; }
  else if (p.st === 'jump' && !p.ck && (p.onb ? p.x * p.dir < DECK : p.x < 90)) { p.mv = 1; p.x += p.dir * 125 * dt; } // chạy ra mép
  else if (DIVT[p.st]) { p.mv = 0; if (p.st === 'jump') p.x += p.dir * 30 * dt / DIVT.jump; if ((p.ck += dt / DIVT[p.st]) >= 1) { const s = p.st; p.ck = 0; if (s === 'jump') act(p, ['', 'plunge']); else { p.st = { don: 'suit', climb: 'doff', doff: 'walk' }[s]; if (s === 'don') ev('msg', p.i, 'suit'); } } }
  else if (p.st === 'dive') { diveMove(p, dt); p.cdS -= dt; aimStep(p, C, dt);
    if (p.oxy < oxyMax() * .25) { if (!p.lo) { p.lo = 1; ev('msg', p.i, 'lowo'); ev('sfx', p.i, 'bite'); } } else if (p.oxy > oxyMax() * .5) p.lo = 0; p.hit = (p.hit || 0) - dt;
    if (p.y < 8) p.oxy = Math.min(oxyMax(), p.oxy + dt * 18); else p.oxy -= dt;
    for (let i = W.loot.length; i--;) { const l = W.loot[i]; if (Math.abs(l.x - p.x) < 14 && Math.abs(l.y - p.y) < 16) { W.loot.splice(i, 1); add(S.items, l.k); ev('item', p.i, l.k); } }
    if (p.oxy <= 0) surface(p, 0, 1); }
}
function lineStep(p, dt) {
  const B = W.boat, ax = absX(p) + p.hx, mxD = Math.min(GEAR.rod.v[S.gear.rod], bed(ax) - 5);
  p.lt += dt; if (p.fl > 0) { p.fl -= dt; return; }
  const v = Math.abs(p.in.y) > .25 ? p.in.y * 74 : p.lt < 1.6 ? 24 : 0; p.hy = clamp(p.hy + v * dt, 4, Math.max(6, mxD));
  if (Math.abs(p.in.x) > .4) p.hx = clamp(p.hx + p.in.x * 16 * dt, -260, 260);
  if (Math.abs(B.v) > 120) { ev('msg', p.i, 'fast'); return endLine(p); }
  const hy = p.hy, bt = ITEMS[S.bait].bait; let f = W.fish.find(f => f.i === p.tf);
  if (f && f.hk) f = null;
  if (p.bt > 0) { if (S.gear.rod >= 3 && f && p.bt < 1) return act(p, ['', 'hook']); p.bt -= dt; if (p.bt <= 0) { if (f) { f.tg = -1; f.scare = 3; } p.tf = 0; ev('msg', p.i, 'miss'); } return; }
  if (!f) { p.tf = 0; const rg = 50 + bt * 14; for (const q of W.fish) { if (q.tg >= 0 || q.scare > 0 || Math.abs(q.x - ax) > rg || Math.abs(q.y - hy) > rg * .7) continue; const rare = 1 / FISH[q.s].w; if (Math.random() < dt * WX[S.wx].bite * (S.gear.pet ? 1.2 : 1) * (bufOn('bite') ? 1.5 : 1) * (dayEv(S.day) === 'mua' ? 1.4 : 1) * (seaIs('guong') ? 1.25 : 1) * (W.E && W.E.k === 'dan' && Math.abs(W.E.x - ax) < 130 ? 2.5 : 1) * (.37 + Math.min(1.6, rare * bt * .45))) { q.tg = p.i; p.tf = q.i; break; } } }
  else { const mw = FISH[f.s].a.L / 2, d = Math.hypot(f.x + f.d * mw - ax, f.y - hy); if (d < 7) { p.bt = 1.25; f.x = ax - f.d * mw; f.y = hy; ev('bite', p.i); } }
}
/* Kéo cá: cột dọc có ô xanh, giữ nút thì ô lên, thả thì rơi. Ô trùm lên cá thì thanh đầy dần, đầy là bắt được.
   by: đáy ô xanh, fy: chỗ con cá (0 đáy, 1 đỉnh), cp: thanh bắt cá */
const STY = { luon: 'lượn đều', phong: 'hay phóng', chim: 'hay lặn đáy', noi: 'hay ngoi lên', quay: 'khó đoán' };
const styOf = F => F.r === 3 ? 'quay' : F.sp >= 44 ? 'phong' : F.sp <= 18 ? 'chim' : F.sch ? 'noi' : 'luon';
const fightR = p => clamp(FISH[p.fs].str / GEAR.rod.pw[S.gear.rod], .28, 3.2);
const fightBar = p => { const m = W.P[1 - p.i]; return clamp((.245 + .012 * S.gear.rod) * (1 + .05 * skN(S, 'cau')) * (m.on && m.as === 1 ? 1.15 : 1) / Math.pow(fightR(p), .12), .2, .5); };
function fightInit(p) { Object.assign(p, { ln0: p.ln, ft: 0, cp: .3, by: .08, bv: 0, fy: .2, fv: 0, fgt: .3, fgT: .7, sg: 0, sgt: 1.4 + Math.random(), sav: S.gear.rod >= 4 ? 1 : 0, pf: 1, ten: .3 }); }
function fightCalc(p, dt) { // trả về 1 bắt được, -1 sổng, 0 chưa xong
  const F = FISH[p.fs], m = W.P[1 - p.i], as = m.on && m.as === 1, r = fightR(p), d = clamp(.16 + .15 * r + .1 * F.r, .2, .8), bl = fightBar(p), sy = styOf(F), rn = Math.random; p.ft += dt;
  p.sgt -= dt; if (p.sgt <= 0) { p.sg = p.sg ? 0 : 1; p.sgt = p.sg ? .5 + d * .6 : (1.6 + Math.random() * 1.8) * (S.gear.rod >= 6 ? 2.2 : 1); if (p.sg) { p.fgT = 0; ev('sfx', p.i, 'surge'); } }
  // mỗi kiểu cá chọn chỗ bơi tới khác nhau
  if (sy === 'luon' && !p.sg) p.fgt = .5 + (.22 + .2 * d) * Math.sin(p.ft * lerp(.9, 1.6, d) - .9) + .08 * Math.sin(p.ft * 3.1);
  else if ((p.fgT -= dt) <= 0) { p.fgT = lerp(1.6, .8, d) * (.6 + rn() * .8) * (sy === 'phong' ? 1.35 : 1); const hop = (rn() < (p.fy < .35 ? .95 : p.fy > .7 ? .12 : .5) ? 1 : -1) * (.3 + .7 * rn()) * lerp(.35, .9, d);
    p.fgt = clamp(sy === 'chim' ? (p.fgt < .4 && rn() < .55 ? .5 + rn() * .35 : .12 + rn() * .45) : sy === 'noi' ? (p.fgt > .6 && rn() < .4 ? .2 + rn() * .3 : .48 + rn() * .44) : p.fy + hop * (sy === 'phong' ? 1.3 : 1), sy === 'phong' ? .22 : .06, .97); }
  const vm = lerp(.26, .68, d) * (p.sg ? 1.45 : 1) * (sy === 'phong' ? 1.25 : 1); p.fv += (clamp((p.fgt - p.fy) * 4, -vm, vm) - p.fv) * Math.min(1, dt * 6); p.fy = clamp(p.fy + p.fv * dt, .02, .98);
  const on = () => p.fy > p.by - .02 && p.fy < p.by + bl + .02;
  p.bv = clamp(p.bv + (p.in.a ? 1.75 : -1.75) * (on() ? .65 : 1) * dt, -1.2, 1.2); p.by += p.bv * dt; if (p.by < 0) { p.by = 0; p.bv = p.bv < -.25 ? -p.bv * .4 : 0; } if (p.by > 1 - bl) { p.by = 1 - bl; p.bv = 0; }
  if (on()) p.cp += dt * .28 * (as ? 1.5 : 1) / Math.pow(r, .5) * clamp(Math.sqrt(130 / p.ln0), .7, 1.4); else if (p.ft > 1.2) { p.cp -= dt * .125 * (as ? .6 : 1); p.pf = 0; }
  p.ten = p.cp < .16 ? .9 : .3; if (p.cp >= 1) return 1;
  if (p.cp <= 0) { if (p.sav) { p.sav = 0; p.cp = .3; ev('msg', p.i, 'saved'); } else return -1; } return 0;
}
function fightStep(p, mate, dt) {
  // Khách online tự tính cột kéo cá trên máy mình cho khỏi trễ, chủ phòng chỉ nhận kết quả
  const as = mate.on && mate.as === 1, far = mode === 'host' && p.i === 1, q = far && Net.gf && Net.gf[0] === p.tf ? Net.gf : null; let res = 0;
  if (q) { [, p.cp, p.by, p.fy, res, p.pf] = q; p.ten = p.cp < .16 ? .9 : .3; } else if (far && p.ft < 2) p.ft += dt; else res = fightCalc(p, dt);
  const L = p.cp > .3 ? lerp(p.ln0, 36, (p.cp - .3) / .7) : p.ln0 * (1 + (.3 - p.cp) * .4); p.ln += (L - p.ln) * Math.min(1, dt * 5); const wob = Math.sin(W.t * 7) * (p.sg ? 9 : 3);
  p.hx = Math.cos(p.an) * p.ln + wob; p.hy = Math.max(3, Math.sin(p.an) * p.ln - 34); const mb = bed(absX(p) + p.hx) - 6; if (p.hy > mb) p.hy = mb;
  const f = W.fish.find(f => f.i === p.tf); if (f) { f.x = absX(p) + p.hx; f.y = p.hy; f.d = p.hx > 0 ? 1 : -1; }
  if (res < 0) { ev('snap', p.i); return endLine(p); }
  if (res > 0) { const s = p.fs, pf = p.pf; W.fish = W.fish.filter(q => q !== f); endLine(p); if (gain(s, p.i, 'caught')) { if (as) add(S.stats, 'coop'); if (pf) { addXp(6); ev('msg', p.i, 'perf'); } } if (S.gear.rod >= 2 && Math.random() < .2) gain(s, p.i, 'caught'); }
}
/* ---------- Đàn cá ---------- */
function stepFish(dt) {
  const B = W.boat, foc = [B.x]; for (const p of W.P) if (p.on && p.st === 'dive') foc.push(p.x);
  W.gen -= dt; const lampOn = S.gear.lamp && isNight();
  const dan = W.E && W.E.k === 'dan' && Math.abs(W.E.x - B.x) < 300; if (W.gen <= 0 && W.fish.length < (dan ? 44 : seaIs('rong') ? 46 : 34)) { W.gen = dan ? .1 : seaIs('rong') ? .13 : .22; const c = foc[Math.random() * foc.length | 0], x = dan && Math.random() < .7 ? W.E.x + (Math.random() - .5) * 200 : c + (Math.random() < .5 ? -1 : 1) * (W.t < 3 ? Math.random() * 300 : 150 + Math.random() * 260);
    if (x > 150 && x < WORLD_END + 50) { const loe = W.E && W.E.k === 'loe' && Math.abs(W.E.x - x) < 230, z0 = zoneAt(x), z = seaIs('sau') && z0 < 7 && Math.random() < .2 ? z0 + 1 : z0, bd = bed(x), n = isNight(), c2 = FISH.filter(f => !f.trap && f.z.includes(z) && f.d[0] < bd - 10 && (!f.night || n) && (!f.wx || f.wx === S.wx)); if (c2.length) { const f = n && dayEv(S.day) === 'tra' && Math.random() < .5 ? c2.reduce((a, b) => b.w < a.w || (b.w === a.w && Math.random() < .5) ? b : a) : (loe || (n && seaIs('hoa'))) && Math.random() < .6 ? pick(c2, .25) : S.gear.rod >= 5 || bufOn('luck') ? pick(c2, .6) : pick(c2), y = clamp(lerp(f.d[0], f.d[1], Math.random()), 8, bd - 9), d = Math.random() < .5 ? -1 : 1, k = 1 + (f.sch ? Math.random() * f.sch | 0 : 0); for (let i = 0; i < k; i++) W.fish.push({ i: W.fid++, s: f.i, x: x + i * -d * f.a.L * .9, y: clamp(y + (Math.random() - .5) * 26, 8, bd - 9), d, by: y, hp: f.sz, t: Math.random() * 9, tg: -1, scare: 0, hk: 0 }); } } }
  for (let i = W.fish.length; i--;) { const f = W.fish[i], F = FISH[f.s]; f.t += dt; if (f.scare > 0) f.scare -= dt; if (f.hk) continue;
    if (!foc.some(c => Math.abs(c - f.x) < 460)) { W.fish.splice(i, 1); continue; }
    let vx = f.d * F.sp * (.7 + .3 * Math.sin(f.t)), vy = Math.sin(f.t * 1.3 + f.i) * 5 + (f.by - f.y) * .2;
    if (f.tg >= 0) { const p = W.P[f.tg]; if (p.st !== 'line' || p.tf !== f.i) f.tg = -1; else if (p.bt > 0) { vx = vy = 0; f.x = absX(p) + p.hx - f.d * F.a.L / 2; f.y = p.hy; } else { const tx = absX(p) + p.hx, dx = tx - f.x; if (Math.abs(dx) > F.a.L / 2) f.d = Math.sign(dx); const gx = tx - f.d * F.a.L / 2 - f.x, gy = p.hy - f.y, m = Math.hypot(gx, gy) || 1, s = Math.max(30, F.sp * 1.1); vx = gx / m * s; vy = gy / m * s; } }
    else if (lampOn && F.sz < 4 && Math.abs(f.x - B.x) > 90 && Math.random() < dt * .8) f.d = Math.sign(B.x - f.x);
    else if (Math.random() < dt * .06) f.d *= -1;
    for (const p of W.P) if (p.on && p.st === 'dive') { const dx = f.x - p.x, dy = f.y - p.y, m = Math.hypot(dx, dy) || 1; if (F.haz) { if (m < 150 && !(f.scare > 0)) { f.d = -Math.sign(dx) || 1; vx = -dx / m * 66; vy = -dy / m * 66; if (m < 26 && p.hit <= 0) { p.oxy -= 12; p.hit = 1.5; p.vx = -dx / m * 260; f.scare = 3; ev('hurt', p.i); } } } else if (m < 46) { f.d = Math.sign(dx) || f.d; vx = dx / m * F.sp * 1.7; vy = dy / m * F.sp * .8; f.by = f.y; } }
    if (f.scare > 0 && f.tg < 0) vx *= 1.8;
    f.x += vx * dt; f.y = clamp(f.y + vy * dt, 6, Math.max(8, bed(f.x) - 7)); if (f.x < 150) f.d = 1;
    if (B.net && Math.abs(B.v) > 10 && B.nc.length < GEAR.net.v[S.gear.net] && !(f.tg >= 0) && F.sz <= S.gear.net + 1) { const nx = B.x - B.dir * 104; if (Math.abs(f.x - nx) < 16 && Math.abs(f.y - B.nd) < 17 + S.gear.net * 7) { W.fish.splice(i, 1); B.nc.push(f.s); ev('sfx', -1, 'blip'); } } }
  for (let i = W.sp.length; i--;) { const s = W.sp[i]; s.t -= dt; s.x += s.vx * dt; s.y += s.vy * dt; let dead = s.t <= 0; const j = W.fish.findIndex(f => { const a = FISH[f.s].a; return !f.hk && Math.abs(f.x - s.x) < a.L / 2 + 4 && Math.abs(f.y - s.y) < a.H / 2 + 5; });
    if (j >= 0) { const f = W.fish[j], p = W.P[s.o]; dead = 1; f.hp -= GEAR.spear.v[S.gear.spear] + (s.pw || 0); f.scare = 2; ev('hit', s.o, Math.round(f.x), Math.round(f.y)); if (f.hp <= 0) { W.fish.splice(j, 1); if (holdN() + p.bg.length >= capN()) ev('full', s.o); else { p.bg.push(f.s); p.bag = p.bg.length; } } } if (dead) W.sp.splice(i, 1); }
}
function stepBoat(dt) {
  const B = W.boat, helm = W.P.some(p => p.on && p.st === 'helm' && Math.abs(p.in.x) > .25); if (B.bst > 0) B.bst -= dt; if (B.auto && !helm) B.v += (B.auto * speedMax(B.auto) * .7 - B.v) * dt; else if (!helm) B.v *= Math.pow(.14, dt); if (W.E && W.E.k === 'kra') B.v = 0; if (S.fuel > 0 && (helm || B.auto)) S.fuel = Math.max(0, S.fuel - Math.abs(B.v) * dt * .013 * (1 - .08 * skN(S, 'lai'))); if (docked()) S.fuel = Math.min(fuelMax(), S.fuel + dt * 60); B.x += B.v * dt;
  const mx = S.gear.hull >= ZONES.length - 1 ? WORLD_END - 40 : ZONES[S.gear.hull].x1 - 40; if (B.x > mx) { B.x = mx; if (B.v > 14) ev('gate', -1, zoneAt(mx + 60)); B.v = 0; B.auto = 0; } if (B.x < DOCK) { B.x = DOCK; B.v = 0; B.auto = 0; }
  if (B.net) { const m = bed(B.x - B.dir * 104) - 16; if (B.nd > m) B.nd = Math.max(12, m); }
}
/* ---------- Nhà hàng ---------- */
const menuList = () => FISH.filter(f => (S.fish[f.id] || S.por[f.id]) && !S.off[f.id]);
function openRest(p) { if (!menuList().length) return ev('msg', p.i, 'nomenu'); W.R = { on: 1, t: 85, c: [], pass: [], nx: .5, got: 0, n: 0, ch: 0 }; S.svc = S.day; ev('open', -1); }
function stepRest(dt) {
  const Q = W.R; if (!Q.on) return; Q.t -= dt; Q.nx -= dt; const seats = GEAR.seat.v[S.gear.seat];
  if (Q.t > 0 && Q.nx <= 0 && Q.c.length < seats) { const fr = [...Array(seats).keys()].filter(s => !Q.c.some(c => c.s === s)), m = menuList(), tea = Math.random() < (S.wx === 'heat' ? .5 : .28) || !m.length; let d = 'tra';
    if (!tea) { d = m[Math.random() * m.length | 0].id; if (S.por[d]) add(S.por, d, -1); else { add(S.fish, d, -1); if (FI[d].sz > 1) add(S.por, d, FI[d].sz - 1); } }
    Q.c.push({ s: fr[Math.random() * fr.length | 0], d, p: 40, c: 0, st: 1, t: 0, l: Math.random() * 40 | 0 }); if (Math.random() < (dayEv(S.day) === 'khach' ? .16 : .07) && d !== 'tra' && !Q.c.some(c => c.v)) { Q.c[Q.c.length - 1].v = 1; Q.c[Q.c.length - 1].p = 30; ev('vip', -1); } Q.nx = 7.5 / (1 + S.gear.seat * .55) / (dayEv(S.day) === 'den' ? 1.5 : dayEv(S.day) === 'khach' ? 1.35 : 1) * (S.wx === 'storm' ? 1.3 : 1) * (.6 + Math.random() * .7); }
  for (let i = Q.c.length; i--;) { const c = Q.c[i]; if (c.st === 1) { c.p -= dt; if (c.p <= 0) { Q.c.splice(i, 1); if (c.d !== 'tra') { add(S.por, c.d); if (c.c) { const j = Q.pass.indexOf(c.d); if (j >= 0 && !Q.c.some(o => o.c && o.d === c.d && o.st === 1)) Q.pass.splice(j, 1); } } ev('sfx', -1, 'sad'); } } else if ((c.t -= dt) <= 0) Q.c.splice(i, 1); }
  if (!Q.fire && Q.t > 15 && Q.t < 65 && !Q.fd && Math.random() < dt * .02) { Q.fire = 1; Q.fd = 1; ev('fire', -1); }
  if (S.gear.chef && !Q.fire && Q.pass.length < 4) { const t = Q.c.find(c => c.c === 0 && c.st === 1 && c.d !== 'tra'); if (t) { Q.ch += dt / (GEAR.kit.v[S.gear.kit] * 2.2); if (Q.ch >= 1) { Q.ch = 0; t.c = 1; Q.pass.push(t.d); ev('sfx', -1, 'ding'); } } else Q.ch = 0; }
  if (Q.t <= 0 && !Q.c.length) { Q.on = 0; Q.pass = []; for (const p of W.P) p.hand = ''; S.time = Math.max(S.time, 21); ev('close', -1, Q.got, Q.n); save(); }
}
function newDay(faint, at) {
  if (at !== undefined) S.home = at; endDay();
  if (W.boat.net) haul(-1); for (const p of W.P) if (p.bg && p.bg.length) surface(p, 1);
  const was = W.P.map(p => p.on); S.day++; S.time = 6.5; for (const t of S.traps) t.t = 0; if (S.wx === 'storm') nextWx(); S.fuel = fuelMax(); S.dkg = 0; S.cup = 0; S.od = [S.day, 0, 0, 0]; const e = W.ev; resetWorld(); W.ev = e; W.P.forEach((p, i) => p.on = was[i]); ev('day', -1, S.day, faint ? 1 : 0); save();
}
function sim(dt) {
  W.t += dt; const on = W.P.filter(p => p.on);
  if (!W.R.on) { S.time += dt / 27; for (const t of S.traps) if (t.t > 0) t.t -= dt / 27; } else S.time = Math.min(21, S.time + dt / 40);
  for (const p of on) stepP(p, dt);
  stepBoat(dt); stepSea(dt); stepFish(dt); stepRest(dt);
  if (on.length && on.every(p => p.rdy)) newDay(0, 0); else if (S.time >= 26) newDay(1);
  const q = QUESTS[S.q]; if (q && q.v(S) >= q.m) { S.q++; S.coins += q.r; addXp(30 + S.q * 15); ev('quest', -1, S.q - 1); }
  for (const a of ACH) if (!S.ach[a.id] && cnt(S, a.id) >= a.m) { S.ach[a.id] = 1; S.coins += a.r; addXp(50); ev('ach', -1, a.id); }
  for (const p of W.P) p.in.pa = p.in.pb = 0;
}
/* ---------- Lệnh từ bảng mua bán ---------- */
const CMD = {
  ...SEACMD,
  sell(id, n) { const f = FI[id], h = f && S.fish[id] || 0; n = Math.min(h, n | 0); if (n <= 0) return; const v = priceOf(S, f) * n; add(S.fish, id, -n); S.coins += v; add(S.stats, 'sold', n); add(S.stats, 'earn', v); ev('sold', -1, v); },
  sellAll() { let v = 0, n = 0; for (const id in S.fish) { v += priceOf(S, FI[id]) * S.fish[id]; n += S.fish[id]; } if (!n) return; S.fish = {}; S.coins += v; add(S.stats, 'sold', n); add(S.stats, 'earn', v); ev('sold', -1, v); },
  sellItem(id) { const it = ITEMS[id], n = S.items[id]; if (!it || !it.sell || !n) return; delete S.items[id]; S.coins += it.sell * n; ev('sold', -1, it.sell * n); },
  up(k) { const G = GEAR[k]; if (!G || !(k in S.gear)) return; const l = S.gear[k] + 1; if (l >= G.c.length || S.coins < G.c[l] || S.coins !== S.coins) return; if (G.g === 'rest' && k !== 'rest' && !S.gear.rest) return; S.coins -= G.c[l]; S.gear[k] = l; if (k === 'dive') makeLoot(); ev('up', -1, k, l); },
  buy(id, n) { const it = ITEMS[id]; n = clamp(n | 0, 1, 10); if (!it || !it.buy || S.coins < it.buy * n) return; S.coins -= it.buy * n; add(S.items, id, n); ev('sfx', -1, 'coin'); },
  bait(id) { if (ITEMS[id] && ITEMS[id].bait && (id === 'giun' || S.items[id])) S.bait = id; },
  menu(id) { if (FI[id]) S.off[id] ? delete S.off[id] : S.off[id] = 1; },
};
