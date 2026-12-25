// Hình ảnh cho thời tiết, sự kiện, vùng biển xa và máy dò cá. Được gọi từ render.js.
const BGS = { a: () => [[KA[0], 0], [KA[1], 1], [KA[2], 2]], b: () => [[KA[0], 0]] };
const bgC = {}; let bgQ = [];
const bgDef = {
  c: () => [[KA[0], 0], [karst(77, 720, 122, 5, ['#6a5460', '#54424e', '#40323e', '#30262f'], ['#5a3a40', '#ff7a2a', '#46323c', '#38282f']), 1], [karst(91, 900, 150, 4, ['#5c4450', '#443440', '#32262f', '#241c24'], ['#4a2f36', '#38262c', '#ff8a2a', '#2c1f26']), 2]],
  d: () => [[karst(21, 640, 66, 11, ['#dceef6', '#c4deec', '#a8cce0', '#94bcd4'], ['#ffffff', '#eef8fc', '#dceef8']), 0], [karst(33, 720, 100, 7, ['#eaf6fc', '#bcdcec', '#8fbcd8', '#6a9cc0'], ['#ffffff', '#f4fbff', '#d8ecf8']), 1], [karst(58, 900, 126, 5, ['#f4fbff', '#c0e0f0', '#84b4d4', '#5a8cb4'], ['#ffffff', '#ffffff', '#e0f2fc']), 2]],
  e: () => [[karst(12, 640, 60, 15, ['#7a8c8a', '#6a7c7c', '#5c6c70', '#506064'], ['#6a8078', '#5c7068', '#506460']), 0], [karst(66, 720, 104, 12, ['#5c6864', '#48544f', '#38433f', '#2c3634'], ['#4c5c48', '#3f4e40', '#344238']), 1], [karst(83, 900, 150, 9, ['#4a524e', '#383f3c', '#2a302e', '#1f2524'], ['#3f4c3a', '#324030', '#283428']), 2]],
  f: () => [[karst(29, 640, 70, 10, ['#a8d8d4', '#90c8c8', '#7cb4bc', '#6ca4b0'], ['#ffe8a8', '#c8e0b8', '#a0d0b8']), 0], [karst(44, 720, 118, 8, ['#f4e0a8', '#d8bc80', '#a8946c', '#7c7460'], ['#ffd860', '#7fd0a4', '#4fa88c']), 1], [karst(95, 900, 160, 6, ['#fff0b8', '#e4c480', '#ac8c60', '#746050'], ['#8fe8b8', '#ffdc6a', '#4fb090', '#2f8070']), 2]] };
