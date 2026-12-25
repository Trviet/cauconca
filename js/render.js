// Cảnh vẽ thẳng vào canvas nhỏ (độ phân giải pixel); trình duyệt phóng to bằng GPU qua CSS. Chữ nằm ở canvas riêng phía trên.
const cv = document.getElementById('c'), lo = cv, tc = document.getElementById('t'), G2 = tc.getContext('2d');
let g = cv.getContext('2d', { alpha: false }), SC = 3, DPR = 1, TS = 1, TX = [], lc = mk(1, 1), lg = lc.getContext('2d'), portrait = false;
const touch0 = () => matchMedia('(pointer: coarse)').matches, GQ_low = () => { try { return GQ.low; } catch { return false; } };
function resize() {
  const D = Math.min(3, devicePixelRatio || 1), w = Math.round(innerWidth * D), h = Math.round(innerHeight * D); portrait = h > w * 1.05;
  SC = Math.max(1, Math.round(Math.min(h / (portrait ? 430 : 262), w / (portrait ? 240 : 420)))); const lw = Math.ceil(w / SC), lh = Math.ceil(h / SC); if (cv.width !== lw || cv.height !== lh) { cv.width = lw; cv.height = lh; lc = mk(lw, lh); lg = lc.getContext('2d'); lg.imageSmoothingEnabled = false; }
  cv.style.width = lw * SC / D + 'px'; cv.style.height = lh * SC / D + 'px'; DPR = Math.min(touch0() ? (GQ_low() ? 1.5 : 2) : 3, D); TS = SC / D * DPR; tc.width = Math.round(innerWidth * DPR); tc.height = Math.round(innerHeight * DPR); txC.clear(); txD = []; txK = '';
}
/* ---------- Chữ: mỗi dòng vẽ viền một lần rồi giữ lại, chỉ xoá đúng chỗ đã vẽ ---------- */
const txC = new Map(); let txD = [], txK = '';
function txS(t) {
  const z = t.z || 1, key = t.s + '|' + (t.k || '') + '|' + t.c + '|' + z; let o = txC.get(key); if (o) { txC.delete(key); txC.set(key, o); return o; }
  const font = Math.round(20 * DPR * z) + 'px VT323, monospace', pd = Math.ceil(4 * DPR), H = Math.ceil(26 * DPR * z) + pd; G2.font = font; const kw = t.k ? G2.measureText(t.k).width + 10 * DPR : 0, tw = G2.measureText(t.s).width, c = mk(Math.ceil(tw + kw) + pd * 2, H), q = c.getContext('2d'), y = H / 2;
  q.font = font; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; const x = pd + kw + tw / 2; q.lineWidth = 4 * DPR; q.strokeStyle = '#17142a'; q.strokeText(t.s, x, y); q.fillStyle = t.c; q.fillText(t.s, x, y);
  if (t.k) { const kx = pd, kh = 19 * DPR; q.fillStyle = '#17142a'; q.fillRect(kx - DPR, y - kh / 2 - DPR, kw - 2 * DPR, kh + 2 * DPR); q.fillStyle = t.c; q.fillRect(kx, y - kh / 2, kw - 4 * DPR, kh); q.fillStyle = '#17142a'; q.fillText(t.k, kx + kw / 2 - 2 * DPR, y + DPR); }
  o = { c, w: tw + kw }; if (txC.size > 90) txC.delete(txC.keys().next().value); txC.set(key, o); return o;
}
function drawTX() {
  const L = []; let K = ''; for (const t of TX) { if (t.clip && (t.x < t.clip[0] || t.x > t.clip[1] || t.y < t.clip[2] - 40 || t.y > t.clip[3])) continue; const o = txS(t); let x = t.x * TS; const hw = o.w / 2 + 6 * DPR; if (t.k || t.keep) x = clamp(x, hw, tc.width - hw); x = Math.round(x - o.c.width / 2); const y = Math.round(t.y * TS - o.c.height / 2), al = t.al ?? 1; L.push(o.c, x, y, al); K += t.s + t.c + x + ',' + y + ',' + (al * 20 | 0) + ';'; }
  if (K === txK) return; txK = K; for (let i = 0; i < txD.length; i += 4) G2.clearRect(txD[i], txD[i + 1], txD[i + 2], txD[i + 3]); txD = [];
  for (let i = 0; i < L.length; i += 4) { const c = L[i]; G2.globalAlpha = L[i + 3]; G2.drawImage(c, L[i + 1], L[i + 2]); txD.push(L[i + 1], L[i + 2], c.width, c.height); } G2.globalAlpha = 1;
}
if (document.fonts) document.fonts.addEventListener('loadingdone', () => { txC.clear(); txK = ''; });
addEventListener('resize', resize); resize();
const KEYT = [ // giờ, trời trên, trời dưới, ánh sáng
  [0, '#0c1238', '#24356e', '#56649c'], [4.8, '#141a48', '#3c4a84', '#5f6ca4'], [6, '#4a6cb8', '#ffb48a', '#f0c8b4'], [7.5, '#3fa4e4', '#d4f0ea', '#fff6ea'], [15.5, '#2f9ce4', '#c4f0f2', '#ffffff'], [17.3, '#5a86cc', '#ffd08a', '#ffe0b8'], [18.4, '#6a4a94', '#ff8f6a', '#eaa49c'], [19.6, '#1f2460', '#7a5490', '#7c78b0'], [21, '#0e1440', '#2c3a78', '#5a68a2'], [26.1, '#0c1238', '#24356e', '#56649c']];
function tod(h) { let i = 0; while (i < KEYT.length - 2 && h >= KEYT[i + 1][0]) i++; const a = KEYT[i], b = KEYT[i + 1], t = clamp((h - a[0]) / (b[0] - a[0]), 0, 1); return [1, 2, 3].map(k => mix(a[k], b[k], t)); }
const KA = [
  karst(3, 640, 74, 13, ['#a9d3dc', '#98c4d2', '#88b4c8', '#7aa6be'], ['#a4d4c0', '#92c6b8', '#82b6b0']),
  karst(17, 720, 116, 9, ['#c4ccc4', '#9fb0b0', '#7f969e', '#647e8c'], ['#a8cc7a', '#7fb46a', '#5c9868', '#477f62']),
  karst(41, 900, 164, 7, ['#dcd8c8', '#b4b4aa', '#868f92', '#5e6c78', '#48566a'], ['#c0dc6a', '#86c04e', '#56984a', '#38764a', '#285c44'])];
const CL = [cloud(1), cloud(9), cloud(23), cloud(31)], BLD = {}, TREE = [tree(1), tree(5), tree(8)];
const bld = id => { const k = id + (id === 'rest' ? S.gear.rest : ''); return BLD[k] || (BLD[k] = building(id, S.gear.rest)); };
const glowC = {}; function glow(col) { if (glowC[col]) return glowC[col]; const c = mk(64, 64), q = c.getContext('2d'), [r, gg, b] = rgb(col), im = q.createImageData(64, 64); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const d = 1 - Math.hypot(x - 31.5, y - 31.5) / 32, v = d > 0 ? Math.round(d * d * 7 + ((x + y) & 1 ? .3 : 0)) / 7 : 0, i = (y * 64 + x) * 4; im.data[i] = r * v; im.data[i + 1] = gg * v; im.data[i + 2] = b * v; im.data[i + 3] = 255; } q.putImageData(im, 0, 0); return glowC[col] = c; }
const skyC = mk(16, 220); let skyK = '', skyP = null, skyT = null, skyTK = '';
function sky(h) { const tk = Math.round(h * 40) + '_' + Math.round(VS.dark * 12) + SD.id; if (tk === skyTK) return skyT; skyTK = tk; return skyT = sky0(h); }
function sky0(h) { const vd = Math.round(VS.dark * 12) / 12, k = Math.round(h * 12) + '_' + vd + SD.id, nn = h >= 19.4 || h < 5.2, T = tod(h).map((c, i) => i === 1 ? mix(c, SD.s, nn ? .12 : .3) : c).map((c, i) => vd ? mix(c, (nn ? ['#080a1a', '#1a2038', '#3c4670'] : ['#3a4458', '#8494a0', '#8c98ac'])[i], vd * .92) : c); if (k !== skyK) { skyK = k; skyP = null; const q = skyC.getContext('2d'), N = 26; for (let y = 0; y < 220; y++) for (let x = 0; x < 16; x++) { const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5][(y & 3) * 4 + (x & 3)] / 16, v = Math.min(N, Math.floor(y / 220 * N + B4)) / N; q.fillStyle = mix(T[0], T[1], v * v * .4 + v * .6); q.fillRect(x, y, 1, 1); } } return T; }
const VS = { dark: 0, wave: 0, rain: 0, fog: 0, heat: 0, flash: 0, rb: 0 };
const HZ = -44; let VX = 0, VY = 0, VC = null; let LI = [];
let SD = SEAD[5]; const seaLook = () => { const q = seaOf(S.day); if (q !== SD) { SD = q; for (const k in wCol) delete wCol[k]; wsC.clear(); } };
const wCol = {}; function waterCol(x, d) { const i = zoneAt(x), z = ZONES[i], n = ZONES[Math.min(ZONES.length - 1, i + 1)], t = Math.round(clamp((x - z.x1 + 300) / 300, 0, 1) * 8), k = i * 1e5 + t * 1e4 + (d | 0); return wCol[k] || (wCol[k] = mix(mix(mix(z.w[0], n.w[0], t / 8), mix(z.w[1], n.w[1], t / 8), clamp(Math.pow(d / 220, .75), 0, 1)), SD.w, Math.min(.55, SD.k * 1.4) * (1 - clamp(d / 900, 0, .55)))); }
const parts = []; const puff = (x, y, n, col, sp = 30, up = 0) => { for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - .5) * sp * 2, vy: (Math.random() - .8) * sp - up, t: .5 + Math.random() * .6, c: col, g: up ? -10 : 90 }); if (parts.length > 160) parts.splice(0, 40); };
const floats = []; const float = (x, y, s, c, r) => floats.push({ x, y, s, c, r, t: 1.8 });

/* ---------- Ảnh vẽ sẵn: những thứ lặp lại mỗi khung chỉ còn một lệnh dán ---------- */
const memo = (n, f) => { const m = new Map(); return (...a) => { const k = a.join('|'); let c = m.get(k); if (c) return c; c = f(...a); if (m.size >= n) m.delete(m.keys().next().value); m.set(k, c); return c; }; };
const H30 = Array.from({ length: 110 }, (_, i) => hash(i, 30)), H31 = H30.map((_, i) => hash(i, 31)), WV = [];
const discS = memo(12, (r, a, b) => { const c = mk(r * 2 + 1, r * 2 + 1), q = c.getContext('2d'); for (let i = -r; i <= r; i++) { const w = Math.sqrt(r * r - i * i); R(q, a, r + i, r - w, 1, w * 2); if (b) R(q, b, r + i, r - w * .8, 1, w * .9); } return c; });
const seaG = memo(4, (a, b) => { const c = mk(1, 46), q = c.getContext('2d'); for (let y = 0; y < 46; y += 2) R(q, mix(a, b, y / 46), 0, y, 1, 2); return c; });
const lightS = memo(3, am => { const c = mk(1, 128), q = c.getContext('2d'); for (let y = 0; y < 128; y++) R(q, mix(am, '#4a5c94', clamp(y * 8 / 420, 0, .92)), 0, y); return c; });
const ridge = memo(40, (k, i, col) => { const c = mk(255, 90), q = c.getContext('2d'); q.fillStyle = col; for (let x = 0; x < 255; x += 3) { const u = (x + i * 255) / (40 + k * 14), h = noise1(u + k * 50) * 74 + noise1(u * 4) * 14; q.fillRect(x, 88 - h | 0, 3, 90); } return c; });
const rockS = memo(8, n => { const c = mk(264, 270), q = c.getContext('2d'); R(q, '#5c4a44', 0, 0, 264, 270); for (let j = 4; j < 34; j++) for (let i = n * 12 - 2; i < n * 12 + 12; i++) { const r = hash(i, j); if (r > .62) continue; const x = i * 22 + r * 24 - n * 264, y = j * 9 - 26, w = 5 + r * 16, a = r < .2 ? '#7a645a' : r < .4 ? '#4c3c3a' : '#6a544c'; q.fillStyle = a; q.fillRect(Math.floor(x), y, w | 0, 4 + r * 4 | 0); q.fillStyle = mix(a, '#ffffff', .12); q.fillRect(Math.floor(x), y, w - 1 | 0, 1); } return c; });
const weedS = memo(160, (l, f) => { const c = mk(30, l * 5 + 8), q = c.getContext('2d'); for (let j = 0; j < l; j++) { const x = 14 + Math.sin(f / 16 * 6.2832 + j * .45) * j * .5, y = (l - j) * 5; R(q, j % 2 ? '#3f9c5a' : '#2c7a52', x, y, 2, 6); R(q, '#6cc46a', x + (j % 2 ? 2 : -3), y + 1, 3, 2); } return c; });
const netS = memo(4, (n, d) => { const r = 12 + n * 6, tl = 26 + n * 6, c = mk(tl + 1, r * 2 + 1), q = c.getContext('2d'); for (let i = 0; i <= tl; i++) { const t = i / tl, rr = r * (1 - t * t * .75), x = d > 0 ? tl - i : i; for (let y = -rr; y <= rr; y++) if ((i + y + 200 | 0) % 6 === 0 || (i - y + 200 | 0) % 6 === 0 || i === 0) R(q, i === 0 ? '#ff9a4a' : '#e0d4b0', x, r + y); } return c; });