const BGZ = ['a', 'a', 'b', 'b', 'c', 'd', 'e', 'f'];
const bgOf = k => k === 'a' || k === 'b' ? BGS[k]() : bgC[k] || (bgC[k] = bgDef[k]());
function bgSets(x) { const z = zoneAt(x), k = BGZ[z], nx = BGZ[Math.min(7, z + 1)], t = clamp((x - ZONES[z].x1 + 420) / 420, 0, 1); if (nx !== k && x > ZONES[z].x1 - 900) { if (t > 0) return t < 1 ? [[bgOf(nx), t], [bgOf(k), 1 - t]] : [[bgOf(nx), 1]]; if (!bgC[nx] && !'ab'.includes(nx)) bgOf(nx); } return [[bgOf(k), 1]]; }
const DC = CL.map(c => { const o = mk(c.width, c.height), q = o.getContext('2d'); q.drawImage(c, 0, 0); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = .82; R(q, '#46526a', 0, 0, o.width, o.height); q.globalAlpha = .3; R(q, '#2a3248', 0, 20, o.width, 30); return o; });
const RB = (() => { const o = mk(300, 150), q = o.getContext('2d'), C = ['#ff5a5a', '#ffa03c', '#ffe45a', '#6ae07a', '#5ab8ff', '#a07aff']; for (let y = 0; y < 150; y++) for (let x = 0; x < 300; x++) { const d = 146 - Math.hypot(x - 150, y - 150); if (d >= 0 && d < 18) R(q, C[d / 3 | 0], x, y); } return o; })();
let bolts = [], fw = [];
/* ---------- Cập nhật hiệu ứng ---------- */
function fxTick(dt) {
  const X = mode === 'menu' ? WX.sun : WX[S.wx] || WX.sun, k = Math.min(1, dt * .9), to = (n, v) => VS[n] += (v - VS[n]) * k;
  to('dark', X.dark); to('wave', seaIs('guong') && S.wx !== 'storm' ? X.wave - .3 : X.wave); to('rain', S.wx === 'storm' ? 1 : S.wx === 'rain' ? .55 : 0); to('fog', S.wx === 'fog' ? 1 : 0); to('heat', S.wx === 'heat' ? 1 : 0); VS.flash = Math.max(0, VS.flash - dt * 3); VS.rb = Math.max(0, VS.rb - dt / 45);
  for (let i = bolts.length; i--;) if ((bolts[i].t -= dt) < 0) bolts.splice(i, 1);
  for (let i = fw.length; i--;) { const q = fw[i]; q.t -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 22 * dt; if (q.t < 0) fw.splice(i, 1); }
  if (mode !== 'menu' && dayEv(S.day) === 'den' && isNight() && W.boat.x < 900 && Math.random() < dt * .9) { const x = Math.random(), y = .1 + Math.random() * .4, c = ['#ff6a8c', '#ffd84a', '#7affc4', '#8ac8ff', '#ff9a4a'][Math.random() * 5 | 0]; for (let i = 0; i < 34; i++) { const a = i / 34 * 6.28, s = 16 + (i % 3) * 13; fw.push({ fx: x, fy: y, x: 0, y: 0, vx: Math.cos(a) * s, vy: Math.sin(a) * s, t: 1 + Math.random() * .6, c }); } }
}
/* ---------- Trời ---------- */
function fxSky(vw, hz, tm, n, h, cx) {
  const z = zoneAt(cx);
  if (n && (z === 5 || z === 6)) { const st = GQ.lv ? 6 : 3; for (let x = 0; x < vw; x += st) { const y = hz - 120 + Math.sin(x / 38 + tm * .3) * 18 + Math.sin(x / 13 - tm * .5) * 6, l = 50 + Math.sin(x / 21 + tm * .7) * 22; g.globalAlpha = .2; R(g, z === 5 ? '#5affb0' : '#b05aff', x, y, st, l); g.globalAlpha = .13; R(g, '#8a7aff', x, y - 20, st, l); } g.globalAlpha = 1; }
  if (VS.heat > .05) { g.globalAlpha = .2 * VS.heat; g.drawImage(glow('#ffb04a'), vw * .5 - 170, hz - 250, 340, 340); g.globalAlpha = 1; }
  if (VS.rb > 0 && !n) { g.globalAlpha = Math.min(.5, VS.rb * 2); g.drawImage(RB, vw * .56 - 150 | 0, hz - 128); g.globalAlpha = 1; }
  if (VS.dark > .08) for (let i = 0; i < 12; i++) { const c = DC[i % 4], w = vw + 260, x = ((i * 97 + tm * (7 + i % 4 * 3) - cx * .05) % w + w) % w - 140; g.globalAlpha = Math.min(.95, VS.dark * 1.15); g.drawImage(c, x | 0, hz - 104 - hash(i, 13) * 120 | 0); } g.globalAlpha = 1;
  for (const b of bolts) if (b.k === 'far') zap(b.x * vw, hz - 150, b.x * vw + 14, hz, b.x * 99, '#e8f0ff');
  for (const q of fw) { g.globalAlpha = Math.min(1, q.t * 1.5); R(g, q.c, q.fx * vw + q.x, hz * q.fy + q.y, 2, 2); } g.globalAlpha = 1;
}
function zap(x0, y0, x1, y1, seed, c) { let x = x0, y = y0; const n = 11; for (let i = 1; i <= n; i++) { const nx = lerp(x0, x1, i / n) + (i < n ? (hash(seed * 7 | 0, i) - .5) * 34 : 0), ny = lerp(y0, y1, i / n); pline(g, x, y, nx, ny, c); pline(g, x + 1, y, nx + 1, ny, '#fff'); if (i % 4 === 2) pline(g, nx, ny, nx + (hash(i, seed | 0) - .5) * 60, ny + 24, c); x = nx; y = ny; } }
/* ---------- Dưới nước ---------- */
const WHALE = { a: { L: 126, H: 40, b: '#24466c', s: '#47759c', u: '#dce8ee', f: '#2f5880', c: '#a8c4d4', pat: 'spot', dors: 'none', nose: 1 } }, whC = {};
const whale = (f, d) => { const k = f + (d < 0 ? 'l' : ''); if (!whC[k]) { const s = fishFrame(WHALE, f * Math.PI / 2); whC[k] = d < 0 ? flip(s) : s; } return whC[k]; };
function fxUnder(X, Y, vw, vh, sf, tm) {
  const E = W.E; if (S.tm) { const x = S.tm - X, y = bed(S.tm) - 4 - Y; if (x > -40 && x < vw + 40) { if (y < vh + 20) { R(g, '#5a3420', x - 11, y - 10, 22, 13); R(g, '#a8683a', x - 10, y - 9, 20, 11); R(g, '#ffd24a', x - 10, y - 5, 20, 2); R(g, '#ffd24a', x - 2, y - 6, 4, 5); LI.push([x, y - 4, 60, '#ffd86a']); } TX.push({ s: 'X', x: VX + x, y: VY + sf - 8 + Math.sin(tm * 3) * 2, c: '#ff5a4a', z: 1.7 }); } }
  if (E && E.k === 'voi') { const x = E.x - X, y = 34 + Math.sin(tm * .7) * 7 - Y, s = whale((tm * 1.6 | 0) & 3, E.v < 0 ? -1 : 1); if (x > -120 && x < vw + 120) g.drawImage(s, x - s.width / 2 | 0, y - s.height / 2 | 0); }
  if (E && E.k === 'kra') { const s = fishS(FI.mkl.i, (tm * 4 | 0) & 3, 1), x = W.boat.x - X, y = 70 - Y; g.save(); g.translate(x | 0, y + Math.sin(tm) * 4 | 0); g.rotate(-Math.PI / 2); g.drawImage(s, -s.width * .8 | 0, -s.height | 0, s.width * 2, s.height * 2); g.restore(); LI.push([x, y, 110, '#ff6a5a']); }
}
/* ---------- Trên thuyền ---------- */
function fxDeck(bx, by, tm) {
  if (S.gear.pet) { const d = W.boat.dir, x = bx - 6 * d, y = by - 9, w = Math.sin(tm * 3) > 0 ? 1 : 0; R(g, '#17142a', x - 5, y - 8, 11, 8); R(g, '#2a2634', x - 4, y - 7, 9, 7); R(g, '#2a2634', x + 1, y - 12, 7, 6); R(g, '#2a2634', x + 1, y - 14, 2, 3); R(g, '#2a2634', x + 6, y - 14, 2, 3); R(g, '#ffe04a', x + 3, y - 10, 1, 2); R(g, '#ffe04a', x + 6, y - 10, 1, 2); R(g, '#2a2634', x - 7, y - 11 + w, 2, 7); }
  if (S.gear.pet > 1) { const x = bx + 2 - W.boat.dir * 24, y = by - 9, w = Math.sin(tm * 12) > 0 ? 1 : 0; R(g, '#5a3a1c', x - 7, y - 10, 15, 10); R(g, '#d8983c', x - 6, y - 9, 12, 6); R(g, '#d8983c', x + 2, y - 15, 8, 8); R(g, '#a8702c', x + 1, y - 15, 3, 6); R(g, '#fff0d0', x + 7, y - 11, 4, 3); R(g, '#111', x + 9, y - 12, 2, 1); R(g, '#111', x + 6, y - 13, 1, 2); R(g, '#d8983c', x - 6, y - 3, 3, 3); R(g, '#d8983c', x + 3, y - 3, 3, 3); R(g, '#d8983c', x - 9, y - 12 + w, 3, 4); }
}
function fxHull(bx, by, sf, tm, vx, vy) {
  const B = W.boat; if (W.E && W.E.k === 'bos') hazDraw(W.E, bx, by, tm); for (const p of W.P) if (p.on && p.onb) stunDraw(p, bx + p.x, by - 9, tm);
  for (const l of B.lk) { const x = bx + l.x, y = by - 10; for (let i = 0; i < 9; i++) { const t = (tm * 1.6 + i / 9) % 1; R(g, i % 2 ? '#dff8ff' : '#6fc8f0', x + Math.sin(i * 3) * t * 9, y - Math.sin(t * Math.PI) * 17, 2, 2); } R(g, '#17142a', x - 5, y - 1, 11, 4); R(g, '#2f8fc0', x - 4, y, 9, 2); if (l.t > 0) bar(x - 9, y - 26, 18, l.t, '#5fe07a', 2); else if (Math.sin(tm * 8) > 0) TX.push({ s: '!', x: vx + x, y: vy + y - 25, c: '#ff8a6a', z: 1.4 }); }
  if (B.wtr > 1) { bar(bx - 40, by + 24, 80, B.wtr / 100, B.wtr > 60 ? '#ff5a4a' : '#5fb8ff', 5); TX.push({ s: B.wtr > 60 ? 'Sắp chìm! Vá thuyền mau!' : 'Nước vào thuyền', x: vx + bx, y: vy + by + 37, c: B.wtr > 60 ? '#ff9a7a' : '#c8e8ff' }); }
  if (B.bst > 0) for (let i = 0; i < 6; i++) R(g, i % 2 ? '#ffd84a' : '#ff7a2a', bx - B.dir * (74 + i * 4 + Math.random() * 6), by - 4 + Math.random() * 7, 6, 2);
  if (B.auto) TX.push({ s: 'Tự lái', x: vx + bx + B.dir * 30, y: vy + by - 68, c: '#8ff5e0' });
  if (W.E && W.E.k === 'kra') W.E.tn.forEach((h, i) => { if (h <= 0) return; const x0 = bx + TENT[i], L = 64; for (let j = 0; j < L; j++) { const t = j / L, x = x0 + Math.sin(tm * 2.4 + i * 1.7 + t * 4) * t * 17 + (i < 2 ? -1 : 1) * Math.sin(t * 3) * 4, w = 9 * (1 - t * .75); R(g, '#3a1020', x - w / 2 - 1, by + 18 - j, w + 2, 1); R(g, j % 7 < 5 ? '#c43a48' : '#a02a3c', x - w / 2, by + 18 - j, w, 1); R(g, '#ff8a7a', x - w / 2, by + 18 - j, Math.max(1, w * .3), 1); if (j % 6 === 0) R(g, '#ffd0c0', x + w * .1, by + 18 - j, 2, 2); } bar(x0 - 9, by - 52, 18, h / 4.4, '#ff5a6a', 2); });
}
/* ---------- Sự kiện ---------- */
const outC = {};
function outpost(i) {
  if (outC[i]) return outC[i]; const c = mk(140, 110), q = c.getContext('2d'), Y = 92, P = [['#e6c896', '#b8925e', '#5fae5a', '#3f8450'], ['#7fb0c0', '#527f94', '#d8743c', '#a4502a'], ['#8a6a64', '#5c4444', '#c43f28', '#8a2a20'], ['#eef6fa', '#b0ccdc', '#4a90c0', '#2f6890'], ['#8a9088', '#5c645e', '#3c4a48', '#28322f'], ['#fff0c0', '#d8b878', '#1fb0a0', '#127a74']][i];
  R(q, '#5a3c28', 6, Y - 6, 128, 7); for (let k = 0; k < 16; k++) { R(q, k % 2 ? '#b07a48' : '#9c6a3c', 6 + k * 8, Y - 8, 8, 5); } for (let k = 0; k < 6; k++) { R(q, '#3a6a9c', 12 + k * 22, Y, 13, 9); R(q, '#6fa8d8', 12 + k * 22, Y, 13, 3); }
  if (i === 4) { for (let k = 0; k < 62; k++) { const w = 26 - k * .16; R(q, (k / 11 | 0) % 2 ? '#d8dcd4' : '#a83a34', 70 - w / 2, Y - 8 - k, w, 1); R(q, '#00000030', 70 - w / 2, Y - 8 - k, w * .3, 1); } R(q, '#2c3634', 55, Y - 74, 30, 4); R(q, '#ffe88a', 60, Y - 86, 20, 12); R(q, '#fffbe0', 65, Y - 84, 10, 8); R(q, '#2c3634', 57, Y - 90, 26, 4); R(q, '#4a2c22', 64, Y - 26, 11, 18); }
  else { R(q, P[0], 36, Y - 48, 68, 40); R(q, P[1], 36, Y - 48, 8, 40); for (let k = 0; k < 40; k += 6) R(q, mix(P[0], P[1], .5), 36, Y - 48 + k, 68, 1); for (let r = 0; r < 24; r++) { const e = r / 24, a = 26 + (1 - e) * 18; for (let x = a; x < 140 - a; x++) R(q, (x + (r >> 2) * 3) % 6 ? P[2] : P[3], x, Y - 70 + r - Math.round((Math.abs(x / 70 - 1) * 1.6) ** 4 * 4 * e), 1, 1); } R(q, '#4a2c22', 60, Y - 34, 18, 26); R(q, '#7a4a30', 61, Y - 33, 16, 25); for (const x of [44, 84]) { R(q, '#4a2c22', x, Y - 36, 13, 13); R(q, '#ffd98a', x + 1, Y - 35, 11, 11); } }
  R(q, '#6a4630', 14, Y - 50, 3, 44); R(q, '#e8402f', 10, Y - 50, 11, 11); R(q, '#ffb0a0', 13, Y - 50, 4, 11); R(q, '#6a4630', 122, Y - 60, 3, 54); R(q, ['#ffd84a', '#ff8a5a', '#ff5a2a', '#8fe0ff', '#9affd8', '#7affe0'][i], 108, Y - 60, 14, 10); R(q, '#c43a30', 112, Y - 20, 10, 12); R(q, '#ff7a5a', 112, Y - 20, 10, 2);
  return outC[i] = outline(c, '#17142a');
}
const crateS = (() => { const c = mk(16, 14), q = c.getContext('2d'); R(q, '#7a4a28', 0, 0, 16, 14); R(q, '#c08a50', 1, 1, 14, 12); R(q, '#e8b878', 1, 1, 14, 2); pline(q, 2, 11, 13, 3, '#7a4a28'); R(q, '#7a4a28', 1, 7, 14, 1); return outline(c, '#17142a'); })();
function fxEvents(X, Y, vx, vy, vw, vh, sf, tm) {
  const wv = x => Math.sin(tm * 1.8 + x * .05) * 2 * (1 + VS.wave), E = W.E; gSea(X, vx, vy, vw, vh, sf, tm, wv);
  POSTS.forEach((p, i) => { const x = p.x + 128 - X; if (x < -90 || x > vw + 90) return; const o = outpost(i); g.drawImage(o, x - 71 | 0, sf - 92 + wv(p.x) * .4 | 0); TX.push({ s: p.n, x: vx + x, y: vy + sf - 100, c: '#fff6e0' }); LI.push([x - 55, sf - 44, 50, '#ff9a5a'], [x, sf - 40, 60, '#ffd894']); if (i === 4) LI.push([x, sf - 80, 150, '#fff0b0']); });
  if (E) {
    const x = E.x - X, vis = x > -170 && x < vw + 170;
    if (E.k === 'thu') for (const l of E.l) { const y = sf - 8 + wv(l); g.drawImage(crateS, l - X - 9 | 0, y | 0); R(g, '#f0ffff', l - X - 11, sf + 1, 22, 1); }
    if (E.k === 'sao') { const lx = E.l[0] - X; if (E.t > 63) { const t = (65 - E.t) / 2, px = lx - 260 * (1 - t), py = sf - 260 * (1 - t); for (let i = 0; i < 26; i++) { g.globalAlpha = 1 - i / 26; R(g, i < 6 ? '#fff' : '#ffd84a', px - i * 4, py - i * 4, 4, 4); } g.globalAlpha = 1; LI.push([px, py, 90, '#fff0a0']); } else { g.drawImage(itemS('sao'), lx - 10 | 0, sf - 12 + wv(lx) | 0); g.globalAlpha = .25 + .1 * Math.sin(tm * 4); R(g, '#fff2a0', lx - 4, sf - 170, 9, 164); g.globalAlpha = 1; LI.push([lx, sf - 4, 90, '#ffe88a']); } }
    if (E.k === 'cuu' && vis) { const y = sf - 4 + wv(E.x); g.drawImage(human(custLook(7), 'cast', Math.sin(tm * 6) > 0 ? 'fish' : 'idle', 0, W.boat.x < E.x ? -1 : 1), x - 14 | 0, y - 34 | 0); for (let i = 0; i < 5; i++) { R(g, '#5a3a20', x - 21 + i * 8, y - 1, 8, 6); R(g, '#c08a50', x - 20 + i * 8, y, 6, 4); } TX.push({ s: 'Cứu tôi với!', x: vx + x, y: vy + y - 44, c: '#ffd0b8' }); }
    if (E.k === 'dan' && vis) for (let i = 0; i < 22; i++) { const t = (tm * .9 + hash(i, 3)) % 1, xx = x + (hash(i, 1) - .5) * 210; R(g, i % 3 ? '#eaffff' : '#8fe8f4', xx, sf - Math.sin(t * Math.PI) * 13, 2, 2); if (i < 5 && t < .7) { const s = fishS(FI.nuc.i, 0, i % 2 ? 1 : -1); g.drawImage(s, xx - s.width / 2 | 0, sf - Math.sin(t / .7 * Math.PI) * 26 - s.height / 2 | 0); } }
    if ((E.k === 'pir' || E.k === 'buo') && vis) { const pir = E.k === 'pir', d = W.boat.x < E.x ? -1 : 1, G = { hull: pir ? 8 : 9, net: 0, lamp: 0, sonar: 0, eng: 0, flag: pir ? 'p' : 'm' }, by = Math.round(sf + 2 + wv(E.x) * 1.2), ox = d > 0 ? BX + 1 : BW - BX; g.drawImage(boat(G, 0, d), x - ox | 0, by - BY - 1); const ck = pir ? { ...custLook(3), ...SKINS.cuop.o } : { ...custLook(9), ...SKINS.aodai.o, shirt: '#8a4ac0', sh2: '#5f2f8c' }; for (const [q, i] of pir ? [[-24, 0], [36, 1], [-2, 2]] : [[34, 0], [-18, 1]]) g.drawImage(human(i % 2 ? custLook(11 + i) : ck, (pir ? 'pc' : 'mc') + i, pir && E.cd < .6 ? 'fish' : 'idle', (tm * 2 + i | 0) & 1, d), x + q * d - 13 | 0, by - 45); g.drawImage(boat(G, 1, d), x - ox | 0, by - BY - 1); LI.push([x, by - 30, 70, pir ? '#ff7a5a' : '#ffd08a']); if (pir) { bar(x - 30, by - 92, 60, E.hp / E.mx, '#ff5a4a', 4); TX.push({ s: `Cướp biển, còn ${Math.max(0, Math.ceil(E.t))} giây`, x: vx + x, y: vy + by - 100, c: '#ffb0a0' }); } else TX.push({ s: 'Thuyền buôn', x: vx + x, y: vy + by - 96, c: '#e8c0ff' }); }
    if (E.k === 'voi' && vis) { const d = E.v < 0 ? -1 : 1; if ((tm * .5 % 1) < .45) for (let i = 0; i < 16; i++) { const t = i / 16; R(g, '#eaffff', x + d * 34 + Math.sin(i * 2 + tm * 12) * t * 10, sf - t * 44, 3, 3); } if (E.pr > 0) bar(x - 20, sf - 56, 40, E.pr, '#8fc8ff', 4); }
    if (E.k === 'loc' && vis) { for (let i = 0; i < 60; i++) { const t = i / 60, w = 7 + t * t * 54, xx = x + Math.sin(tm * 3 + t * 5) * (4 + t * 13); g.globalAlpha = .55; R(g, i % 4 < 2 ? '#a8b8cc' : '#7c8ca4', xx - w / 2, sf - i * 4, w, 4); g.globalAlpha = .8; R(g, '#e4ecf4', xx - w / 2 + ((tm * 90 + i * 13) % w), sf - i * 4, 5, 2); } g.globalAlpha = 1; for (let i = 0; i < 14; i++) R(g, '#fff', x + Math.sin(tm * 9 + i * 2) * 28, sf - Math.abs(Math.cos(tm * 7 + i)) * 14, 3, 3); }
    newDraw(E, x, vis, X, Y, vx, vy, vw, vh, sf, tm, wv); if (E.k === 'bos' && vis && BOSS[E.b]) bossDraw(E, x, sf, tm, vx, vy);
    // mũi tên chỉ sự kiện ngoài màn hình
    if (E.k !== 'kra' && E.k !== 'nui' && !(E.k === 'ho' && E.s) && (E.k === 'bos' ? x < -30 || x > vw + 30 : x < 6 || x > vw - 6)) { const lft = x < 0; TX.push({ s: (lft ? '◄ ' : '') + (E.k === 'bos' ? BOSS[E.b].n : E.k === 'dua' && E.s ? 'Cô Út Hải' : EVN[E.k].n) + ' ' + Math.round(Math.abs(E.x - W.boat.x) / 6) + ' m' + (lft ? '' : ' ►'), x: vx + (lft ? 4 : vw - 4), y: vy + Math.max(74, Math.min(vh - 90, sf - 60)), c: EVN[E.k].c, keep: 1, edge: 1 }); }
  }
  for (const q of W.pj) { const x = q.x - X, y = q.y - Y; if (q.o < 0) { R(g, '#17142a', x - 4, y - 4, 8, 8); R(g, '#4a4a5c', x - 3, y - 3, 6, 6); R(g, '#c8c8d8', x - 2, y - 2, 2, 2); } else { const c = ['#8c5a30', '#6fc8f0', '#ff9a3c', '#ff5a5a'][S.gear.gun]; R(g, '#17142a', x - 3, y - 3, 7, 7); R(g, c, x - 2, y - 2, 5, 5); R(g, '#fff', x - 1, y - 2, 1, 1); LI.push([x, y, 20, c]); } }
}
/* ---------- Lớp trên cùng ---------- */
function fxFront(X, Y, vx, vy, vw, vh, sf, hz, tm, cx) {
  gAir(X, vw, sf, tm, cx, isNight());
  const z = zoneAt(cx), top = Math.min(vh, sf);
  if (VS.fog > .03 && top > 0) { g.globalAlpha = .46 * VS.fog; R(g, isNight() ? '#4a5678' : '#dce6ee', 0, 0, vw, top + 4); for (let i = 0; i < 9; i++) { const w = vw + 260, x = ((i * 131 + tm * (8 + i % 3 * 4) - X * .8) % w + w) % w - 140; g.globalAlpha = .34 * VS.fog; g.drawImage(CL[i % 4], x | 0, top - 118 + hash(i, 9) * 90 | 0); } g.globalAlpha = 1; }
  if (VS.rain > .04 && top > 0) { const n = [150, 100, 64][GQ.lv] * VS.rain | 0, snow = z === 5; for (let i = 0; i < n; i++) { const sp = snow ? 34 + hash(i, 2) * 26 : 330 + hash(i, 2) * 130, yy = (hash(i, 1) * 400 + tm * sp) % (top + 20), xx = ((hash(i, 3) * (vw + 90) - (snow ? Math.sin(tm + i) * 12 : yy * .28 * (1 + VS.wave)) - X * .5) % (vw + 40) + vw + 40) % (vw + 40) - 10; g.globalAlpha = snow ? .9 : .5; if (snow) R(g, '#fff', xx, yy, i % 3 ? 1 : 2, i % 3 ? 1 : 2); else { g.fillStyle = '#c8e4f8'; g.fillRect(xx | 0, yy | 0, 1, 4); g.fillRect((xx | 0) - 1 - (VS.wave > .5 ? 1 : 0), (yy | 0) + 4, 1, 5); } } if (!snow) for (let i = 0; i < n / 3; i++) { const t = (tm * 3 + hash(i, 5)) % 1; g.globalAlpha = .6 * (1 - t); R(g, '#eaffff', hash(i + (tm * 3 + hash(i, 5) | 0), 6) * vw, sf - 1 - hash(i, 7) * 36, 1 + t * 5, 1); } g.globalAlpha = 1; }
  if (S.wx === 'wind' && top > 0) for (let i = 0; i < 12; i++) { const d = windDir(), w = vw + 120, x = ((hash(i, 1) * w + tm * 260 * d) % w + w) % w - 60; g.globalAlpha = .4; R(g, '#fff', x, hash(i, 2) * top, 26 + i * 2, 1); R(g, '#fff', x + 10 * d, hash(i, 2) * top + 2, 14, 1); } g.globalAlpha = 1;
  for (const b of bolts) if (b.k !== 'far') { const x = b.x - X; if (b.k === 'warn') { if (Math.sin(tm * 22) > 0) { g.globalAlpha = .5; R(g, b.r ? '#ff4a2a' : '#fff27a', x - (b.r ? 8 : 1), 0, b.r ? 16 : 2, sf); g.globalAlpha = 1; TX.push({ s: b.r ? '!' : '⚡', x: vx + x, y: vy + sf - 64, c: b.r ? '#ff9a6a' : '#fff27a', z: 1.7 }); } if (b.r) { const y = sf - Math.max(0, b.t) * 230; for (let i = 0; i < 6; i++) R(g, i < 2 ? '#ffd24a' : '#ff6a2a', x - 5 + i, y - i * 7, 10 - i, 7); R(g, '#3a1a18', x - 7, y - 6, 14, 12); R(g, '#ff7a2a', x - 5, y - 4, 9, 7); LI.push([x, y, 50, '#ff7a3a']); } } else zap(x - 30, 0, x, sf, b.x, '#fff27a'); }
  if (VS.flash > 0) { g.globalAlpha = VS.flash * .55; R(g, '#f0f6ff', 0, 0, vw, vh); g.globalAlpha = 1; }
  if (S.gear.sonar && !(W.E && W.E.k === 'ho' && W.E.s) && !vx && !vy && W.boat.x > 230 && W.P.some(p => p.on && p.onb && ctl.includes(p.i))) sonar(vx, vy, vw, vh);
}
const soC = mk(96, 54); let soT = -1, soB = null;
function sonar(vx, vy, vw, vh) { // màn hình dò cá, vẽ lại 10 lần mỗi giây
  const w = 92, h = 50, x = portrait || !touch ? 6 : (vw - w) / 2 | 0, y = touch ? (portrait ? 128 : vh - h - 8) : vh - h - 8, B = W.boat, k = W.t * 10 | 0;
  if (k !== soT) { soT = k; const q = soC.getContext('2d'), D = Math.max(120, bed(B.x) + 20); R(q, '#17142a', 0, 0, 96, 54); R(q, '#0c3a34', 2, 2, w, h); for (let i = 1; i < 4; i++) R(q, '#14524a', 2, 2 + i * h / 4, w, 1); for (let i = 0; i < w; i += 2) R(q, '#5f8a4a', 2 + i, 2 + bed(B.x + (i / w - .5) * 640) / D * h, 2, 3);
    R(q, '#fff', 2 + w / 2 - 3, 2, 6, 2); soB = null; for (const f of W.fish) { const F = FISH[f.s], fx = (f.x - B.x) / 640 + .5; if (fx < 0 || fx > 1) continue; const s = F.sz > 3 ? 3 : F.sz > 1 ? 2 : 1; R(q, F.r ? RAR[F.r].c : '#7fe0a0', 2 + fx * (w - 3), 2 + Math.min(h - 4, f.y / D * h), s + 1, s); if (F.r && (!soB || F.r > FISH[soB.s].r)) soB = f; } }
  g.drawImage(soC, x - 2, y - 2); R(g, '#2f8a70', x + W.t * 40 % w, y, 1, h);
  if (S.gear.sonar > 1 && soB) TX.push({ s: `${FISH[soB.s].n}, ${Math.round(soB.y)} m ${soB.x < B.x ? '◄' : '►'}`, x: vx + x + w / 2, y: vy + y - 8, c: RAR[FISH[soB.s].r].c, keep: 1 });
}
// Nhận tin từ luật chơi
function fxEv(t, a, b) {
  if (t === 'warn' && b) { bolts.push({ k: 'warn', x: a, t: 1.4, r: 1 }); return; } if (t === 'bolt' && b) { puff(a, -4, 26, '#ff7a2a', 80); puff(a, -8, 12, '#ffd24a', 60); return; } if (t === 'land') { puff(W.boat.x + a, -14, 14, '#dff8ff', 50); return; }
  if (t === 'warn') bolts.push({ k: 'warn', x: a, t: 1.4 }); if (t === 'bolt') { bolts.push({ k: 'hit', x: a, t: .28 }); VS.flash = 1; puff(a, -4, 14, '#fff27a', 60); } if (t === 'boom') puff(a, -20, 18, '#ffb04a', 60); if (t === 'plop') puff(a, 0, 8, '#eaffff', 40);
  if (t === 'wave') { VS.flash = Math.max(VS.flash, .15); puff(W.boat.x + W.boat.dir * 60, -10, 26, '#eaffff', 70); if (Math.random() < .5) bolts.push({ k: 'far', x: Math.random(), t: .2 }); } if (t === 'leak') puff(W.boat.x + a, -14, 10, '#bfeaff', 40); if (t === 'wx' && (b === 'rain' || b === 'storm') && (a === 'sun' || a === 'cloud' || a === 'heat')) VS.rb = 1;
}