function world(vx, vy, vw, vh, cx, top, P0) {
  const T0 = TX.length;
  const X = Math.round(cx - vw / 2), Y = Math.round(top), h = S.time % 24, T = sky(S.time), tm = W.t, n = isNight(); LI = [];  VX = vx; VY = vy; VC = [vx, vx + vw];
  g.save(); g.beginPath(); g.rect(vx, vy, vw, vh); g.clip(); g.translate(vx, vy);
  const hz = HZ - Y, sf = -Y; // chân trời và mặt nước trên màn hình
  if (hz > -10) {
    g.save(); g.translate(0, hz - 220); g.fillStyle = skyP || (skyP = g.createPattern(skyC, 'repeat-x')); g.fillRect(0, 0, vw, 220); g.restore(); if (hz > 220) R(g, T[0], 0, 0, vw, hz - 219);
    if (n || h > 18) for (let i = 0; i < 70; i++) { const a = n ? 1 : .4; if (Math.sin(tm * 2 + i * 7) > -.6) { g.globalAlpha = a * (.4 + hash(i, 5) * .6); R(g, '#fff', hash(i, 1) * vw, hz - 60 - hash(i, 2) * 210, 1, 1); } } g.globalAlpha = 1;
    const st = clamp((h - 5.6) / 12.9, 0, 1), sx = vw * (.12 + .76 * st), sy = hz - 4 - Math.sin(st * Math.PI) * 120; const disc = (x, y, r, a, b) => g.drawImage(discS(r, a, b), (x | 0) - r, (y | 0) - r);
    gSky(vw, hz, sx, sy, h, n, T); if (!n && h > 5.5) { const low = sy > hz - 50; g.globalAlpha = .16; disc(sx, sy, 26, '#fff4c8'); g.globalAlpha = .25; disc(sx, sy, 18, '#fff4c8'); g.globalAlpha = 1; disc(sx, sy, 11, low ? '#ffd890' : '#fff8dc', '#fffef4'); }
    else { const mx = vw * .74, my = hz - 118; g.globalAlpha = .12; disc(mx, my, 22, '#dfe8ff'); g.globalAlpha = 1; disc(mx, my, 11, '#e8ecf8', '#fbfcff'); R(g, '#cdd4e8', mx - 5, my - 3, 4, 3); R(g, '#cdd4e8', mx + 2, my + 3, 3, 3); R(g, '#d6dcee', mx + 3, my - 6, 3, 2); }
    const nt = n ? .35 : 1; for (let i = 0; i < 6; i++) { const c = CL[i % 4], w = vw + 260, x = ((i * 170 + tm * (2 + i % 3) - X * .04) % w + w) % w - 140; g.globalAlpha = (.5 + .4 * hash(i, 8)) * nt; g.drawImage(c, x | 0, hz - 96 - hash(i, 3) * 90 | 0); } g.globalAlpha = 1;
    for (let i = 0; i < 4 && !n; i++) { const x = ((i * 61 + tm * 14 - X * .1) % (vw + 60) + vw + 60) % (vw + 60) - 30 | 0, y = hz - 100 - i * 13 + Math.sin(tm + i) * 4 | 0, f = Math.sin(tm * 7 + i * 2) > 0 ? 1 : 0; R(g, '#4a5a70', x - 3, y - f, 3, 1); R(g, '#4a5a70', x + 1, y - f, 3, 1); R(g, '#4a5a70', x, y + 1 - f, 1, 1); }
    fxSky(vw, hz, tm, n, h, cx);
    const LS = bgSets(cx); for (const [KS, al] of LS) { g.globalAlpha = al; KS.forEach(([k, i]) => { const pf = [.05, .12, .24][i], w = k.width; let x = -((X * pf + i * 210) % w + w) % w; for (; x < vw; x += w) g.drawImage(k, x | 0, hz - k.height + 3 + i * 2); }); } g.globalAlpha = 1;
    gHaze(vw, hz, T, n);
    // biển phối cảnh
    const c1 = mix(T[1], '#5fc8dc', .55), c2 = waterCol(cx, 0); g.drawImage(seaG(c1, c2), 0, 0, 1, 46, 0, hz + 2, vw, 46);
    if (GQ.lv < 2) { g.save(); g.globalAlpha = .2; g.translate(0, 2 * hz + 6); g.scale(1, -1); LS[LS.length - 1][0].filter(q => q[1] > 0).forEach(([k, i]) => { const w = k.width; let x = -((X * [0, .12, .24][i] + i * 210) % w + w) % w; for (; x < vw; x += w) g.drawImage(k, 0, k.height - 44, w, 44, x | 0, hz - 44 + 3, w, 44); }); g.restore(); }
    const gc = mix(c2, '#0c3a5c', .4), gn = [110, 74, 46][GQ.lv]; for (let i = 0; i < gn; i++) { const r = H30[i], y = hz + 4 + r * r * 40, sp = .1 + r * .7, w = vw + 60, x = ((H31[i] * w - X * sp + Math.sin(tm * .7 + i) * 5) % w + w) % w - 30; g.globalAlpha = .25 + .45 * Math.abs(Math.sin(tm * 1.3 + i)); R(g, i % 3 ? '#eafcfc' : gc, x, y, 3 + r * 11, 1); }
    const rx = n ? vw * .74 : sx; for (let i = 0; i < 26; i++) { const y = hz + 3 + i * 1.6, w = 2 + i * .7; if (h > 5.5 || n) { g.globalAlpha = n ? .4 : .6; R(g, n ? '#dfe8ff' : '#fff6cc', rx - w / 2 + Math.sin(tm * 3 + i * 1.7) * (1 + i * .3), y, w, 1); } } g.globalAlpha = 1;
  }
  // dưới nước
  gWater(cx, sf, vw, vh);
  if (!n && sf < vh && sf > -140) for (let i = 0; i < 7; i++) { const x = ((i * 97 - X * .6 + Math.sin(tm * .3 + i) * 14) % (vw + 120) + vw + 120) % (vw + 120) - 40; g.globalAlpha = .05 + .035 * Math.sin(tm * .8 + i * 2); g.fillStyle = '#eaffff'; g.beginPath(); g.moveTo(x, sf); g.lineTo(x + 12 + i * 3, sf); g.lineTo(x - 40 + i * 2, sf + 150); g.lineTo(x - 74, sf + 150); g.fill(); } g.globalAlpha = 1;
  for (let k = 0; k < 2; k++) { const pf = .45 + k * .25, bd = ZONES[zoneAt(cx)].dep, col = mix(waterCol(cx, 200), ZONES[zoneAt(cx)].w[1], .5), cc = mix(col, '#0a1a3c', .18 + k * .16), y0 = bd - 114 + k * 26 - Y; if (y0 > vh || y0 + 120 < sf) continue; const u = X * pf | 0; for (let i = Math.floor(u / 255); i * 255 - u < vw; i++) g.drawImage(ridge(k, i, cc), i * 255 - u, y0 | 0); if (y0 + 90 < vh) R(g, cc, 0, y0 + 90, vw, vh - y0 - 90 + 1); }
  gUnder(X, Y, vw, vh, sf, tm, cx, n);
  // làng chài
  if (X < 130) village(X, Y, vw, vh, tm, n);
  // đáy biển (dựng sẵn mảng kế tiếp trước khi thuyền tới nơi)
  if (Math.abs(W.boat.v) > 30) { const i = Math.floor((W.boat.v > 0 ? X + vw + 90 : X - 90) / 128); if (i > 0) chunk(i); }
  for (let i = Math.floor(Math.max(40, X) / 128); i <= Math.floor((X + vw) / 128); i++) { if (i < 0) continue; const c = chunk(i), x = i * 128 - X, y = c.top - Y; if (y < vh) { g.drawImage(c.c, x, y); if (c.bot - Y < vh) R(g, c.col, x, c.bot - Y, 128, vh - c.bot + Y); for (const l of c.gl) LI.push([x + l[0], y + l[1], l[2] * (1 + .1 * Math.sin(tm * 4 + i)), l[3]]); } }
  if (X < 40) { const x1 = Math.min(vw, 40 - X), yy = 26 - Y; if (yy < vh) { for (let i = Math.floor(X / 264); i * 264 - X < x1; i++) { const x = i * 264 - X, w = Math.min(264, x1 - x); g.drawImage(rockS(i), 0, 0, w, 270, x, yy, w, 270); } if (yy + 270 < vh) R(g, '#5c4a44', 0, yy + 270, x1, vh); } }
  for (let i = Math.floor(X / 26); i <= (X + vw) / 26; i++) { const wx = i * 26 + hash(i, 40) * 18; if (wx < 130 || zoneAt(wx) > 1 || hash(i, 41) > .55) continue; const y0 = bed(wx), l = 5 + hash(i, 42) * 9 | 0; if (y0 - Y - l * 6 > vh) continue; g.drawImage(weedS(l, (Math.floor((tm * 1.2 + i) / 6.2832 * 16) % 16 + 16) % 16), wx - X - 14 | 0, y0 - Y - l * 5 | 0); }
  fxUnder(X, Y, vw, vh, sf, tm);
  // vật phẩm, lồng, cá
  for (const l of W.loot) { const x = l.x - X, y = l.y - Y; if (x > -20 && x < vw + 20 && y < vh + 20) { g.drawImage(itemS(l.k), x - 10 | 0, y - 12 + Math.sin(tm * 2 + l.x) * 1.5 | 0); if ((tm * 1.5 + l.x) % 3 < .35) { R(g, '#fff', x + 5, y - 11, 1, 5); R(g, '#fff', x + 3, y - 9, 5, 1); } } }
  for (const t of S.traps) { const x = t.x - X, b = bed(t.x); pline(g, x, sf, x, b - 10 - Y, '#d8c8a0', 0); g.drawImage(itemS('long'), x - 10 | 0, b - 17 - Y | 0); const y = sf - 4 + Math.sin(tm * 2 + t.x) * 1.5; R(g, '#17142a', x - 4, y - 3, 9, 8); R(g, '#ff5a3c', x - 3, y - 2, 7, 6); R(g, '#fff', x - 3, y, 7, 2); if (t.t <= 0) TX.push({ s: '!', x: vx + x, y: vy + y - 9, c: '#ffe04a', z: 1.4 }); }
  for (const f of W.fish) { const s = fishS(f.s, ((f.t * (3 + FISH[f.s].sp / 12)) | 0) & 3, f.d), x = f.x - X, y = f.y - Y; if (x < -70 || x > vw + 70 || y > vh + 30) continue; g.drawImage(s, x - s.width / 2 | 0, y - s.height / 2 | 0); const F = FISH[f.s]; if (F.glow) LI.push([x + (F.a.lamp ? f.d * 14 : 0), y - (F.a.lamp ? 12 : 0), 30 + F.sz * 4, F.glow]); }
  for (const s of W.sp) { const m = 14 / 330; pline(g, s.x - X, s.y - Y, s.x - s.vx * m - X, s.y - s.vy * m - Y, '#eef4f8'); }
  // thuyền
  const B = W.boat, bob = (Math.sin(tm * 1.7) * 1.6 + Math.sin(tm * .9) * .8) * (1 + VS.wave * 2.6) + W.boat.wtr * .1, bx = Math.round(B.x - X), by = Math.round(sf + 2 + bob);
  if (bx > -140 && bx < vw + 140) {
    const ox = B.dir > 0 ? BX + 1 : BW - BX, SG = { ...S.gear, paint: S.sb }, s = boat(SG, 0, B.dir), fr = boat(SG, 1, B.dir); g.drawImage(s, bx - ox, by - BY - 1);
    if (n || h < 6) { LI.push([bx + 18 * B.dir, by - 34, 60, '#ffd894'], [bx - 20 * B.dir, by - 30, 60, '#ffb45a']); if (S.gear.lamp) LI.push([bx - 20 * B.dir, by + 10, 170, '#e8f4c0'], [bx - 20 * B.dir, by - 30, 120, '#fff0b0']); }
    fxDeck(bx, by, tm);
    const out = p => p.st === 'climb' || (p.st === 'jump' && p.ck > 0); for (const p of W.P) if (p.on && p.onb && !out(p)) drawP(p, bx + p.x, by - 9, X, Y, tm);
    g.drawImage(fr, bx - ox, by - BY - 1); for (const p of W.P) if (p.on && p.onb && out(p)) drawP(p, bx + p.x, by - 9, X, Y, tm);
    fxHull(bx, by, sf, tm, vx, vy);
    if (B.net) { const nx = bx - B.dir * 104, ny = B.nd - Y, r = 12 + S.gear.net * 6, wx = bx - B.dir * 58; pline(g, wx, by - 24, nx, ny - r, '#e8dcc0', 4); pline(g, wx, by - 24, nx, ny + r, '#e8dcc0', 8); const ns = netS(S.gear.net, B.dir); g.drawImage(ns, (nx | 0) - (B.dir > 0 ? ns.width - 1 : 0), (ny | 0) - r); B.nc.length && [...Array(Math.min(8, B.nc.length)).keys()].forEach(i => { const s = fishS((B.nc[i] ?? i % 6), 0, i % 2 ? 1 : -1); g.drawImage(s, nx - B.dir * (10 + i * 3) - s.width / 2 | 0, ny - 6 + (i % 3) * 5 - s.height / 2 | 0); }); TX.push({ s: B.nc.length + '/' + GEAR.net.v[S.gear.net], x: vx + nx - B.dir * 14, y: vy + ny + r + 9, c: '#fff' }); }
    if (Math.abs(B.v) > 12) { const s = Math.min(1, Math.abs(B.v) / 120); for (let i = 0; i < 16; i++) { g.globalAlpha = .7 * (1 - i / 16); R(g, '#fff', bx - B.dir * (62 + i * 7 * s * 1.4), sf + Math.sin(tm * 9 + i) * 2, 5, 2); } g.globalAlpha = .9; for (let i = 0; i < 5; i++) R(g, '#fff', bx + B.dir * (58 + i * 3), sf - s * (6 - i) + Math.sin(tm * 14 + i * 2) * 2, 3, 2); g.globalAlpha = 1; }
  }
  for (const p of W.P) if (p.on && p.pl === 'w' && !p.onb) { if (p.st === 'dive') { const s = human(lookOf(p.i), lookK(p.i), 'swim', p.mv || Math.abs(p.in.x) + Math.abs(p.in.y) > .2 || p.i ? (tm * 7 | 0) & 3 : (tm * 2 | 0) & 3, p.dir), x = p.x - X, y = p.y - Y; g.drawImage(s, x - 20 | 0, y - 14 | 0); LI.push([x + p.dir * 16, y, 74, '#d8f0e8']); if (Math.random() < .06) puff(p.x + p.dir * 14, p.y - 6, 1, '#d8f8ff', 4, 26); const o = p.oxy / oxyMax(); bar(x - 14, y - 22, 28, o, o < .25 ? '#ff5a4a' : '#6fe8f4'); if (p.bag) TX.push({ s: '×' + p.bag, x: vx + x + 22, y: vy + y - 18, c: '#fff' }); } else drawP(p, p.x - X, GND - Y, X, Y, tm); }
  // dây câu
  for (const p of W.P) if (p.on && (p.st === 'line' || p.st === 'fight')) { const px = bx + p.x, tx = px + p.dir * (p.st === 'fight' ? 22 : 25), ty = by - (p.st === 'fight' ? 44 - Math.sin(tm * 18) : 50), hx = px + p.hx, hy = p.hy - Y; pline(g, tx, ty, hx, hy, p.st === 'fight' && p.ten > .75 ? '#ff7a5a' : '#f4f8f4', p.st === 'fight' ? 0 : 10); if (p.st === 'line') { if (S.bait === 'sang') LI.push([hx, hy, 40, '#8ff5e0']); R(g, '#c8d4dc', hx, hy, 1, 4); R(g, '#c8d4dc', hx - 2, hy + 3, 3, 1); R(g, S.bait === 'tom' ? '#ff9a6a' : S.bait === 'sang' ? '#8ff5e0' : '#e07a7a', hx - 3, hy + 1, 3, 3); LI.push([hx, hy, 46, '#a8c8d0']); TX.push({ s: Math.round(p.hy) + ' m', x: vx + hx + 16, y: vy + hy + 2, c: '#eafcff' }); const bf = p.bt > 0 && S.gear.rod >= 1 && W.fish.find(f => f.i === p.tf); if (bf) TX.push({ s: FISH[bf.s].n, x: vx + hx, y: vy + hy + 16, c: RAR[FISH[bf.s].r].c }); if (p.bt > 0) TX.push({ s: '!', x: vx + hx, y: vy + hy - 12, c: '#ffe04a', z: 2 }); } else LI.push([hx, hy, 60, '#c8e0e0']);
    if (Math.abs(hy - sf) < 6 || hy > sf) { g.globalAlpha = .7; R(g, '#fff', lerp(tx, hx, .5) - 3 + Math.sin(tm * 4) * 2, sf, 7, 1); g.globalAlpha = 1; } }
  // sóng trước
  if (sf > -4 && sf < vh) { const x0 = Math.max(0, 41 - X), A = 1.4 * (1 + VS.wave * 2.4), p1 = X / 19 + tm * 1.6, p2 = X / 7 - tm * 2.1; let n = 0, py = 1e9; for (let x = x0; x < vw; x += 2) { const y = Math.round(sf + Math.sin(x / 19 + p1) * A + Math.sin(x / 7 + p2) * .7); if (y !== py) { WV[n++] = x; WV[n++] = y; py = y; } } WV[n] = vw;
    g.globalAlpha = .85; g.fillStyle = '#f0ffff'; for (let i = 0; i < n; i += 2) g.fillRect(WV[i], WV[i + 1], WV[i + 2] - WV[i], 1); g.globalAlpha = .4; g.fillStyle = '#a8f0f0'; for (let i = 0; i < n; i += 2) g.fillRect(WV[i], WV[i + 1] + 1, WV[i + 2] - WV[i], 2); g.globalAlpha = .22; R(g, waterCol(cx, 8), x0, sf + 2, vw, 14); g.globalAlpha = 1; }
  for (const q of parts) R(g, q.c, q.x - X, q.y - Y, 2, 2);
  fxEvents(X, Y, vx, vy, vw, vh, sf, tm);
  // ánh sáng: nhân màu môi trường rồi cộng quầng sáng
  const am = T[2], ls = lightS(am), glo = LI.length && (n || h > 17.8 || sf < -60 || VS.dark > .4), base = q => { if (sf > 0 && (q === lg || am !== '#ffffff')) R(q, am, 0, 0, vw, Math.min(vh, sf)); if (sf < vh) q.drawImage(ls, 0, 0, 1, 128, 0, sf, vw, 1024); };
  if (glo) { lg.globalCompositeOperation = 'source-over'; base(lg); lg.globalCompositeOperation = 'lighter'; for (const l of LI) { const r = l[2]; if (l[0] + r > 0 && l[0] - r < vw && l[1] + r > 0 && l[1] - r < vh) lg.drawImage(glow(l[3]), l[0] - r, l[1] - r, r * 2, r * 2); } g.globalCompositeOperation = 'multiply'; g.drawImage(lc, 0, 0, vw, vh, 0, 0, vw, vh); }
  else { g.globalCompositeOperation = 'multiply'; g.imageSmoothingEnabled = false; base(g); g.imageSmoothingEnabled = true; } g.globalCompositeOperation = 'source-over';
  fxFront(X, Y, vx, vy, vw, vh, sf, hz, tm, cx);
  // giao diện trong cảnh
  for (const p of W.P) { if (!p.on || p.pl !== 'w') continue; const x = Math.round(absX(p) - X), y = p.st === 'dive' ? p.y - Y - 10 : (p.onb ? by - 9 : GND - Y); if (p.st === 'cast') bar(x - 16, y - 54, 32, p.pw, '#ffd23c'); if (p.st === 'don' || p.st === 'doff') { bar(x - 16, y - 44, 32, p.ck, '#7fe0e6'); TX.push({ s: p.st === 'doff' ? 'Cởi đồ lặn' : p.ck < .34 ? 'Mặc áo lặn' : p.ck < .67 ? 'Đeo bình khí' : 'Đeo kính, chân vịt', x: vx + x, y: vy + y - 52, c: '#8fe8f4' }); } if (p.st === 'dive' && p.am > 0) { const full = p.am >= 1, n = 10 + p.am * 6 | 0, c = Math.cos(p.aa), s = Math.sin(p.aa); for (let i = 2; i < n; i++) R(g, full ? '#ffd84a' : '#ffffff', x + c * i * 11, y + 10 + s * i * 11, 2, 2); } if (p.st === 'fight') { if (ctl.includes(p.i) && (!P0 || P0 === p)) FQ.push([p, x]); else if (!ctl.includes(p.i)) bar(x - 16, y - 54, 32, p.cp || 0, p.cp > .6 ? '#5fe07a' : p.cp > .25 ? '#ffb02a' : '#ff4a3a', 4); } if (p.st === 'dive' && ctl.includes(p.i) && (!P0 || P0 === p) && Math.abs(p.x - W.boat.x) > 90 && p.x > 120) { const d = W.boat.x - p.x; TX.push({ s: (d < 0 ? '◄ ' : '') + 'Thuyền ' + Math.abs(Math.round(d / 6)) + ' m' + (d > 0 ? ' ►' : ''), x: vx + x, y: vy + y - 70, c: '#eafcff', keep: 1 }); } if (p.as) TX.push({ s: p.as === 1 ? 'Kéo!' : W.E && W.E.k === 'kra' ? 'Chém!' : 'Vá!', x: vx + x, y: vy + y - 50, c: '#ffe04a' }); if (p.rdy) TX.push({ s: 'zzz', x: vx + x + 8, y: vy + y - 46, c: '#fff' }); if (!P0 || P0 === p) prompts(p, vx + x, vy + y - 46); }
  FQ.splice(0).sort((a, b) => a[1] - b[1]).forEach(([p, x], i, A) => reelBox(p, A.length > 1 ? vw * (i ? .7 : .3) : portrait && P0 && split ? vw * .5 : clamp(x - p.dir * 44, vw * (portrait ? .34 : .42), vw * .66), vx, vy, vh));
  for (const f of floats) if (!f.r) TX.push({ s: f.s, x: vx + f.x - X, y: vy + f.y - Y - (1.8 - f.t) * 16, c: f.c, al: Math.min(1, f.t * 2), al2: 1 });
  for (let i = T0; i < TX.length; i++) TX[i].clip = [vx, vx + vw, vy, vy + vh];
  g.restore();
}
// Cột kéo cá
let reelOn = false; const FQ = [], RH = 132, reelS = memo(2, () => { const c = mk(30, RH + 8), q = c.getContext('2d'), h = RH + 8; R(q, '#17142a', 1, 0, 28, h); R(q, '#17142a', 0, 1, 30, h - 2); R(q, '#c4853f', 1, 1, 28, h - 2); R(q, '#f0bc6c', 2, 1, 26, 1); R(q, '#8a5426', 2, h - 3, 26, 2); R(q, '#17142a', 3, 3, 16, h - 6); for (let y = 0; y < RH; y++) R(q, mix('#5fc8e0', '#1c4f86', y / RH), 4, 4 + y, 14, 1); for (let i = 0; i < 16; i++) R(q, '#a8ecf4', 5 + hash(i, 61) * 11, 5 + hash(i, 62) * (RH - 4), 1 + (i & 1), 1); R(q, '#17142a', 20, 3, 7, h - 6); R(q, '#3a3450', 21, 4, 5, RH); return c; });
function reelBox(p, x, vx, vy, vh) {
  const bl = fightBar(p), X = Math.round(x - 15), Y = Math.round(portrait ? (split ? vh - RH - 30 : vh * .43) : Math.max(8, (vh - RH) / 2 - 12)), on = p.fy > p.by - .02 && p.fy < p.by + bl + .02, h = Math.round(bl * RH), y = Y + 4 + Math.round((1 - p.by - bl) * RH), F = FISH[p.fs], fc = RAR[F.r].c;
  g.drawImage(reelS(1), X, Y); g.globalAlpha = on ? .95 : .6; R(g, '#2f8a3c', X + 4, y, 14, h); R(g, on ? '#7ff07a' : '#58b860', X + 5, y + 1, 12, h - 2); g.globalAlpha = 1; R(g, '#d8ffd0', X + 6, y + 1, 10, 1); R(g, '#1f6a34', X + 5, y + h - 2, 12, 1);
  const fy = Y + 4 + Math.round((1 - p.fy) * RH) - 3 + (p.sg ? Math.round(Math.sin(W.t * 40)) : 0), k = fsh('#17142a', 1), f = fsh(F.r ? fc : '#fff6e0', 1), fx = X + 4; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.drawImage(k, fx + a, fy + b); g.drawImage(f, fx, fy); R(g, '#17142a', fx + 9, fy + 2, 1, 1);
  const c = clamp(p.cp, 0, 1), ch = Math.round(c * RH); R(g, c > .6 ? '#5fe07a' : c > .25 ? '#ffb02a' : '#ff4a3a', X + 21, Y + 4 + RH - ch, 5, ch); g.globalAlpha = .4; R(g, '#fff', X + 21, Y + 4 + RH - ch, 1, ch); g.globalAlpha = 1;
  if (p.sg) TX.push({ s: 'Cá vùng!', x: vx + X + 15, y: vy + Y - 6, c: '#ff8a6a', keep: 1 }); else if (S.gear.rod >= 1) TX.push({ s: `${F.n}, ${STY[styOf(F)]}`, x: vx + X + 15, y: vy + Y - 6, c: F.r ? fc : '#fff6e0', keep: 1 });
  const K = touch ? null : ctl.length > 1 && p.i ? ['Enter', 'Shift'] : ['E', 'Q'], tx = vx + X + 15, ty = vy + Y + RH + 16; if (K || cnt(S, 'caught') < 4) TX.push({ s: 'Giữ: ô lên, thả: ô rơi', k: K && K[0], x: tx, y: ty, c: '#ffd84a', keep: 1 }); if (K) TX.push({ s: 'Cắt dây', k: K[1], x: tx, y: ty + 12, c: '#ff9a7a', keep: 1 });
}
function bar(x, y, w, v, c, h = 3) { R(g, '#17142a', x - 1, y - 1, w + 2, h + 2); R(g, '#3a4460', x, y, w, h); R(g, c, x, y, w * clamp(v, 0, 1), h); g.globalAlpha = .4; R(g, '#fff', x, y, w * clamp(v, 0, 1), 1); g.globalAlpha = 1; }
const lookOf = i => S.sp[i] && SKINS[S.sp[i]] ? { ...LOOK[i], ...SKINS[S.sp[i]].o } : LOOK[i], lookK = i => 'p' + i + (S.sp[i] || '');
function drawP(p, x, y, X, Y, tm) {
  const f = (tm * 8 | 0) & 3; let L = lookOf(p.i), K = lookK(p.i); let pose = 'idle', fr = (tm * 1.6 + p.i * .5 | 0) & 1; if (p.st === 'walk') { if (p.as) { pose = 'reel'; fr = f & 1; } else if (p.mv) { pose = 'walk'; fr = f; } if (p.hand) pose = 'carry'; } if (p.st === 'helm' || p.st === 'net' || p.st === 'cook') pose = 'steer'; if (p.st === 'cast' || p.st === 'line') { pose = 'fish'; fr = 0; } if (p.st === 'fight') { pose = 'reel'; fr = f & 1; }
  let sl = { suit: 3, jump: 3, climb: 3, don: 1 + p.ck * 2.99 | 0, doff: 3 - p.ck * 2.99 | 0 }[p.st] || 0; if (sl) { L = { ...L, suit: sl, hat: sl > 2 ? 'none' : L.hat, shirt: '#2c3f60', sh2: '#1a2438', pants: '#22304a', scarf: L.shirt }; K += 'S' + sl; if (p.st === 'suit' && p.mv) { pose = 'walk'; fr = f; } else if (p.st === 'don' || p.st === 'doff' || p.st === 'climb') { pose = 'reel'; fr = f & 1; } }
  if (p.st === 'climb') { const k = 1 - p.ck, d = -p.dir; if (p.onb) { for (const a of [0, 5]) R(g, '#c8a060', x + d * 3 + a - 2, y - 6, 1, 36); for (let i = 0; i < 6; i++) R(g, '#e8c888', x + d * 3 - 2, y - 3 + i * 6, 6, 1); } y += k * 30; }
  if (p.st === 'jump') { if (!p.ck) { pose = 'walk'; fr = f; } else { const k = p.ck, end = p.onb ? 12 : 26; y += end * k * k - Math.sin(k * Math.PI) * 24; if (k > .45) { const s = human(lookOf(p.i), lookK(p.i), 'swim', f, p.dir); g.save(); g.translate(Math.round(x), Math.round(y) - 14); g.rotate(p.dir * (k - .3) * 1.1); g.drawImage(s, -20, -14); g.restore(); return; } } }
  if (p.st !== 'climb' && !(p.st === 'jump' && p.ck)) shade(Math.round(x), Math.round(y) - 1); g.drawImage(human(L, K, pose, fr, p.dir), Math.round(x) - 13, Math.round(y) - 36);
  if (['cast', 'line', 'fight'].includes(p.st)) { const d = p.dir, bd = p.st === 'cast' ? -10 * p.pw : p.st === 'fight' ? 5 : 0; const hx = x + d * 9, hy = y - 18, mx = x + d * (18 + bd * .4), my = y - 34 + (bd > 0 ? bd * .4 : 0), tx = p.st === 'cast' ? x + d * (20 - p.pw * 34) : x + d * (p.st === 'fight' ? 22 : 25), ty = p.st === 'cast' ? y - 40 : y - (p.st === 'fight' ? 35 - Math.sin(tm * 18) : 41); const c = ['#c88a4a', '#a8502c', '#4a5468', '#c8d4dc', '#4ff0d0', '#ffc83c', '#ff8af0'][S.gear.rod]; pline(g, x + d * 3, y - 13, hx, hy, '#4a2c22'); pline(g, hx, hy, mx, my, c); pline(g, mx, my, tx, ty, c); R(g, '#d8dce4', hx, hy + 1, 3, 3); }
}
function prompts(p, x, y) { if (!ctl.includes(p.i) || UI.open || p.st === 'fight') return; const C = ctx(p), key = touch ? null : ctl.length > 1 ? [['E', 'Q', 'F'], ['Enter', 'Shift', '↓']][p.i] : ['E', 'Q', 'F']; const L = []; if (C.a) L.push([C.a[0], '#ffd84a', key && key[0]]); if (C.b) L.push([C.b[0], '#ff9a7a', key && key[1]]); if (C.d) L.push([C.d[0], '#8fe8f4', key && key[2]]); if (touch) return; const m = W.P[0]; if (p.i && ctl.length > 1 && m.on && m.pl === p.pl && m.st !== 'dive' && p.st !== 'dive' && Math.abs(absX(m) - absX(p)) < 120) { const M = ctx(m); y -= 12 * (!!M.a + !!M.b + !!M.d); } L.reverse().forEach((l, i) => TX.push({ s: l[0], k: l[2], x, y: y - i * 11, c: l[1] })); }

/* ---------- Làng ---------- */
// Nhà cửa, đất, kè, cầu tàu đứng yên: vẽ một lần vào ảnh rộng rồi cắt phần nhìn thấy
let vilC = null, vilK = -1; const VLX = -1260, VLW = 1410;
function villS() {
  if (vilK === S.gear.rest) return vilC; vilK = S.gear.rest; const c = mk(VLW, 232), o = g, X = VLX, gy = 164, vw = VLW; g = c.getContext('2d');
  const kx = KA[2]; g.drawImage(kx, 0, 0, 420, 164, -1240 - X, gy - 158, 420, 164); g.drawImage(kx, 420, 0, 440, 164, -900 - X, gy - 150, 440, 164);
  for (const [x, i] of [[-1165, 1], [-1032, 2], [-898, 0], [-762, 1], [-625, 0], [-502, 1], [-375, 2], [-252, 0], [-138, 1], [-16, 2]]) g.drawImage(TREE[i], x - 40 - X, gy - 98);
  for (const b of BUILD) { const x = b.x - 61 - X; if (x > vw || x < -130) continue; g.drawImage(bld(b.id), x, gy - 119); }
  // dây đèn lồng
  for (let i = 0; i < 8; i++) { const a = [-505, -378, -252, -138, -628, -762, -898, -1032][i] - X, b = a + 55; for (const [p, q] of [[a - 26, a + 28]]) { pline(g, p, gy - 66, q, gy - 66, '#4a2c22', 9); for (let k = 1; k < 4; k++) { const lx = lerp(p, q, k / 4), ly = gy - 66 + 36 * (k / 4) * (1 - k / 4), c = ['#e8402f', '#ffb52a', '#e8402f'][k - 1]; R(g, '#17142a', lx - 4, ly, 9, 9); R(g, c, lx - 3, ly + 1, 7, 7); R(g, mix(c, '#ffffff', .45), lx - 1, ly + 1, 2, 7); R(g, '#e8c65a', lx, ly + 9, 1, 3); } } }
  // nền đất và kè đá
  const x1 = Math.min(vw, 40 - X); for (let x = 0; x < x1; x++) { const wx = x + X; R(g, hash(wx, 1) > .5 ? '#e0c890' : '#d4b87c', x, gy, 1, 5); if (hash(wx, 2) > .78) R(g, '#7fb452', x, gy - 1 - hash(wx, 3) * 3, 1, 4); }
  for (let r = 0; r < 7; r++) for (let i = Math.floor(X / 14) - 1; i < (40) / 14; i++) { const x = i * 14 + (r % 2) * 7 - X, y = gy + 5 + r * 6; if (x > vw) break; const q = ['#a49c94', '#948a86', '#b4aca0', '#857c7c'][hash(i, r) * 4 | 0], w = Math.min(13, 40 - X - x); if (w < 1) continue; R(g, '#5a5054', x, y, w + 1, 6); R(g, r > 2 ? mix(q, '#3f7a6c', .45) : q, x, y, w, 5); R(g, mix(q, '#ffffff', .25), x, y, w, 1); }
  // cầu tàu
  for (const px of [52, 74, 92]) { R(g, '#4a3024', px - X, gy + 4, 5, 60); R(g, '#7a5236', px - X, gy + 4, 2, 60); }
  for (let i = 0; i < 10; i++) { R(g, i % 2 ? '#b07a48' : '#a06c3e', 30 + i * 7 - X, gy, 7, 5); R(g, '#d8a468', 30 + i * 7 - X, gy, 6, 1); R(g, '#5a3a28', 36 + i * 7 - X, gy, 1, 5); }
  R(g, '#6a4630', 94 - X, gy - 14, 4, 16); R(g, '#e8dcc0', 93 - X, gy - 10, 6, 3); R(g, '#6a4630', 42 - X, gy - 40, 3, 40); R(g, '#17142a', 38 - X, gy - 48, 11, 11); R(g, '#ffd86a', 39 - X, gy - 47, 9, 9); R(g, '#fff6cc', 41 - X, gy - 45, 4, 5);
  for (const [x, i] of [[-10, 0], [-24, 1], [6, 2]]) { R(g, '#6a4630', x - X - 6, gy - 11, 13, 11); R(g, '#b07a48', x - X - 5, gy - 10, 11, 9); R(g, '#d8a468', x - X - 5, gy - 10, 11, 2); R(g, '#6a4630', x - X - 5, gy - 5, 11, 1); }
  g = o; return vilC = c;
}
function village(X, Y, vw, vh, tm, n) {
  const gy = GND - Y;
  const lit = n || S.time > 17.8, a0 = Math.max(0, X - VLX), dx = Math.max(0, VLX - X), w0 = Math.min(vw - dx, VLW - a0); if (w0 > 0) g.drawImage(villS(), a0, 0, w0, 232, dx, gy - 164, w0, 232);
  for (const b of BUILD) { const x = b.x - 61 - X; if (x > vw || x < -130) continue; TX.push({ s: b.n, clip: VC, x: VX + x + 61, y: VY + gy - 98 - (b.id === 'rest' ? 10 : 0), c: '#fff6e0', world: 1 }); if (lit) LI.push([x + 60, gy - 30, 78, '#ffb45a'], [x + 30, gy - 46, 36, '#ffd894'], [x + 92, gy - 46, 36, '#ffd894']); }
  if (lit) for (const e of [-505, -378, -252, -138, -628, -762, -898, -1032]) for (let k = 1; k < 4; k++) { const x = e - 26 + 13.5 * k - X; if (x > -30 && x < vw + 30) LI.push([x, gy - 62 + 9 * k * (1 - k / 4), 26, k === 2 ? '#ffb52a' : '#e8402f']); } LI.push([43 - X, gy - 42, 70, '#ffd07a']);
  gVill(X, gy, vw, tm, n); villTu(X, gy, tm);
}
/* ---------- Trong nhà hàng ---------- */
let roomC = null, roomK = '';
function room() {
  const k = S.gear.seat + ',' + S.gear.deco + ',' + S.gear.kit + (isNight() ? 'n' : ''); if (k === roomK) return roomC; roomK = k; roomC = mk(420, 230); const q = roomC.getContext('2d'), T = tod(S.time), D = S.gear.deco;
  R(q, '#4a2a2c', 0, 0, 420, 230); // cửa sổ mở ra vịnh
  for (let y = 0; y < 100; y++) R(q, mix(T[0], T[1], y / 74), 60, 14 + y, 300, 1); q.drawImage(KA[1], 60, 0, 300, 116, 60, -24, 300, 116); for (let y = 0; y < 30; y++) R(q, mix(mix(T[1], '#5fc8dc', .5), '#1c6f9c', y / 30), 60, 88 + y, 300, 1); for (let i = 0; i < 40; i++) R(q, '#dff8f8', 60 + hash(i, 1) * 290, 90 + hash(i, 2) * 26, 3 + hash(i, 3) * 6, 1); q.globalCompositeOperation = 'multiply'; R(q, T[2], 60, 14, 300, 104); q.globalCompositeOperation = 'source-over';
  const wd = (x, y, w, h, a, b) => { R(q, a, x, y, w, h); for (let i = 0; i < h; i += 7) { R(q, b, x, y + i, w, 1); for (let j = 0; j < w; j += 23) if (hash(i + x, j) > .5) R(q, b, x + j, y + i + 3, 8, 1); } };
  wd(0, 0, 60, 130, '#8c4a34', '#6a3428'); wd(360, 0, 60, 130, '#8c4a34', '#6a3428'); for (const x of [58, 156, 256, 356]) { R(q, '#4a2620', x, 0, 7, 128); R(q, '#a8583a', x, 0, 2, 128); } R(q, '#5a2e26', 0, 0, 420, 14); R(q, '#a8583a', 0, 11, 420, 3); R(q, '#e8b84a', 0, 14, 420, 1);
  R(q, '#6a3a2a', 66, 44, 286, 5); R(q, '#b06a40', 66, 44, 286, 1); for (let i = 0; i < 38; i++) { const x = 72 + i * 7.3, h = 9 + hash(i, 4) * 9, c = ['#3f8f5a', '#c44a3c', '#e8b84a', '#4a7fc0', '#8c5ab0', '#d8d0c0'][hash(i, 5) * 6 | 0]; if (hash(i, 6) > .16) { R(q, '#17142a', x - 1, 43 - h, 6, h + 1); R(q, c, x, 44 - h, 4, h); R(q, mix(c, '#ffffff', .4), x, 44 - h, 1, h); R(q, '#f4e8c8', x, 44 - h * .5, 4, 3); R(q, c, x + 1, 41 - h, 2, 3); } }
  // sàn sau quầy, bếp, trà
  wd(0, 126, 420, 6, '#a86a44', '#7c4a34'); R(q, '#3c4a5c', 376, 72, 44, 58); R(q, '#5a6c80', 376, 72, 44, 5); R(q, '#1c2434', 382, 94, 32, 16); R(q, '#ff7a2a', 386, 102, 5, 6); R(q, '#ffc83c', 394, 100, 6, 8); R(q, '#ff7a2a', 404, 102, 5, 6); R(q, '#aab8c4', 384, 58, 14, 12); R(q, '#7c8a98', 384, 58, 14, 3); R(q, '#dfe8ec', 402, 64, 14, 6); R(q, '#dfe8ec', 398, 65, 5, 2); R(q, '#6a7888', 378, 22, 42, 18); R(q, '#8c9aa8', 378, 22, 42, 3); if (S.gear.kit) { R(q, '#e8483a', 380, 80, 8, 4); R(q, '#5fe07a', 391, 80, 4, 4); }
  R(q, '#6a4630', 28, 92, 30, 36); R(q, '#b07a48', 28, 92, 30, 4); R(q, '#c8a068', 33, 74, 16, 18); R(q, '#e8c890', 35, 74, 4, 18); R(q, '#6ab04a', 34, 71, 14, 3); R(q, '#8c5a34', 49, 82, 5, 2); R(q, '#e8f4ee', 50, 87, 5, 5);
  R(q, '#2a1a1c', 2, 66, 22, 62); R(q, '#e0b060', 4, 68, 18, 60); R(q, '#f4d890', 4, 68, 18, 8); R(q, '#d8412f', 0, 60, 27, 7);
  // đèn, trang trí
  for (let i = 0; i < (D ? 7 : 4); i++) { const x = D ? 74 + i * 45 : 90 + i * 80; R(q, '#2a1a1c', x, 14, 1, 8); if (D) { R(q, '#17142a', x - 6, 21, 13, 13); R(q, D > 1 ? '#ffb52a' : '#e8402f', x - 5, 22, 11, 11); R(q, '#ffe08a', x - 2, 22, 4, 11); R(q, '#e8c65a', x - 1, 34, 2, 5); } else { R(q, '#6a6a5a', x - 5, 21, 11, 4); R(q, '#ffe8a0', x - 3, 25, 7, 4); } }
  if (D > 1) for (let i = 0; i < 40; i++) { const x = 60 + hash(i, 70) * 110, y = 14 + hash(i, 71) * 20 * (1 - (x - 60) / 130); R(q, ['#ff9cc0', '#ffc4d8', '#e8709c'][i % 3], x, y, 4, 3); }
  // quầy
  R(q, '#17142a', 58, 116, 296, 50); wd(59, 124, 294, 41, '#c07a44', '#94582f'); R(q, '#e8b070', 56, 117, 300, 7); R(q, '#ffd8a0', 56, 117, 300, 2); R(q, '#8c5430', 56, 123, 300, 2); R(q, '#3c4a5c', 338, 110, 30, 7); R(q, '#8c9aa8', 338, 110, 30, 2);
  for (let y = 0; y < 66; y += 11) for (let x = 0; x < 420; x += 22) { R(q, ((x / 22 + y / 11) & 1) ? '#8f4a3c' : '#a4584a', x, 165 + y, 22, 11); R(q, '#7a3c34', x, 165 + y, 22, 1); }
  for (let i = 0; i < GEAR.seat.v[S.gear.seat]; i++) { const x = seatX(i); R(q, '#5a3424', x - 7, 200, 3, 18); R(q, '#5a3424', x + 5, 200, 3, 18); R(q, '#d8412f', x - 9, 194, 19, 6); R(q, '#ff7a5a', x - 9, 194, 19, 2); }
  return roomC;
}
function rest(vx, vy, vw, vh, p) {
  const Q = W.R, tm = W.t, rx = vw >= 420 ? (vw - 420) / 2 | 0 : -clamp(p.x - vw / 2, 0, 420 - vw) | 0, ry = Math.max(vh - 230 > 0 ? (vh - 230) * .42 | 0 : vh - 230 + 8, vh - 250) - (touch && !portrait ? 22 : 0);
  g.save(); g.beginPath(); g.rect(vx, vy, vw, vh); g.clip(); g.translate(vx, vy); R(g, '#2c1a20', 0, 0, vw, vh); for (let y = ry - 9; y > -9; y -= 9) R(g, '#3a2228', 0, y, vw, 1); for (let y = 0; ry + 230 + y < vh; y += 11) for (let x = rx - 440; x < vw; x += 22) R(g, (((x - rx) / 22 + y / 11) & 1) ? '#8f4a3c' : '#a4584a', x, ry + 230 + y, 22, 11);
  g.drawImage(room(), rx, ry); g.translate(rx, ry); const ox = vx + rx, oy = vy + ry;
  if (Q.fire) { for (let i = 0; i < 9; i++) { const fh = 12 + Math.sin(tm * 11 + i * 2) * 8 + 14 * Q.fire; R(g, '#ff5a1f', 378 + i * 4, 96 - fh, 4, fh); R(g, '#ffc83c', 379 + i * 4, 96 - fh * .5, 2, fh * .5); } if (Math.random() < .4) puff(396, 70, 1, '#6a6a72', 8, 30); TX.push({ s: 'Cháy bếp!', x: ox + 396, y: oy + 40, c: '#ff8a5a', z: 1.2 }); }
  if (S.gear.chef) g.drawImage(human({ skin: '#d8a078', hat: 'none', shirt: '#fff', sh2: '#d6dce4', pants: '#34405c', hair: '#888', chef: 1 }, 'chef', 'steer', (tm * 2 | 0) & 1, 1), 358, 92);
  for (const p of W.P) if (p.on && p.pl === 'r') { drawP(p, p.x, 128, 0, 0, tm); if (p.hand) g.drawImage(p.hand === 'tra' ? itemS('tra') : plate(FI[p.hand].i), p.x + p.dir * 12 - (p.hand === 'tra' ? 10 : 14) | 0, 94); if (p.st === 'cook') { bar(p.x - 16, 78, 32, p.ck, '#ffb02a', 4); if (Math.random() < .3) puff(p.x + 8, 100, 1, '#fff', 8, 20); } }
  g.drawImage(roomC, 56, 116, 300, 50, 56, 116, 300, 50); g.drawImage(roomC, 338, 109, 30, 8, 338, 109, 30, 8); Q.pass.forEach((d, i) => g.drawImage(plate(FI[d].i), 332 - i * 5 + 8, 94 - i * 3));
  for (const c of Q.c) { const x = seatX(c.s); g.drawImage(human(custLook(c.l), 'c' + c.l, 'sitback', 0, c.l % 2 ? 1 : -1), x - 14, 168); if (c.st === 1) { const hot = c.p < 12, bb = Math.sin(tm * (hot ? 9 : 2) + c.s) * 1; R(g, '#17142a', x - 16, 131 + bb, 33, 29); R(g, hot ? '#ffd0b8' : '#fffaec', x - 15, 132 + bb, 31, 27); R(g, hot ? '#ffd0b8' : '#fffaec', x - 3, 159 + bb, 6, 4); const s = c.d === 'tra' ? itemS('tra') : plate(FI[c.d].i); g.drawImage(s, x - s.width / 2 | 0, 133 + bb | 0); R(g, '#d8d0c0', x - 12, 154 + bb, 25, 3); R(g, c.p > 26 ? '#4fc06a' : c.p > 13 ? '#ffb02a' : '#e8402f', x - 12, 154 + bb, 25 * clamp(c.p / 40, 0, 1), 3); if (c.c) R(g, '#4fc06a', x + 10, 133 + bb, 5, 5); if (c.v) g.drawImage(itemS('sao'), x - 24, 122 + bb | 0); } else { g.drawImage(c.d === 'tra' ? itemS('tra') : plate(FI[c.d].i), x - 13, 102); if ((tm * 2 + c.s | 0) % 2) { R(g, '#ff5a7a', x + 8, 160, 5, 4); R(g, '#ff5a7a', x + 9, 163, 3, 2); } } }
  for (const q of parts) R(g, q.c, q.x, q.y, 2, 2);
  g.globalCompositeOperation = 'multiply'; R(g, isNight() ? '#f0c8b0' : '#fff0e0', -rx, -ry, vw, vh); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .16; for (let i = 0; i < 4; i++) g.drawImage(glow('#ffb45a'), 40 + i * 85, -14, 130, 130); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  TX.push({ s: Q.on ? (Q.t > 0 ? `Còn ${Math.ceil(Q.t)} giây` : 'Khách cuối') : S.svc >= S.day ? 'Hôm nay đã phục vụ xong' : S.time < 16 ? 'Mở cửa từ 16:00' : 'Sẵn sàng đón khách', x: ox + 210, y: oy + 60, c: '#ffe08a', z: 1.15 }); TX.push({ s: 'Trà đá', x: ox + 42, y: oy + 66, c: '#fff6e0' }); TX.push({ s: 'Bếp', x: ox + 398, y: oy + 50, c: '#fff6e0' });
  for (const p of W.P) if (p.on && p.pl === 'r') prompts(p, ox + p.x, oy + 82);
  for (const f of floats) if (f.r) TX.push({ s: f.s, x: ox + f.x, y: oy + f.y - (1.8 - f.t) * 14, c: f.c, al: Math.min(1, f.t * 2) });
  g.restore();
}
/* ---------- Máy quay ---------- */
const cams = [{}, {}, {}]; let split = false;
const vigSkip = () => ctl.every(i => W.P[i].pl === 'r');
function focus(p, vh) { const K = touch && !portrait ? .59 : .66; let x = absX(p), y = -K * vh; const B = W.boat; if (p.st === 'line' || p.st === 'fight') { x += p.hx * .5; y = Math.max(y, p.hy - vh * (touch ? .52 : .7)); } else if (p.st === 'dive') y = Math.max(y, p.y - vh * .5); else if (p.st === 'net') { x -= B.dir * 40; y = Math.max(y, B.nd - vh * .72); } else if (p.st === 'helm') { { const m = lo.width * (portrait ? .2 : .3); x += clamp(B.dir * 50 + B.v * .2, -m, m); } if (B.net) y = Math.max(y, Math.min(B.nd - vh * .72, -.3 * vh)); } y = Math.min(y, Math.max(-K * vh, bed(x) + (touch ? 100 : 46) - vh)); if (p.onb && p.st !== 'dive' && p.st !== 'helm') { const m = lo.width * (portrait ? .15 : .3); x += clamp(B.v * .2, -m, m); } if (portrait && W.E && p.onb && p.st !== 'dive' && ((W.E.k === 'bos' && Math.abs(W.E.x - B.x) < 260) || (W.E.k === 'gap' && Math.abs(W.E.x - B.x) < 120))) x = B.x + Math.sign(W.E.x - B.x) * 46; return { x, y }; }
function follow(c, t, dt) { if (c.x === undefined || Math.abs(c.x - t.x) > 500) { c.x = t.x; c.y = t.y; } else { const k = 1 - Math.pow(.02, dt); c.x += (t.x - c.x) * k; c.y += (t.y - c.y) * k; } }
function draw(dt) {
  seaLook();  fxTick(dt);
  $('quest').hidden = touch && ctl.some(i => W.P[i].pl === 'r'); { const r = mode !== 'menu' && ctl.some(i => W.P[i].st === 'fight'); if (r !== reelOn) { reelOn = r; document.body.classList.toggle('reel', r); } }
  TX = []; const w = lo.width, h = lo.height; for (let i = parts.length; i--;) { const q = parts[i]; q.t -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += q.g * dt; if (q.t < 0 || (q.g < 0 && q.y < 1 && W.P.some(p => p.st === 'dive'))) parts.splice(i, 1); } for (let i = floats.length; i--;) if ((floats[i].t -= dt) < 0) floats.splice(i, 1);
  if (mode === 'menu') { follow(cams[0], { x: 210 + Math.sin(performance.now() / 9000) * 14, y: -.68 * h }, 1); world(0, 0, w, h, cams[0].x, cams[0].y); TX = TX.filter(t => t.world); TX = []; }
  else { const vis = ctl.map(i => W.P[i]).filter(p => p.on); const one = (p, x, y, vw, vh, c) => { if (p.pl === 'r') rest(x, y, vw, vh, p); else { follow(c, focus(p, vh), dt); world(x, y, vw, vh, c.x, c.y, p); } };
    let sp = false; if (vis.length > 1) { const [a, b] = vis, fa = focus(a, h), fb = focus(b, h), dx = Math.abs(fa.x - fb.x), dy = Math.abs(fa.y - fb.y), m = split ? .8 : 1; sp = a.pl !== b.pl || (a.pl === 'w' && (dx > (w - 80) * m || dy > h * .4 * m)); if (!sp) { if (a.pl === 'r') rest(0, 0, w, h, { x: (a.x + b.x) / 2 }); else { follow(cams[2], { x: (fa.x + fb.x) / 2, y: Math.max(fa.y, fb.y) }, dt); world(0, 0, w, h, cams[2].x, cams[2].y); } } }
    if (sp !== split) { split = sp; if (sp) { delete cams[0].x; delete cams[1].x; } else delete cams[2].x; }
    if (vis.length === 1) one(vis[0], 0, 0, w, h, cams[0]); else if (sp) { if (portrait) { const q = h >> 1; one(vis[0], 0, 0, w, q - 1, cams[0]); one(vis[1], 0, q + 1, w, h - q - 1, cams[1]); R(g, '#fff6e0', 0, q - 1, w, 2); } else { const q = w >> 1; one(vis[0], 0, 0, q - 1, h, cams[0]); one(vis[1], q + 1, 0, w - q - 1, h, cams[1]); R(g, '#fff6e0', q - 1, 0, 2, h); } } }
  if (mode === 'menu' || !vigSkip()) vignette(); drawTX();
}
