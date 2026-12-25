// Toàn bộ hình pixel được vẽ bằng code, không dùng ảnh ngoài.
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };
const rgbOf = {}; const rgb = h => rgbOf[h] || (rgbOf[h] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(lerp(v, q[i], t)).toString(16).padStart(2, '0')).join(''); };
const R = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
function pline(g, x0, y0, x1, y1, c, sag = 0) {
  g.fillStyle = c; const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= n; i++) { const t = i / n; g.fillRect(Math.round(lerp(x0, x1, t)), Math.round(lerp(y0, y1, t) + sag * 4 * t * (1 - t)), 1, 1); }
}
function outline(c, col) {              // viền tối quanh hình
  const o = mk(c.width + 2, c.height + 2), g = o.getContext('2d');
  for (const [x, y] of [[0, 1], [2, 1], [1, 0], [1, 2]]) g.drawImage(c, x, y);
  g.globalCompositeOperation = 'source-in'; R(g, col, 0, 0, o.width, o.height);
  g.globalCompositeOperation = 'source-over'; g.drawImage(c, 1, 1); return o;
}
function flip(c) { const o = mk(c.width, c.height), g = o.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); return o; }

/* ---------- Cá ---------- */
function fishFrame(f, ph) {
  const a = f.a, K = f.kind;
  if (K === 'squid') return squid(a, ph); if (K === 'crab') return crab(a, ph); if (K === 'lob') return lobster(a, ph);
  if (K === 'octo') return octo(a, ph); if (K === 'ray') return ray(a, ph);
  const tl = a.tail === 'none' ? 3 : Math.max(3, Math.round(a.eel ? a.L * .08 : a.L * .22)), pad = 12, bill = a.bill || 0;
  const w = a.L + tl + pad * 2 + bill, h = a.H + pad * 2 + (a.eel ? 8 : 0), c = mk(w, h), g = c.getContext('2d'), cy = h / 2, x0 = pad + tl;
  const prof = t => { const nose = a.nose ? .55 : .8, u = Math.pow(t, a.eel ? .45 : .82); let p = Math.pow(Math.sin(Math.PI * clamp(u, 0, 1)), nose);
    if (a.eel) p = Math.min(1, t * 2.2 + .15) * Math.min(1, (1 - t) * 9 + .25); else if (t < .3) p = Math.max(p, .24); return p * a.H / 2; };
  const bend = t => a.eel ? Math.sin(t * 7 + ph) * 3 * (1.1 - t) : Math.sin(ph) * Math.pow(1 - t, 2) * Math.min(3, a.L / 12);
  const D = mix(a.b, '#0c1024', .35), dk = mix(a.f, a.b, .5);
  // đuôi
  if (a.tail !== 'none') for (let i = 0; i < tl; i++) { const t = 1 - i / tl, k = a.tail === 'round' ? Math.sqrt(t) * .5 : .18 + t * .75, hh = Math.max(1, a.H * (a.eel ? .4 : k * .85)), notch = a.tail === 'round' || a.eel ? 0 : t * t * hh * .7, yy = cy + bend(-t * .25);
    for (let y = -hh; y <= hh; y++) if (Math.abs(y) >= notch) R(g, (Math.round(y) + i) % 3 ? a.f : dk, x0 - tl + i, Math.round(yy + y)); }
  // vây lưng / bụng
  const top = (t, n, col) => { const x = Math.round(x0 + t * a.L), y = Math.round(cy + bend(t) - prof(t)); for (let j = 0; j <= n; j++) R(g, (x + j) % 3 ? col : dk, x, y - j); };
  const bot = (t, n, col) => { const x = Math.round(x0 + t * a.L), y = Math.round(cy + bend(t) + prof(t)); for (let j = 0; j <= n; j++) R(g, (x + j) % 3 ? col : dk, x, y + j); };
  for (let x = 0; x < a.L; x++) { const t = x / a.L; let n = 0;
    if (a.dors === 'long') n = t > .08 && t < .86 ? Math.max(1, a.H * .2 + (a.crest && t > .8 ? 6 : 0)) : 0;
    else if (a.dors === 'spiky') n = t > .2 && t < .72 ? a.H * .34 * (x % 3 ? .55 : 1.1) : 0;
    else if (a.dors === 'sail') n = t > .5 && t < .74 ? (t - .5) * 4.2 * a.H * .8 : 0;
    else if (a.dors === 'shark') n = t > .44 && t < .64 ? (1 - Math.abs(t - .47) * 5.4) * a.H * .75 : 0;
    else n = t > .4 && t < .66 ? (t - .36) * a.H * 1.1 : 0;
    if (a.moon) { if (t > .06 && t < .24) { top(t, a.H * .42, a.f); bot(t, a.H * .42, a.f); } } else { if (n > .5) top(t, n, a.f); if (t > .24 && t < .42 && !a.eel) bot(t, (t - .18) * a.H * .9, a.f); }
    if (a.fins && x % 3 === 0 && t < .4) { top(t, 1, a.f); bot(t, 1, a.f); }
    if (a.spike && x % 3 === 0 && t > .15 && t < .8) { top(t, 2, a.c); bot(t, 2, a.b); } }
  // thân
  for (let x = 0; x < a.L; x++) { const t = x / a.L, hh = prof(t), yy = cy + bend(t);
    for (let y = Math.round(yy - hh); y <= Math.round(yy + hh); y++) { const v = hh ? (y - yy) / hh : 0, di = (x + y) & 1 ? .12 : -.12;
      let q = v + di < -.42 ? a.b : v + di < .38 ? a.s : a.u; if (v < -.78) q = D; else if (v > -.34 && v < -.12 && t > .2 && t < .8) q = mix(a.s, '#ffffff', .32);
      const P = a.pat;
      if (P === 'line' && Math.abs(v + .08) < (a.H < 6 ? .3 : .15) && t < .74) q = a.c;
      if (P === 'spot' && v < .45 && t < .76 && hash((x / 2.4) | 0, (y - cy + 40) / 2.4 | 0) > .74) q = a.c;
      if (P === 'rows' && v > -.5 && v < .5 && t < .72 && (y & 3) === 1 && x % 4) q = a.c;
      if (P === 'tiger' && v < .25 && t < .76 && (x + ((y * .7) | 0)) % 5 < 1.5) q = a.c;
      if (P === 'bars' && t < .97 && [.18, .45, .8].some(b => Math.abs(t - b) < .055)) q = a.c;
      if (P === 'scale' && v < .6 && t < .76 && ((x + (y & 2)) % 4 === 0)) q = mix(a.b, a.s, .4);
      if (P === 'clown') { const b = Math.min(...[.14, .46, .76].map(k => Math.abs(t - k))); if (b < .06) q = a.c; else if (b < .11) q = '#3a1c14'; }
      R(g, q, x0 + x, y); } }
  const ex = Math.round(x0 + a.L * .86), ey = Math.round(cy + bend(.86) - a.H * .13);
  if (a.L > 13) for (let y = -a.H * .28; y < a.H * .28; y++) R(g, mix(a.s, a.b, .55), x0 + a.L * .72 - Math.round(y * y / a.H * .8), cy + y);
  if (a.gills) for (let i = 0; i < 3; i++) R(g, a.c, x0 + a.L * .7 - i * 3, cy - 3, 1, 5);
  // vây ngực
  const px = Math.round(x0 + a.L * .62), pl = Math.max(2, a.H * (a.wing ? 1.1 : .3)), fl = Math.sin(ph) > 0 ? 1 : 0;
  if (!a.eel) for (let i = 0; i < pl; i++) R(g, i % 2 ? a.f : mix(a.f, '#ffffff', .25), px - i - 2, Math.round(cy + 1 + (a.wing ? -i * .45 + fl : i * .5 + fl)), 2, Math.max(1, a.wing ? 4 - i * .15 : 2));
  if (bill) { R(g, a.b, x0 + a.L - 1, cy - 1, bill, 1); R(g, a.s, x0 + a.L - 1, cy, bill * .6, 1); }
  if (a.H > 9) { R(g, '#fff', ex - 1, ey - 1, 3, 3); R(g, '#10131f', ex, ey - 1, 2, 2); R(g, '#fff', ex, ey - 1); } else { R(g, '#fff', ex, ey - 1, 2, 2); R(g, '#10131f', ex + 1, ey - 1, 1, 2); }
  if (a.teeth) { for (let i = 0; i < 7; i++) R(g, i % 2 ? '#fff' : '#1a0f24', x0 + a.L - 8 + i, cy + 4, 1, i % 2 ? 3 : 2); } else if (a.H > 7) R(g, D, x0 + a.L - 3, cy + 2, 3, 1);
  if (a.lamp) { pline(g, x0 + a.L * .7, cy - a.H * .45, x0 + a.L + 3, cy - a.H * .8, a.b, -4); R(g, a.c, x0 + a.L + 2, cy - a.H * .8, 4, 4); R(g, '#fff', x0 + a.L + 3, cy - a.H * .8 + 1, 2, 2); }
  if (a.whisk) { pline(g, x0 + a.L - 2, cy + 2, x0 + a.L - 14, cy + 12, a.f, 4); pline(g, x0 + a.L - 4, cy - 6, x0 + a.L - 12, cy - 15, a.c, -2); pline(g, x0 + a.L - 8, cy - 7, x0 + a.L - 17, cy - 13, a.c, -2); }
  return outline(c, mix(a.b, '#0a0e22', .72));
}
function squid(a, ph) {
  const w = a.L + 20, h = a.H + 16, c = mk(w, h), g = c.getContext('2d'), cy = h / 2, bl = a.L * .55, x0 = 6;
  for (let i = 0; i < 7; i++) { const l = a.L * (i % 3 ? .4 : .62), y0 = cy + (i - 3) * a.H * .09; for (let j = 0; j < l; j++) R(g, j % 4 === 3 ? a.u : i % 2 ? a.s : a.b, x0 + bl + 5 + j, Math.round(y0 + Math.sin(ph + j * .25 + i) * j * .09 + (i - 3) * j * .035), 1, a.H > 14 && j < l * .6 ? 2 : 1); }
  for (let x = 0; x < bl; x++) { const t = x / bl, hh = Math.min(1, t * 1.7 + .1) * a.H * .42; if (t < .42) R(g, a.f, x0 + x, cy - a.H * .62 * Math.sin(t / .42 * Math.PI) - 1, 1, a.H * 1.24 * Math.sin(t / .42 * Math.PI) + 2);
    for (let y = -hh; y <= hh; y++) { const v = y / hh; R(g, hash(x >> 1, (y + 30) >> 1) > .8 ? a.c : v < -.4 ? a.b : v < .4 ? a.s : a.u, x0 + x, cy + y); } }
  R(g, a.s, x0 + bl, cy - a.H * .28, 6, a.H * .56); const e = a.H > 14 ? 5 : 3; R(g, '#fff', x0 + bl + 1, cy - e / 2, e, e); R(g, '#141020', x0 + bl + 2, cy - e / 2 + 1, e - 2, e - 2);
  return outline(c, mix(a.b, '#0a0e22', .7));
}
function crab(a, ph) {
  const w = a.L + 18, h = a.H + 14, c = mk(w, h), g = c.getContext('2d'), cx = w / 2, cy = h / 2 + 1, k = Math.sin(ph) > 0 ? 1 : 0;
  for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) { const lx = cx + s * (a.L * .3 + i * 2); pline(g, lx, cy + 1, lx + s * (5 + i), cy - 1 + i * 2, a.b); pline(g, lx + s * (5 + i), cy - 1 + i * 2, lx + s * (6 + i), cy + a.H * .45 + (i + k) % 2, a.b); }
    pline(g, cx + s * a.L * .32, cy - 2, cx + s * a.L * .5, cy - a.H * .4, a.f); R(g, a.f, cx + s * a.L * .5 - 3, cy - a.H * .62 - k, 6, 5); R(g, a.u, cx + s * a.L * .5 - 1, cy - a.H * .62 - k, 2, 2); }
  for (let x = -a.L / 2 + 3; x < a.L / 2 - 3; x++) { const hh = Math.sqrt(1 - (x / (a.L / 2 - 2)) ** 2) * a.H * .36; for (let y = -hh; y <= hh; y++) R(g, hash(x + 50, (y + 50) | 0) > .88 ? a.c : y < -hh * .4 ? mix(a.s, '#ffffff', .2) : y < hh * .4 ? a.s : a.b, cx + x, cy + y); }
  for (const s of [-1, 1]) { R(g, a.b, cx + s * 3, cy - a.H * .5, 1, 3); R(g, '#fff', cx + s * 3 - 1, cy - a.H * .5 - 2, 3, 2); R(g, '#111', cx + s * 3, cy - a.H * .5 - 2, 1, 2); }
  return outline(c, mix(a.b, '#0a0e22', .7));
}
function lobster(a, ph) {
  const w = a.L + 20, h = a.H + 16, c = mk(w, h), g = c.getContext('2d'), cy = h / 2 + 2, x0 = 7;
  for (let i = 0; i < 6; i++) { const s = Math.max(3, a.H * (.35 + i * .06)); R(g, i % 2 ? a.s : a.b, x0 + i * 2.4, cy - s / 2, 3, s); }
  R(g, a.f, x0 - 4, cy - 3, 5, 7); R(g, a.u, x0 - 3, cy, 3, 1); R(g, a.s, x0 + 14, cy - 4, 10, 8); R(g, mix(a.s, '#ffffff', .3), x0 + 15, cy - 4, 8, 2); R(g, a.b, x0 + 14, cy + 3, 10, 2);
  for (let i = 0; i < 4; i++) pline(g, x0 + 12 + i * 3, cy + 4, x0 + 10 + i * 3, cy + 8, a.b);
  pline(g, x0 + 23, cy - 3, x0 + 10, cy - 10, a.f, -2); pline(g, x0 + 23, cy - 2, x0 + a.L + 8, cy - 9, a.f, -2);
  R(g, a.f, x0 + 24, cy, 5, 3); R(g, a.s, x0 + 27, cy - 4, 7, 5); R(g, a.u, x0 + 30, cy - 2, 4, 1); R(g, a.f, x0 + 25, cy + 3, 7, 4); R(g, '#111', x0 + 22, cy - 3, 2, 2);
  return outline(c, mix(a.b, '#0a0e22', .7));
}
function octo(a, ph) {
  const w = a.L + 16, h = a.H + 14, c = mk(w, h), g = c.getContext('2d'), cx = w / 2, cy = h / 2 - 2;
  for (let i = 0; i < 6; i++) for (let j = 0; j < a.H * .7; j++) R(g, j % 3 === 2 ? a.u : i % 2 ? a.s : a.b, cx - 10 + i * 4 + Math.sin(ph + j * .4 + i) * j * .22 + (i - 2.5) * j * .18, cy + 3 + j, 2, 1);
  for (let x = -9; x <= 9; x++) { const hh = Math.sqrt(1 - (x / 10) ** 2) * a.H * .5; for (let y = -hh; y < 5; y++) R(g, hash(x + 40 >> 1, y + 40 >> 1) > .82 ? a.b : y < -hh * .5 ? mix(a.s, '#ffffff', .22) : a.s, cx + x, cy + y); }
  for (const s of [-5, 3]) { R(g, '#fff', cx + s, cy - 1, 4, 4); R(g, '#1a1024', cx + s + 1, cy, 2, 2); }
  return outline(c, mix(a.b, '#0a0e22', .7));
}
function ray(a, ph) {
  const w = a.L + 34, h = 40, c = mk(w, h), g = c.getContext('2d'), cy = 20, x0 = 24, fl = Math.sin(ph);
  pline(g, x0, cy, 2, cy + fl * 3, a.b, 2);
  for (let x = 0; x < a.L; x++) { const t = x / a.L, wing = Math.pow(Math.sin(Math.PI * Math.pow(t, .8)), 1.5) * 15, up = wing * (.4 + fl * .6), th = 2 + Math.sin(Math.PI * t) * 4;
    for (let y = -th - Math.max(0, up); y < th * .7 + Math.max(0, -up); y++) R(g, y > th * .3 && up > 0 ? a.u : hash(x >> 1, y + 40 >> 1) > .87 ? a.c : y < -th ? a.s : a.b, x0 + x, cy + y); }
  R(g, '#fff', x0 + a.L - 6, cy - 2, 2, 2); R(g, '#111', x0 + a.L - 5, cy - 2);
  return outline(c, mix(a.b, '#0a0e22', .7));
}
const fishSpr = {};
function fishS(i, fr, dir) { const k = i * 16 + fr * 2 + (dir < 0 ? 1 : 0); if (!fishSpr[k]) { const s = fishFrame(FISH[i], fr * Math.PI / 2 + .4); fishSpr[k] = dir < 0 ? flip(s) : s; } return fishSpr[k]; }

/* ---------- Người ---------- */
const LOOK = [
  { skin: '#e8b07c', hat: 'non', shirt: '#7a4a2e', sh2: '#5a3322', pants: '#2f3a55', scarf: '#d8413c', hair: '#241a1c' },   // Tí: nón lá
  { skin: '#f2c096', hat: 'cap', shirt: '#f2a51f', sh2: '#c97a14', pants: '#26606b', scarf: '#fff3d0', hair: '#5a2b20', long: 1 }, // Na: mũ xanh
];
const SHIRTS = ['#d65a4a', '#4a8fc4', '#6aa84f', '#c46ab0', '#e0b03a', '#5a5f8c', '#e8e2d0', '#3aa89a'], HAIRS = ['#241a1c', '#4a2c20', '#8c5a2e', '#1c2436', '#b0a8a0', '#7a2e2a'];
const custLook = n => ({ skin: ['#f2c096', '#e8b07c', '#c98a5a', '#8c5a3c'][n % 4], hat: n % 7 === 3 ? 'non' : 'none', shirt: SHIRTS[(n * 5 + 1) % 8], sh2: mix(SHIRTS[(n * 5 + 1) % 8], '#101428', .3), pants: '#34405c', hair: HAIRS[(n * 7 + 2) % 6], long: n % 2 });
const humC = {};
function human(look, key, pose, f, dir) {
  const k = key + pose + f + (dir < 0 ? 'l' : ''); if (humC[k]) return humC[k];
  const c = mk(26, 36), g = c.getContext('2d'), L = look, X = 12, sk = L.skin, skd = mix(sk, '#7a3a2a', .35), D = '#1c1a2c', back = pose === 'back' || pose === 'sitback';
  const bob = (pose === 'walk' && f % 2) || (pose === 'idle' && f % 2) ? 1 : 0, by = 11 + bob;
  if (pose === 'swim') { // bơi ngang
    const o = mk(38, 26), q = o.getContext('2d'), k2 = [0, 2, 0, -2][f];
    R(q, '#e8d23a', 4, 9, 12, 5); R(q, '#b89a1c', 4, 13, 12, 1); R(q, '#fff', 14, 10, 2, 3);           // bình khí
    R(q, '#22304a', 7, 13, 17, 6); R(q, '#3c5278', 7, 13, 17, 2); R(q, L.shirt, 17, 13, 4, 6);
    R(q, '#22304a', 1, 14 + (k2 > 0 ? 1 : 0), 7, 3); R(q, '#1a2438', 1, 17 - (k2 < 0 ? 1 : 0), 7, 2);
    R(q, L.scarf, -1, 13 + k2, 4, 3); R(q, L.scarf, -1, 18 - k2, 4, 2);
    R(q, sk, 24, 10, 8, 8); R(q, L.hair, 23, 9, 7, 3); R(q, L.hair, 22, 10, 2, 5); R(q, '#1c2a3a', 27, 11, 6, 5); R(q, '#8fe6f2', 28, 12, 4, 3); R(q, '#fff', 28, 12, 2, 1); R(q, '#2a2a36', 30, 17, 3, 2);
    R(q, '#22304a', 19, 18, 8, 2); R(q, '#8a94a4', 24, 18, 12, 1); R(q, '#dfe6ee', 34, 17, 3, 1);          // súng xiên
    const s = outline(o, '#0d1022'); return humC[k] = dir < 0 ? flip(s) : s; }
  // chân
  const st = pose === 'walk' ? [[-1, 0], [-3, 3], [0, -1], [3, -3]][f] : [0, 0], sit = pose === 'sitback';
  if (!sit) { const ly = by + 14; R(g, L.pants, X - 4 + (st[0] > 0 ? 1 : 0) + (st[0] < 0 ? -1 : 0), ly, 4, 34 - ly); R(g, mix(L.pants, '#0c1024', .3), X + 1 + (st[1] > 0 ? 1 : st[1] < 0 ? -1 : 0), ly, 4, 34 - ly);
    R(g, '#3a2620', X - 4 + (st[0] > 0 ? 1 : st[0] < 0 ? -1 : 0), 33, 5, 2); R(g, '#3a2620', X + 1 + (st[1] > 0 ? 1 : st[1] < 0 ? -1 : 0), 33, 5, 2); }
  else { R(g, L.pants, X - 5, by + 13, 11, 5); }
  if (L.suit > 1) { R(g, '#e8d23a', X - 9, by + 5, 4, 10); R(g, '#b89a1c', X - 9, by + 5, 1, 10); R(g, '#c8d0d8', X - 8, by + 3, 2, 2); }
  if (L.suit > 2) { R(g, L.scarf, X - 5, 33, 9, 2); R(g, L.scarf, X + 1, 33, 9, 2); }
  // thân
  R(g, L.shirt, X - 5, by + 6, 11, 9); R(g, L.sh2, X - 5, by + 6, 3, 9); R(g, mix(L.shirt, '#ffffff', .25), X + 1, by + 7, 4, 1); R(g, L.sh2, X - 5, by + 13, 11, 1); if (!back) { R(g, L.scarf || L.sh2, X - 3, by + 5, 8, 2); R(g, mix(L.shirt, '#ffffff', .5), X + 2, by + 9, 1, 1); R(g, mix(L.shirt, '#ffffff', .5), X + 2, by + 11, 1, 1); }
  // đầu
  const hy = by - 4; R(g, sk, X - 4, hy, 10, 10); R(g, skd, X - 4, hy + 8, 10, 2); R(g, L.hair, X - 5, hy - 1, 10, 4); R(g, L.hair, X - 5, hy, 3, L.long ? 12 : 7);
  if (back) { R(g, L.shirt, X - 7, by + 7, 15, 7); R(g, L.sh2, X - 8, by + 8, 3, 7); R(g, L.sh2, X + 6, by + 8, 3, 7); R(g, mix(L.shirt, '#ffffff', .22), X - 5, by + 7, 11, 1); R(g, skd, X - 2, by + 4, 5, 3); R(g, sk, X - 6, hy + 3, 13, 3); R(g, L.hair, X - 5, hy - 2, 11, L.long ? 12 : 8); R(g, L.hair, X - 4, hy - 3, 9, 1); if (L.long) R(g, L.hair, X - 3, hy + 10, 7, 3); else R(g, skd, X - 3, hy + 6, 7, 2); R(g, mix(L.hair, '#ffffff', .22), X - 3, hy - 1, 5, 2); }
  else { R(g, D, X + 1, hy + 4, 1, 3); R(g, D, X + 5, hy + 4, 1, 3); R(g, '#fff', X + 1, hy + 4); R(g, '#e88a7a', X - 1, hy + 7, 2, 1); R(g, '#9c4a3c', X + 3, hy + 8, 2, 1); R(g, skd, X - 3, hy + 5, 1, 2); }
  if (L.hat === 'non') { const n = ['#f2dfa4', '#dcc07a', '#b89654']; for (let i = 0; i < 7; i++) { const ww = 2 + i * 3; R(g, n[0], X + 1 - ww / 2, hy - 6 + i, ww, 1); R(g, n[1], X + 1 - ww / 2, hy - 6 + i, ww * .35, 1); } R(g, n[2], X - 9, hy + 1, 20, 1); }
  if (L.hat === 'cap') { R(g, '#1f8a9c', X - 5, hy - 3, 11, 4); R(g, '#35b8c4', X - 2, hy - 3, 6, 2); R(g, '#14606e', X + 3, hy, 7, 1); R(g, '#fff', X + 2, hy - 2, 2, 2); }
  if (L.suit > 2) { R(g, '#1c2a3a', X - 5, hy + 4, 12, 1); R(g, '#1c2a3a', X, hy + 2, 7, 5); R(g, '#8fe6f2', X + 1, hy + 3, 5, 3); R(g, '#fff', X + 1, hy + 3, 2, 1); }
  const hc = L.hatc;
  if (L.hat === 'santa') { const a = hc || '#d8342c'; R(g, a, X - 5, hy - 4, 11, 4); R(g, a, X - 4, hy - 6, 8, 2); R(g, a, X - 8, hy - 5, 5, 3); R(g, '#fff', X - 10, hy - 3, 3, 3); R(g, '#fff', X - 6, hy - 1, 13, 2); R(g, '#d8e4ec', X - 6, hy, 13, 1); }
  if (L.hat === 'khan') { R(g, '#1f5aa0', X - 6, hy - 3, 13, 4); R(g, '#4a90e0', X - 6, hy - 3, 13, 1); R(g, '#ffd84a', X - 6, hy - 1, 13, 1); }
  if (L.hat === 'cat') { for (const s of [-5, 3]) { R(g, '#322e40', X + s, hy - 5, 3, 5); R(g, '#322e40', X + s + 1, hy - 6, 1, 1); R(g, '#ff9cc0', X + s + 1, hy - 3, 1, 2); } R(g, '#322e40', X - 5, hy - 1, 11, 2); }
  if (L.hat === 'pirate') { R(g, '#1c1824', X - 8, hy - 2, 17, 3); R(g, '#1c1824', X - 5, hy - 6, 11, 5); R(g, '#e8c65a', X - 8, hy, 17, 1); R(g, '#fff', X - 1, hy - 5, 4, 3); R(g, '#1c1824', X, hy - 4, 1, 1); R(g, '#1c1824', X + 2, hy - 4, 1, 1); if (!back) R(g, '#1c1824', X + 4, hy + 4, 3, 3); }
  if (L.hat === 'crown') { const a = hc || '#ffd24a'; R(g, a, X - 5, hy - 3, 11, 3); for (const s of [-5, -1, 3]) R(g, a, X + s, hy - 6, 2, 3); R(g, '#fff', X - 5, hy - 3, 11, 1); R(g, '#e8402f', X, hy - 2, 2, 1); }
  if (L.chef) { R(g, '#fff', X - 5, hy - 7, 11, 6); R(g, '#d6dce4', X - 5, hy - 2, 11, 2); R(g, '#fff', X - 5, by + 8, 11, 7); }
  // tay
  const arm = (x, y, w, h) => { R(g, L.sh2, x, y, w, h); }, hand = (x, y) => R(g, sk, x, y, 3, 3);
  if (pose === 'fish' || pose === 'reel') { arm(X + 1, by + 7, 7, 3); hand(X + 7, by + 6 + (pose === 'reel' ? f % 2 : 0)); hand(X + 4, by + 9 - (pose === 'reel' ? f % 2 : 0)); }
  else if (pose === 'steer') { arm(X + 1, by + 7, 6, 3); hand(X + 7, by + 7); }
  else if (pose === 'carry') { arm(X + 1, by + 7, 6, 3); hand(X + 7, by + 6); }
  else if (!back) { const s = pose === 'walk' ? [0, 2, 0, -2][f] : 0; arm(X - 2 + s, by + 7, 3, 6); hand(X - 2 + s, by + 12); }
  const s = outline(c, '#17142a'); return humC[k] = dir < 0 ? flip(s) : s;
}

/* ---------- Thuyền (mũi quay phải, gốc = đường mặt nước ở giữa) ---------- */
const boatC = {}; const BW = 176, BH = 118, BX = 86, BY = 88;
const HULL = [
  { h: ['#a8653a', '#7c4426', '#54301e'], tr: '#e8c65a', rf: ['#3f8f6a', '#2c6a50'], cab: ['#f0dcb0', '#cda97a'], aw: ['#f2a51f', '#fff0cc'] },
  { h: ['#2f7f8c', '#1e5a6a', '#143c4c'], tr: '#f7e7c0', rf: ['#d8503c', '#a83630'], cab: ['#fdf1d6', '#d8bf94'], aw: ['#f2a51f', '#fff0cc'] },
  { h: ['#c43f38', '#8f2a30', '#5c1c28'], tr: '#ffffff', rf: ['#2c4a78', '#1f3558'], cab: ['#eef4f4', '#b4c6cc'], aw: ['#2f8fb0', '#eaf8fa'] },
  { h: ['#27407a', '#1a2c58', '#101c3c'], tr: '#ffc23c', rf: ['#f0f4f6', '#b8c6d0'], cab: ['#ffffff', '#b8c8d4'], aw: ['#e0483c', '#fff'] },
  { h: ['#3a3440', '#26222e', '#17141e'], tr: '#ff7a2a', rf: ['#c43f28', '#8a2a20'], cab: ['#d8ccc0', '#9a8c88'], aw: ['#ff8a2a', '#3a3440'] },
  { h: ['#e4f0f6', '#9fc0d4', '#5a7f9c'], tr: '#ff6a3c', rf: ['#2f7fb0', '#1f5a84'], cab: ['#ffffff', '#c4d8e4'], aw: ['#4ab0e0', '#fff'] },
  { h: ['#3c5a58', '#263c3e', '#142428'], tr: '#8affd8', rf: ['#2c3440', '#1a202a'], cab: ['#a8b8a8', '#6a7a70'], aw: ['#5a7a74', '#c8e8d8'] },
  { h: ['#c43a30', '#8c2424', '#581820'], tr: '#ffd24a', rf: ['#1fa08a', '#127060'], cab: ['#fff0b8', '#dca84a'], aw: ['#ffc02a', '#d8342c'] },
  { h: ['#4a3438', '#302228', '#1c1418'], tr: '#c42c3c', rf: ['#5a1f28', '#3a141c'], cab: ['#8a6a58', '#5c443c'], aw: ['#2a2028', '#c42c3c'] },
  { h: ['#6a4a9a', '#483070', '#2c1c4c'], tr: '#ffd24a', rf: ['#e0a02a', '#a8701c'], cab: ['#fff0d0', '#d0a878'], aw: ['#a05ad0', '#ffe8b0'] },
];
function boat(G, front, dir) {
  const key = [G.hull, G.net > 0, G.lamp, G.sonar > 0, G.eng, G.paint || '', G.flag || '', front, dir].join(); if (boatC[key]) return boatC[key];
  const c = mk(BW, BH), g = c.getContext('2d'), P = G.paint && SKINS[G.paint] ? SKINS[G.paint].h : HULL[G.hull], X = BX, Y = BY;
  if (!front) {
    // mái bạt đuôi thuyền
    for (let x = -40; x < 4; x++) { const y = Y - 53 + Math.round(((x + 18) / 22) ** 2 * 2); R(g, ((x + 40) / 5 | 0) % 2 ? P.aw[0] : P.aw[1], X + x, y, 1, 5); R(g, mix(((x + 40) / 5 | 0) % 2 ? P.aw[0] : P.aw[1], '#4a2a2a', .3), X + x, y + 4, 1, 2 + ((x % 5) ? 1 : 0)); }
    R(g, '#6a4630', X - 38, Y - 48, 2, 38); R(g, '#8c6040', X - 38, Y - 48, 1, 38);
    // cabin
    const cx = X + 4, cy = Y - 50; R(g, P.cab[0], cx, cy, 30, 40); R(g, P.cab[1], cx, cy, 4, 40); R(g, P.cab[1], cx, Y - 20, 30, 10); for (let i = 0; i < 30; i += 5) R(g, mix(P.cab[1], '#5a3a2a', .25), cx + i, Y - 20, 1, 10);
    R(g, '#234a5c', cx + 12, cy + 7, 16, 14); R(g, '#7fd0dc', cx + 13, cy + 8, 14, 12); R(g, '#c8f2f2', cx + 14, cy + 8, 4, 12); R(g, '#a4e2e8', cx + 20, cy + 8, 2, 12); R(g, '#234a5c', cx + 5, cy + 8, 5, 30); R(g, '#7a4a30', cx + 5, cy + 9, 5, 29); R(g, '#e8c65a', cx + 8, cy + 24, 1, 2);
    R(g, P.rf[0], cx - 4, cy - 4, 39, 4); R(g, mix(P.rf[0], '#ffffff', .3), cx - 4, cy - 4, 39, 1); R(g, P.rf[1], cx - 4, cy, 39, 2);
    // cột, cờ, ra-đa
    R(g, '#d8dce0', cx + 15, cy - 26, 2, 22); R(g, '#8c949c', cx + 16, cy - 26, 1, 22); R(g, '#e03a34', cx + 3, cy - 25, 12, 8); R(g, '#c42c2c', cx + 3, cy - 18, 12, 1); R(g, '#ffd93a', cx + 8, cy - 23, 2, 4); R(g, '#ffd93a', cx + 7, cy - 22, 4, 1);
    if (G.flag) { const pir = G.flag === 'p', a = pir ? '#1c1824' : '#ffd24a'; R(g, a, cx + 1, cy - 25, 14, 10); if (pir) { R(g, '#fff', cx + 5, cy - 23, 5, 4); R(g, '#fff', cx + 6, cy - 19, 3, 2); R(g, '#1c1824', cx + 6, cy - 21, 1, 1); R(g, '#1c1824', cx + 8, cy - 21, 1, 1); } else { R(g, '#a05ad0', cx + 5, cy - 23, 5, 5); } }
    if (G.sonar) { R(g, '#eef2f4', cx + 20, cy - 10, 12, 3); R(g, '#a4b0b8', cx + 25, cy - 7, 2, 3); }
    R(g, '#ff5a4a', cx + 24, cy - 8, 6, 4); R(g, '#fff', cx + 24, cy - 6, 6, 1);
    if (G.lamp) for (let i = 0; i < 5; i++) { R(g, '#4a4438', X - 36 + i * 9, Y - 47, 1, 3); R(g, '#fff4b8', X - 37 + i * 9, Y - 44, 3, 4); R(g, '#ffcf4a', X - 37 + i * 9, Y - 41, 3, 1); }
    // tời lưới + bánh lái
    if (G.net) { R(g, '#5a6470', X - 58, Y - 30, 3, 20); R(g, '#7c8894', X - 58, Y - 31, 12, 3); R(g, '#c8803c', X - 54, Y - 22, 11, 11); R(g, '#e8a860', X - 53, Y - 21, 9, 3); for (let i = 0; i < 4; i++) R(g, '#8c5426', X - 53 + i * 3, Y - 22, 1, 11); }
    R(g, '#7a4a30', X + 36, Y - 24, 3, 14); R(g, '#c88a4a', X + 34, Y - 31, 7, 7); R(g, P.h[2], X + 36, Y - 29, 3, 3);
    // thùng cá xanh
    R(g, '#3f9ad0', X - 26, Y - 21, 16, 11); R(g, '#8fd0f0', X - 26, Y - 21, 16, 3); R(g, '#2a6a9c', X - 26, Y - 12, 16, 2); R(g, '#fff', X - 19, Y - 17, 3, 2);
  } else {
    const deck = x => Y - 11 - Math.max(0, x - 30) ** 2 / 90 - Math.max(0, -x - 48) ** 2 / 40;
    for (let x = -66; x < 78; x++) { const t = Math.round(deck(x)), lim = x > 40 ? 12 - (x - 40) * .62 : x < -58 ? 9 : 12, b = Y + Math.round(lim);
      for (let y = t; y < b; y++) { const d = y - t; let q = d < 2 ? P.tr : d < 9 ? P.h[0] : d < 15 ? P.h[1] : P.h[2]; if (d === 2 || ((d === 7 || d === 12) && x % 9)) q = mix(q, '#0c1024', .28); if (d > 2 && d < 5 && x > 0) q = mix(q, '#ffffff', .12); if (y >= Y + 5) q = mix('#8f2f34', '#0c1024', y > Y + 8 ? .4 : .1); if (hash(x >> 2, y >> 1) > .9) q = mix(q, '#0c1024', .1); R(g, q, X + x, y); } }
    // mắt thuyền kiểu Việt Nam
    R(g, '#fff', X + 52, Y - 10, 9, 5); R(g, '#fff', X + 54, Y - 11, 5, 7); R(g, '#161a30', X + 55, Y - 10, 4, 5); R(g, '#fff', X + 56, Y - 9);
    for (let i = 0; i < 4; i++) { const tx = X - 44 + i * 19; for (let a = 0; a < 26; a++) { const q = a / 26 * 6.283; R(g, a % 5 ? '#3a3a48' : '#5c5c6c', tx + Math.cos(q) * 5, Y - 1 + Math.sin(q) * 5, 2, 2); } R(g, '#d8b074', tx, Y - 9, 1, 4); }
    R(g, '#e8dcc0', X - 34, Y - 4, 12, 1);
    for (let i = 0; i < 5; i++) R(g, '#f0f4f4', X + 44 + i * 7, deck(44 + i * 7) - 9, 1, 9); pline(g, X + 44, deck(44) - 9, X + 73, deck(73) - 9, '#f0f4f4');
    R(g, '#3a4450', X - 74, Y - 16, 9, 12); R(g, ['#d8503c', '#f2a51f', '#35b8c4', '#c46ab0', '#ff7a2a', '#8af0ff'][G.eng], X - 75, Y - 20, 11, 6); R(g, '#fff', X - 73, Y - 19, 5, 1); R(g, '#5a6470', X - 72, Y - 4, 3, 12); R(g, '#e8c65a', X - 74, Y + 7, 6, 2);
  }
  const s = outline(c, '#17142a'); return boatC[key] = dir < 0 ? flip(s) : s;
}

/* ---------- Phong cảnh ---------- */
function karst(seed, W, H, n, pal, veg) { // núi đá vôi kiểu vịnh
  const c = mk(W, H), g = c.getContext('2d'), im = g.createImageData(W, H), T = [], C = pal.map(rgb), V = veg.map(rgb);
  for (let i = 0; i < n; i++) { const big = hash(seed + i, 1); T.push({ x: (i + .2 + hash(seed + i, 2) * .6) * W / n, w: 26 + big * 46, h: H * (.3 + big * .62), k: 2.4 + hash(seed, i) * 3 }); }
  for (let x = 0; x < W; x++) { let bt = 0, lit = 0;
    for (const t of T) for (const o of [-W, 0, W]) { const d = (x - t.x - o) / t.w; if (Math.abs(d) < 1) { const h = t.h * (1 - Math.pow(Math.abs(d), t.k)) * (.84 + noise2(x / 7, seed, W / 7 | 0) * .24); if (h > bt) { bt = h; lit = d; } } }
    const top = Math.round(H - bt), vg = 3 + noise2(x / 6, seed + 9) * 14;
    for (let y = top; y < H; y++) { const d = y - top, st = noise2(x / 2.6, y / 17 + seed, W), ld = noise2(x / 13, y / 6 + seed * 3, W);
      let s = .5 + lit * .42 + (st - .5) * .95 + (((x + y) & 1) ? .05 : -.05), q;
      if (d < vg || (ld > .66 && d > 6)) q = V[clamp((noise2(x / 3, y / 3 + seed) * 2.2 + lit * .8 + (d < 3 ? -.5 : .3)) | 0, 0, V.length - 1)];
      else q = C[clamp((s * C.length) | 0, 0, C.length - 1)];
      if (H - y < 5) q = C[C.length - 1];
      const i = (y * W + x) * 4; im.data[i] = q[0]; im.data[i + 1] = q[1]; im.data[i + 2] = q[2]; im.data[i + 3] = 255; } }
  g.putImageData(im, 0, 0); return c;
}
function cloud(seed) {
  const w = 130, h = 44, c = mk(w, h), g = c.getContext('2d');
  const B = Array.from({ length: 11 }, (_, i) => ({ x: 18 + i * 9 + hash(seed, i) * 6, y: 30 - Math.sin(i / 10 * Math.PI) * 14 * (.5 + hash(seed + 1, i)), r: 6 + Math.sin(i / 10 * Math.PI) * 9 * (.6 + hash(seed + 2, i) * .5) }));
  for (let y = 0; y < 36; y++) for (let x = 0; x < w; x++) { let v = -1; for (const b of B) { const d = Math.hypot(x - b.x, (y - b.y) * 1.15); if (d < b.r) v = Math.max(v, 1 - (y - b.y + b.r) / (2 * b.r) + ((x + y) & 1 ? .07 : 0)); } if (v >= 0) R(g, v > .62 ? '#ffffff' : v > .34 ? '#eef6fa' : '#cfe3ee', x, y); }
  return c;
}
const GND = -16;
function building(id, open) {
  const c = mk(120, 124), g = c.getContext('2d'), Y = 118;
  const wall = (x, w, h, a, b) => { R(g, a, x, Y - h, w, h); R(g, b, x, Y - h, 5, h); for (let i = 0; i < h; i += 6) R(g, mix(a, b, .5), x, Y - h + i, w, 1); for (let i = 0; i < 24; i++) R(g, mix(a, b, .35), x + hash(i, x) * w, Y - hash(x, i) * h, 3, 1); };
  const roof = (x, w, y, h, a, b) => { for (let r = 0; r < h; r++) { const e = r / h, in_ = Math.round((1 - e) * w * .2), cu = 0; for (let i = in_; i < w - in_; i++) { const edge = Math.abs(i / w - .5) * 2, yy = y + r - Math.round(edge ** 4 * 7 * e) + cu; R(g, ((i + (r >> 2) * 3) % 6 === 0) ? b : r % 4 === 0 ? mix(a, '#ffffff', .22) : a, x + i, yy); } } R(g, mix(b, '#17142a', .3), x + w * .2, y - 2, w * .6, 3); for (const s of [0, 1]) R(g, '#e8c65a', s ? x + w * .8 - 3 : x + w * .2, y - 5, 3, 4); };
  const door = (x, w, h) => { R(g, '#4a2c22', x, Y - h, w, h); R(g, '#7a4a30', x + 1, Y - h + 1, w - 2, h - 1); R(g, '#5a3424', x + w / 2, Y - h, 1, h); R(g, '#e8c65a', x + w / 2 + 2, Y - h / 2, 1, 2); };
  const win = (x, y, w, h) => { R(g, '#4a2c22', x, y, w, h); R(g, '#ffd98a', x + 1, y + 1, w - 2, h - 2); R(g, '#fff2c0', x + 1, y + 1, w - 2, 3); R(g, '#4a2c22', x + w / 2, y, 1, h); R(g, '#4a2c22', x, y + h / 2, w, 1); };
  const post = (x, h) => { R(g, '#6a4630', x, Y - h, 4, h); R(g, '#94643e', x, Y - h, 2, h); };
  const sign = (x, y, w, h, col, ic) => { R(g, '#4a2c22', x, y, w, h); R(g, col, x + 2, y + 2, w - 4, h - 4); const f = fishFrame(FI[ic], .4), s = mk(f.width, f.height); s.getContext('2d').drawImage(f, 0, 0); g.drawImage(f, Math.round(x + w / 2 - f.width / 2), Math.round(y + h / 2 - f.height / 2)); };
  const aw = (x, y, w, a, b) => { for (let i = 0; i < w; i++) { const q = (i / 6 | 0) % 2 ? a : b; R(g, q, x + i, y, 1, 9); R(g, mix(q, '#4a2020', .3), x + i, y + 9, 1, (i % 6 > 0 && i % 6 < 5) ? 3 : 1); } };
  if (id === 'home') { wall(18, 84, 52, '#e6c896', '#b8925e'); roof(6, 108, Y - 82, 32, '#b8683c', '#8a4428'); door(50, 20, 34); win(25, Y - 40, 18, 18); win(78, Y - 40, 18, 18); post(12, 48); post(104, 48); for (let i = 0; i < 5; i++) { R(g, '#8c4a2c', 22 + i * 5, Y - 7, 5, 7); R(g, i % 2 ? '#5fae4a' : '#8fd05a', 22 + i * 5, Y - 12, 5, 5); R(g, ['#ff6a6a', '#ffd84a'][i % 2], 23 + i * 5, Y - 14, 3, 3); } }
  if (id === 'rest') { wall(12, 96, 56, open ? '#a83a30' : '#8c7a68', open ? '#742428' : '#6a5a4c'); roof(0, 120, Y - 92, 36, open ? '#2f6f6a' : '#7a7468', open ? '#1c4a4c' : '#565248'); door(48, 26, 36); if (open) { win(18, Y - 40, 24, 22); win(80, Y - 40, 24, 22); } else { for (const x of [18, 80]) { R(g, '#4a3a2c', x, Y - 40, 24, 22); R(g, '#8c6a48', x, Y - 36, 24, 4); R(g, '#8c6a48', x, Y - 27, 24, 4); } } sign(38, Y - 66, 46, 22, open ? '#fff0cc' : '#b8a888', 'mu'); post(8, 54); post(108, 54); }
  if (id === 'mark') { R(g, '#6e4a34', 12, Y - 56, 96, 56); R(g, '#543426', 12, Y - 56, 96, 10); post(8, 60); post(108, 60); roof(2, 116, Y - 84, 26, '#d8a24a', '#a87030'); aw(6, Y - 58, 108, '#2f8fb0', '#f4faf4');
    R(g, '#9c6a40', 14, Y - 20, 92, 20); R(g, '#c89058', 14, Y - 22, 92, 4); for (let i = 0; i < 5; i++) { R(g, '#d8eef4', 17 + i * 18, Y - 27, 16, 6); R(g, '#fff', 18 + i * 18, Y - 27, 5, 2); const f = fishFrame(FI[['nuc', 'chi', 'mo', 'trich', 'he'][i]], .4); g.drawImage(f, 25 + i * 18 - f.width / 2 | 0, Y - 32 - f.height / 2 + 4 | 0); } }
  if (id === 'shop') { wall(16, 88, 54, '#7fb0a0', '#527f7c'); roof(4, 112, Y - 84, 30, '#c44f3c', '#8f3030'); door(68, 20, 34); R(g, '#4a2c22', 22, Y - 40, 38, 24); R(g, '#ffe6a8', 23, Y - 39, 36, 22); for (let i = 0; i < 4; i++) { pline(g, 27 + i * 8, Y - 18, 31 + i * 8, Y - 38, ['#8c5426', '#2f6f9c', '#d8503c', '#2f7f5a'][i]); } sign(28, Y - 62, 34, 18, '#fff0cc', 'chi'); aw(18, Y - 46, 46, '#f2a51f', '#fff6e0'); R(g, '#8c5a34', 92, Y - 14, 12, 14); R(g, '#b87a48', 92, Y - 14, 12, 3); }
  if (id === 'yard') { R(g, '#5a4638', 8, Y - 60, 104, 60); R(g, '#46362c', 8, Y - 60, 104, 12); roof(0, 120, Y - 88, 30, '#5f7f94', '#3f586c'); post(6, 62); post(110, 62); post(58, 62);
    for (let x = 0; x < 70; x++) { const t = x / 70, y0 = Y - 24 - Math.max(0, t - .6) ** 2 * 60 | 0; R(g, '#c88a50', 24 + x, y0, 1, 14 - Math.max(0, t - .7) * 34); R(g, '#8c5630', 24 + x, y0, 1, 2); if (x % 12 === 0) R(g, '#8c5630', 24 + x, y0, 1, 12); } R(g, '#6a4630', 34, Y - 11, 5, 11); R(g, '#6a4630', 70, Y - 11, 5, 11); sign(12, Y - 56, 32, 18, '#dff0f4', 'thu'); pline(g, 94, Y - 58, 94, Y - 30, '#c8ccd0'); R(g, '#e8a83a', 91, Y - 30, 7, 6); }
  if (id === 'board') { post(20, 70); post(94, 70); R(g, '#5a3a28', 22, Y - 58, 74, 40); R(g, '#b8844c', 24, Y - 56, 70, 36); for (let i = 0; i < 6; i++) { const x = 28 + i % 3 * 22, y = Y - 53 + (i / 3 | 0) * 17; R(g, i % 2 ? '#fff6dc' : '#f4e0a8', x, y, 17, 13); R(g, '#d8412f', x + 7, y, 2, 2); for (let k = 0; k < 3; k++) R(g, '#8a7a68', x + 2, y + 4 + k * 3, 12 - k * 3, 1); } roof(8, 100, Y - 84, 18, '#4f8f7a', '#33685c'); R(g, '#c8d0d8', 56, Y - 112, 2, 26); R(g, '#e8402f', 47, Y - 112, 20, 2); R(g, '#e8402f', 44, Y - 114, 5, 6); R(g, '#fff', 65, Y - 114, 5, 6); }
  if (id === 'farm') { wall(60, 46, 40, '#8cb4c4', '#5f8aa0'); roof(52, 62, Y - 66, 26, '#d87a3c', '#a4522a'); door(72, 16, 28); R(g, '#6a4630', 4, Y - 10, 54, 10); R(g, '#2f8fb0', 7, Y - 24, 48, 18); R(g, '#8fe0ec', 7, Y - 24, 48, 2); for (let i = 0; i < 3; i++) { const f = fishFrame(FI[['chi', 'he', 'nuc'][i]], i); g.drawImage(f, 15 + i * 15 - f.width / 2 | 0, Y - 15 + (i % 2) * 3 - f.height / 2 | 0); } for (let i = 0; i < 4; i++) post(4 + i * 16, 34); R(g, '#e8dcc0', 4, Y - 32, 54, 1); }
  if (id === 'casino') { wall(10, 100, 62, '#8a1f3c', '#5a1430'); roof(0, 120, Y - 98, 36, '#e0a02a', '#a86c1c'); door(48, 26, 40); R(g, '#ffd24a', 46, Y - 42, 30, 2); for (const x of [16, 82]) { win(x, Y - 42, 22, 24); R(g, '#d8342c', x + 1, Y - 41, 20, 7); } sign(30, Y - 72, 60, 22, '#1c1434', 'vang'); for (let i = 0; i < 16; i++) R(g, i % 2 ? '#fff4a0' : '#ff6a9c', 29 + i * 4, i < 1 || i > 14 ? Y - 62 : Y - 74, 2, 2); for (let i = 0; i < 16; i++) R(g, i % 2 ? '#ff6a9c' : '#fff4a0', 29 + i * 4, Y - 51, 2, 2); post(6, 60); post(110, 60); }
  if (id === 'skin') { wall(14, 92, 54, '#e8a8b4', '#b87488'); roof(4, 112, Y - 84, 30, '#5a4a9a', '#3c306c'); door(74, 20, 34); R(g, '#4a2c22', 20, Y - 42, 48, 38); R(g, '#fff0dc', 21, Y - 41, 46, 36); [['noel', 0], ['aodai', 1], ['vua', 2]].forEach(([k, i]) => { const h = human({ ...LOOK[0], ...SKINS[k].o }, 'm' + k, 'idle', 0, 1); g.drawImage(h, 18 + i * 14, Y - 40); }); aw(18, Y - 48, 52, '#ff6a9c', '#fff6f0'); }
  return outline(c, '#17142a');
}
function tree(seed) { // dừa
  const c = mk(80, 100), g = c.getContext('2d'); let x = 40, y = 99; const lean = (hash(seed) - .5) * 28;
  for (let i = 0; i < 66; i++) { const t = i / 66; x = 40 + lean * t * t; y = 99 - i; R(g, i % 5 ? '#9c7450' : '#6e4e38', x - 2, y, 4 - t * 1.5, 1); R(g, '#c49a6c', x + .5, y); }
  for (let k = 0; k < 8; k++) { const a = -2.95 + k * .39, l = 26 + hash(seed, k) * 8; for (let i = 0; i < l; i++) { const t = i / l, px = x + Math.cos(a) * i, py = y + Math.sin(a) * i * .8 + t * t * 20, q = ['#2f7a44', '#4fa04e', '#8cc850'][k % 3]; R(g, q, px, py, 1, 2 + Math.sin(t * Math.PI) * 5 * ((i % 3) ? 1 : .4)); R(g, mix(q, '#ffffff', .2), px, py); } }
  R(g, '#7a4a28', x - 3, y + 1, 4, 4); R(g, '#94603a', x + 1, y + 2, 4, 4); return outline(c, '#17302a');
}
/* ---------- Đáy biển theo từng mảng 128px ---------- */
const chunks = new Map();
function chunk(i) {
  let o = chunks.get(i); if (o) return o;
  const W = 128, X0 = i * W; let mn = 1e9, mx = -1e9; const B = []; for (let x = 0; x < W; x++) { const b = Math.round(bed(X0 + x)); B.push(b); mn = Math.min(mn, b); mx = Math.max(mx, b); }
  const top = mn - 60, H = mx - top + 90, c = mk(W, H), g = c.getContext('2d'), z = zoneAt(X0 + 64), G = ZONES[z].g, gl = [];
  const deco = (x, y, s) => { const r = hash(s, 3), p = hash(s, 4);
    if (z === 5 && r < .7) { const hh = 10 + p * 34; for (let k = 0; k < hh; k++) { const ww = (1 - k / hh) * (6 + p * 7) + 1; R(g, '#7ab8dc', x - ww, y + 2 - k, ww, 1); R(g, '#d8f4ff', x, y + 2 - k, ww, 1); if (k % 6 === 0) R(g, '#ffffff', x + 1, y + 2 - k, ww * .5, 1); } if (p > .7) gl.push([x, y - hh / 2, 30, '#9ae0ff']); }
    else if (z === 6 && r < .3) { const w = 34; for (let k = 0; k < w; k++) { const hh = 14 - Math.abs(k - w * .4) * .35 + (hash(s, k) > .85 ? -5 : 0); R(g, k % 6 ? '#4c3c30' : '#2e241e', x + k - 17, y + 3 - hh, 1, hh); if (k % 6 === 2) R(g, '#6e5844', x + k - 17, y + 3 - hh, 1, hh * .6); } for (const k of [-10, 0, 10]) pline(g, x + k, y - 9, x + k + 3, y - 20 + Math.abs(k) * .4, '#5c4a3a', 3); pline(g, x + 2, y - 8, x + 9, y - 44, '#4c3c30'); pline(g, x + 3, y - 8, x + 10, y - 44, '#6e5844'); R(g, '#6a7a74', x + 1, y - 34, 14, 1); if (p > .4) gl.push([x + 4, y - 8, 36, '#7affc8']); }
    else if (z === 6 && r < .5) { for (let k = 0; k < 5; k++) { R(g, '#d8d0b8', x - 12 + k * 6, y - 8 + Math.abs(k - 2) * 2, 2, 10); R(g, '#d8d0b8', x - 12 + k * 6, y - 9 + Math.abs(k - 2) * 2, 5, 2); } R(g, '#f0e8d0', x + 18, y - 6, 9, 8); R(g, '#1c2020', x + 23, y - 4, 2, 3); }
    else if (z === 7 && r < .55) { const hh = 22 + p * 34; R(g, '#c8b078', x - 8, y - 1, 17, 4); R(g, '#fff0b8', x - 8, y - 1, 17, 1); for (let k = 0; k < 11; k++) R(g, k % 3 === 0 ? '#a08858' : k < 5 ? '#fff0c0' : '#d8c088', x - 5 + k, y - 1 - hh, 1, hh); if (p > .35) { R(g, '#c8b078', x - 9, y - 5 - hh, 19, 5); R(g, '#fff6d0', x - 9, y - 5 - hh, 19, 1); R(g, '#7affe0', x - 2, y - 12 - hh, 5, 6); R(g, '#e0fff8', x - 1, y - 11 - hh, 2, 2); gl.push([x, y - 9 - hh, 44, '#7affe0']); } else R(g, '#8a744a', x - 5, y - 2 - hh, 6, 2); }
    else if (z === 7 && r < .7) { for (let k = 0; k < 14; k++) { const a = k / 13 * Math.PI; R(g, '#e8d090', x + Math.cos(a) * 18, y - 1 - Math.sin(a) * 24, 4, 4); } R(g, '#e8d090', x - 18, y - 2, 4, 5); R(g, '#e8d090', x + 18, y - 2, 4, 5); gl.push([x + 2, y - 8, 34, '#ffd88a']); }
    else if (z === 1 && r < .62) { const q = [['#ff6f8c', '#c43f6a'], ['#ffb04a', '#d8702f'], ['#b07af0', '#6f46b0'], ['#ffe07a', '#d0a03a'], ['#5fe0c0', '#2f9c94']][s % 5];
      if (p < .5) { const br = (bx, by, a, l, d) => { const ex = bx + Math.cos(a) * l, ey = by + Math.sin(a) * l; for (let k = 0; k < (d > 1 ? 3 : 2); k++) pline(g, bx + k, by, ex + k, ey, k ? q[0] : q[1]); if (d) { br(ex, ey, a - .5, l * .72, d - 1); br(ex, ey, a + .45, l * .72, d - 1); } else R(g, '#fff4ec', ex, ey, 2, 1); }; br(x, y + 2, -1.57, 9 + p * 9, 2); }
      else if (p < .8) { const r2 = 6 + p * 8; for (let a = -r2; a <= r2; a++) { const hh = Math.sqrt(1 - (a / r2) ** 2) * r2 * .8; for (let k = 0; k < hh; k++) R(g, (a * 3 + k * 5) % 7 < 2 ? q[1] : k > hh * .7 ? mix(q[0], '#ffffff', .3) : q[0], x + a, y + 2 - k); } }
      else for (let k = 0; k < 4; k++) { const hh = 8 + hash(s, k + 9) * 16; R(g, q[1], x + k * 6 - 10, y + 2 - hh, 5, hh); R(g, q[0], x + k * 6 - 9, y + 2 - hh, 3, hh); R(g, '#2a1a34', x + k * 6 - 9, y + 2 - hh, 3, 2); } }
    else if (z === 4 && r < .55) { const hh = 12 + p * 28; for (let k = 0; k < hh; k++) { const ww = 12 * (1 - k / hh) + 4; R(g, k % 5 === 0 ? '#2a1e26' : '#4a3640', x - ww / 2, y + 3 - k, ww, 1); if (hash(s + k, 6) > .7) R(g, '#ff8a2a', x - ww / 2 + hash(k, s) * ww, y + 3 - k, 2, 1); } R(g, '#ffb03c', x - 2, y + 2 - hh, 5, 2); gl.push([x, y - hh, 34, '#ff7a2a']); }
    else if (z === 3 && r < .5) { for (let k = 0; k < 5; k++) { const hh = 6 + hash(s, k + 20) * 18, xx = x + k * 4 - 9; R(g, '#d8d0c0', xx, y + 2 - hh, 2, hh); R(g, '#ff5a6a', xx - 1, y - 1 - hh, 4, 4); } if (p > .5) { gl.push([x, y - 8, 30, '#6ff0e0']); R(g, '#a8fff0', x + 12, y - 4, 4, 4); R(g, '#4fd0c8', x + 13, y, 2, 4); } }
    else if (r < .8) { const w2 = 7 + p * 16, q = z === 0 ? ['#a4988a', '#7c7068', '#565050'] : [mix(G[1], '#c8d0d8', .3), G[1], G[2]]; for (let a = -w2; a <= w2; a++) { const hh = Math.sqrt(1 - (a / w2) ** 2) * w2 * .62 * (.8 + hash(a >> 2, s) * .4); for (let k = -3; k < hh; k++) R(g, k > hh * .72 ? (hash(a, k) > .4 && z < 3 ? '#6aa05a' : q[0]) : (a / w2 + hash(a >> 1, k >> 1) * .7 > .4) ? q[2] : q[1], x + a, y + 1 - k); } }
    else if (p < .5) { R(g, '#ff9c6a', x - 3, y - 2, 7, 2); R(g, '#ff9c6a', x - 1, y - 4, 3, 6); R(g, '#ffd0a4', x, y - 2); } else { R(g, '#f7e6d0', x - 2, y - 3, 6, 4); R(g, '#d8a888', x, y - 3, 1, 4); R(g, '#d8a888', x + 2, y - 3, 1, 4); } };
  for (let k = 0; k < 7; k++) { const s = i * 31 + k * 7 + 5000, x = 16 + hash(s, 1) * 96 | 0; if (X0 + x > 110) deco(x, B[x] - top, s); }
  // chấm từng điểm vào bộ nhớ rồi dán một lần, nhanh hơn nhiều so với tô từng ô
  const u32 = h => { const q = rgb(h); return (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0; }, pal = [mix(G[0], '#ffffff', .25), ...G, '#ff6a22'].map(h => [u32(h), u32(mix(h, '#ffffff', .18)), u32(mix(h, '#0c1024', .22))]);
  const im = g.createImageData(W, H), D = new Uint32Array(im.data.buffer);
  for (let x = 0; x < W; x++) for (let y = B[x] - top; y < H; y++) { const d = y - B[x] + top; let q = 3, k = 0; const r = hash(X0 + x, y);
    if (d < 34) { const wv = noise1((X0 + x) / 11 + y / 9) * 6, od = (x + y) & 1; q = d < 2 ? 0 : d < 9 + wv ? 1 : d < 26 + wv ? 2 : 3; if (od && d < 9 + wv && d > 6 + wv) q = 2; if (od && d < 26 + wv && d > 21 + wv) q = 3; }
    if (r > .955) k = 1; else if (r < .05) k = 2; if (z === 4 && d > 5 && noise2((X0 + x) / 8, y / 5) > .8) { q = 4; k = 0; } D[y * W + x] = pal[q][k]; }
  const tm = mk(W, H); tm.getContext('2d').putImageData(im, 0, 0); g.drawImage(tm, 0, 0);
  o = { c, top, gl, bot: top + H, col: G[2] }; chunks.set(i, o); if (chunks.size > 60) chunks.delete(chunks.keys().next().value); return o;
}
/* ---------- Vật phẩm / biểu tượng ---------- */
const itemC = {};
function itemS(id) {
  if (itemC[id]) return itemC[id]; const c = mk(18, 18), g = c.getContext('2d');
  const I = {
    giun: () => { pline(g, 3, 12, 14, 6, '#e07a7a', 5); pline(g, 3, 13, 14, 7, '#b04a58', 5); pline(g, 3, 11, 14, 5, '#ffb0a4', 5); },
    tom: () => { for (let i = 0; i < 9; i++) R(g, i % 2 ? '#ff9a6a' : '#e8683c', 4 + i, 5 + (i - 4) ** 2 * .35, 3, 5); R(g, '#111', 13, 11); pline(g, 13, 10, 17, 4, '#ffc8a0'); },
    sang: () => { R(g, '#2f9c8c', 6, 4, 6, 10); R(g, '#8ff5e0', 7, 5, 4, 8); R(g, '#fff', 8, 6, 2, 3); R(g, '#ffd84a', 7, 14, 4, 2); },
    long: () => { R(g, '#8c5a34', 2, 5, 14, 10); R(g, '#3a2a2a', 4, 7, 10, 6); for (let i = 0; i < 5; i++) R(g, '#d8a868', 3 + i * 3, 5, 1, 10); R(g, '#d8a868', 2, 9, 14, 1); R(g, '#ff6a4a', 7, 1, 4, 4); },
    oc: () => { for (let i = 0; i < 6; i++) R(g, i % 2 ? '#e8b088' : '#ffe6c8', 3 + i, 13 - i * 2, 12 - i * 2, 2); R(g, '#c47a5a', 9, 11, 4, 3); },
    sh: () => { for (const [a, b, d, e] of [[9, 16, 9, 6], [9, 11, 4, 4], [9, 10, 14, 3], [5, 7, 2, 8], [13, 6, 16, 8]]) { pline(g, a, b, d, e, '#ff5a7a'); pline(g, a + 1, b, d + 1, e, '#ff9cb0'); } },
    chai: () => { R(g, '#3f9c7a', 6, 7, 7, 10); R(g, '#8fe0b8', 7, 8, 2, 8); R(g, '#f7ecc8', 9, 9, 3, 6); R(g, '#3f9c7a', 8, 3, 3, 4); R(g, '#a86a3c', 8, 1, 3, 3); },
    ngoc: () => { R(g, '#b0889c', 1, 10, 16, 5); R(g, '#e8c8d0', 2, 9, 14, 3); R(g, '#f0f4ff', 6, 4, 7, 7); R(g, '#ffffff', 7, 5, 2, 2); R(g, '#c8d0f0', 7, 9, 5, 2); },
    tien: () => { R(g, '#c48a1c', 3, 4, 12, 11); R(g, '#ffd24a', 4, 3, 10, 12); R(g, '#fff0a0', 5, 4, 3, 5); R(g, '#8c5a10', 7, 7, 4, 4); },
    xu: () => { R(g, '#c48a1c', 3, 3, 12, 12); R(g, '#ffd24a', 4, 2, 10, 14); R(g, '#fff4b0', 5, 4, 3, 7); R(g, '#e0a020', 8, 5, 3, 8); },
    rod: () => { pline(g, 2, 15, 15, 2, '#8c5426'); pline(g, 3, 15, 16, 2, '#d89a5a'); R(g, '#c8d0d8', 4, 11, 4, 4); pline(g, 15, 3, 15, 13, '#fff'); R(g, '#e03a34', 14, 13, 3, 3); },
    net: () => { for (let i = 0; i < 5; i++) { pline(g, 2 + i * 3, 4, 2 + i * 2.6, 15, '#e8dcc0', 2); pline(g, 2, 5 + i * 2.4, 15, 5 + i * 2.4, '#c8b48c', 2); } R(g, '#e8683c', 1, 2, 3, 3); R(g, '#e8683c', 13, 2, 3, 3); },
    cool: () => { R(g, '#2a6a9c', 2, 6, 14, 10); R(g, '#4fb0e0', 2, 6, 14, 6); R(g, '#f4fbff', 1, 3, 16, 4); R(g, '#fff', 7, 9, 4, 3); },
    dive: () => { R(g, '#1c2a3a', 2, 4, 14, 8); R(g, '#8fe6f2', 3, 5, 5, 6); R(g, '#8fe6f2', 10, 5, 5, 6); R(g, '#fff', 4, 5, 2, 2); R(g, '#ff8a2a', 15, 0, 2, 12); },
    spear: () => { pline(g, 2, 15, 14, 3, '#8a94a4'); pline(g, 3, 15, 15, 3, '#dfe6ee'); R(g, '#fff', 13, 2, 4, 3); R(g, '#e8a83a', 4, 11, 4, 4); },
    hull: () => { R(g, '#a8653a', 2, 9, 14, 3); R(g, '#7c4426', 4, 12, 10, 3); R(g, '#fdf1d6', 6, 4, 6, 5); R(g, '#7fd0dc', 8, 5, 3, 3); R(g, '#d8503c', 5, 2, 8, 2); },
    eng: () => { R(g, '#d8503c', 4, 1, 10, 6); R(g, '#3a4450', 5, 7, 8, 5); R(g, '#8c949c', 8, 12, 3, 4); R(g, '#e8c65a', 5, 15, 9, 2); },
    lamp: () => { R(g, '#4a4438', 8, 1, 2, 4); R(g, '#ffcf4a', 5, 5, 8, 9); R(g, '#fff8d0', 7, 6, 4, 6); R(g, '#4a4438', 6, 14, 6, 2); },
    sonar: () => { R(g, '#2a3444', 1, 2, 16, 12); R(g, '#0f4a3c', 2, 3, 14, 10); pline(g, 3, 11, 15, 9, '#5fe08a', -2); R(g, '#b0ffb0', 9, 5, 3, 1); R(g, '#5a6470', 7, 14, 4, 3); },
    rest: () => { R(g, '#f4f4ec', 2, 8, 14, 3); R(g, '#c8d4d8', 4, 11, 10, 3); R(g, '#ff8a5a', 5, 4, 8, 4); R(g, '#ffd0b0', 6, 5, 6, 1); R(g, '#5fae4a', 12, 3, 3, 3); },
    seat: () => { R(g, '#d8503c', 3, 5, 12, 4); R(g, '#8c5426', 4, 9, 2, 7); R(g, '#8c5426', 12, 9, 2, 7); R(g, '#8c5426', 5, 12, 8, 1); },
    kit: () => { R(g, '#4a5464', 2, 8, 14, 8); R(g, '#1c2230', 4, 10, 10, 4); R(g, '#8c98a8', 4, 4, 10, 4); R(g, '#8c98a8', 14, 5, 4, 1); R(g, '#ff8a2a', 6, 11, 2, 3); R(g, '#ffd84a', 10, 11, 2, 3); },
    deco: () => { R(g, '#e8c65a', 7, 1, 4, 2); R(g, '#d8342c', 3, 3, 12, 9); R(g, '#ff7a5a', 5, 3, 3, 9); R(g, '#e8c65a', 7, 12, 4, 2); R(g, '#e8c65a', 8, 14, 1, 3); },
    chef: () => { R(g, '#fff', 3, 2, 12, 7); R(g, '#d6dce4', 4, 9, 10, 2); R(g, '#e8b07c', 5, 11, 8, 6); R(g, '#111', 7, 12, 1, 2); R(g, '#111', 10, 12, 1, 2); },
    tank: () => { R(g, '#c43a30', 3, 3, 12, 13); R(g, '#ff7a5a', 3, 3, 12, 2); R(g, '#8c2424', 3, 13, 12, 3); R(g, '#3a4450', 6, 0, 5, 3); R(g, '#ffd24a', 7, 6, 4, 6); },
    dau: () => { R(g, '#d8892c', 3, 4, 11, 12); R(g, '#ffc05a', 3, 4, 11, 2); R(g, '#8c5418', 5, 7, 7, 7); R(g, '#ffc05a', 7, 8, 3, 5); R(g, '#3a4450', 10, 1, 4, 3); R(g, '#8c5418', 4, 2, 5, 2); },
    pump: () => { R(g, '#8c949c', 7, 5, 5, 11); R(g, '#c8d0d8', 7, 5, 2, 11); R(g, '#d8412f', 3, 2, 12, 3); R(g, '#8c949c', 12, 9, 4, 3); R(g, '#6fc8f0', 14, 12, 2, 4); R(g, '#3a4450', 5, 15, 9, 2); },
    gun: () => { R(g, '#3a3a48', 5, 5, 11, 6); R(g, '#6a6a7c', 5, 5, 11, 2); R(g, '#1c1c28', 15, 6, 2, 4); R(g, '#8c5426', 3, 10, 9, 4); R(g, '#d8a868', 5, 12, 5, 5); R(g, '#8c5426', 7, 14, 1, 1); },
    pet: () => { R(g, '#2a2634', 4, 6, 10, 9); R(g, '#2a2634', 4, 2, 3, 5); R(g, '#2a2634', 11, 2, 3, 5); R(g, '#ff9cc0', 5, 4, 1, 2); R(g, '#ff9cc0', 12, 4, 1, 2); R(g, '#ffe04a', 5, 8, 3, 3); R(g, '#ffe04a', 10, 8, 3, 3); R(g, '#111', 6, 8, 1, 3); R(g, '#111', 11, 8, 1, 3); R(g, '#ff9cc0', 8, 12, 2, 1); },
    farm: () => { R(g, '#8c5a34', 1, 5, 16, 11); R(g, '#2f8fb0', 3, 7, 12, 7); R(g, '#8fe0ec', 3, 7, 12, 1); R(g, '#ffb02a', 6, 10, 5, 2); R(g, '#ffb02a', 4, 9, 2, 4); },
    bdo: () => { R(g, '#e8cc8c', 2, 3, 14, 12); R(g, '#b8945a', 2, 14, 14, 1); R(g, '#b8945a', 6, 3, 1, 12); R(g, '#b8945a', 11, 3, 1, 12); pline(g, 4, 6, 10, 9, '#8c5a34', 1); pline(g, 10, 9, 14, 13, '#e02c2c'); pline(g, 14, 9, 10, 13, '#e02c2c'); },
    sao: () => { for (let i = 0; i < 8; i++) R(g, '#ffe04a', 9 - i * .3, 1 + i * .5, 1 + i * .6, 2); R(g, '#ffe04a', 1, 6, 16, 4); R(g, '#ffc02a', 4, 9, 10, 4); R(g, '#ffc02a', 3, 12, 4, 4); R(g, '#ffc02a', 11, 12, 4, 4); R(g, '#fffbd0', 7, 5, 3, 4); },
    lv: () => { R(g, '#3fa08a', 2, 3, 14, 10); R(g, '#3fa08a', 5, 13, 8, 3); R(g, '#8ff5d0', 2, 3, 14, 2); R(g, '#fff', 8, 6, 2, 7); R(g, '#fff', 6, 8, 6, 2); },
    sun: () => { R(g, '#ffc02a', 5, 5, 8, 8); R(g, '#fff2a0', 6, 6, 4, 4); for (const [x, y] of [[8, 1], [8, 15], [1, 8], [15, 8], [3, 3], [13, 3], [3, 13], [13, 13]]) R(g, '#ffc02a', x, y, 2, 2); },
    heat: () => { R(g, '#ff5a2a', 5, 4, 8, 8); R(g, '#ffb02a', 6, 5, 5, 5); for (const x of [2, 7, 12]) pline(g, x, 16, x + 3, 13, '#ff8a4a'); R(g, '#ff5a2a', 8, 0, 2, 3); R(g, '#ff5a2a', 1, 7, 3, 2); R(g, '#ff5a2a', 14, 7, 3, 2); },
    cloud: () => { R(g, '#fff', 5, 4, 7, 5); R(g, '#e4eef4', 2, 7, 14, 6); R(g, '#b4c8d8', 2, 11, 14, 2); },
    rain: () => { R(g, '#d0dce8', 5, 2, 7, 4); R(g, '#a4b8cc', 2, 5, 14, 5); for (const [x, y] of [[4, 11], [8, 13], [12, 11], [6, 15]]) R(g, '#5fb8ff', x, y, 1, 3); },
    fog: () => { for (let i = 0; i < 4; i++) R(g, i % 2 ? '#a8b8c8' : '#e4ecf4', 1 + i % 2 * 3, 3 + i * 3.4, 13, 2); },
    wind: () => { pline(g, 1, 6, 13, 6, '#d8f0f4'); R(g, '#d8f0f4', 13, 3, 2, 3); pline(g, 3, 10, 16, 10, '#8fd0dc'); pline(g, 1, 14, 10, 14, '#d8f0f4'); R(g, '#d8f0f4', 10, 14, 2, 3); },
    storm: () => { R(g, '#7a88a4', 5, 1, 7, 4); R(g, '#54607c', 2, 4, 14, 5); R(g, '#ffe03a', 8, 9, 3, 3); R(g, '#ffe03a', 6, 11, 4, 2); R(g, '#ffe03a', 7, 13, 2, 4); },
    bau: () => { R(g, '#d88a2c', 5, 8, 9, 9); R(g, '#ffb84a', 6, 3, 6, 6); R(g, '#ffd88a', 6, 9, 3, 5); R(g, '#5f9a3a', 8, 0, 2, 4); },
    ga: () => { R(g, '#fff4e0', 4, 7, 9, 7); R(g, '#fff4e0', 9, 3, 5, 6); R(g, '#e02c2c', 10, 1, 3, 2); R(g, '#ffb02a', 14, 5, 3, 2); R(g, '#111', 12, 5, 1, 1); R(g, '#c4682c', 1, 4, 4, 7); R(g, '#ffb02a', 6, 14, 1, 3); R(g, '#ffb02a', 10, 14, 1, 3); },
    nai: () => { R(g, '#b0703c', 3, 8, 9, 5); R(g, '#b0703c', 10, 5, 5, 5); R(g, '#8c5426', 4, 13, 1, 4); R(g, '#8c5426', 10, 13, 1, 4); pline(g, 11, 5, 8, 0, '#e8d0a0'); pline(g, 13, 5, 16, 0, '#e8d0a0'); R(g, '#fff', 5, 9, 1, 1); R(g, '#fff', 8, 10, 1, 1); R(g, '#111', 13, 6, 1, 1); },
    tra: () => { R(g, '#e8f4ee', 4, 4, 9, 12); R(g, '#c8943c', 5, 7, 7, 8); R(g, '#fff', 6, 7, 2, 3); R(g, '#e8fbff', 9, 8, 2, 2); R(g, '#5fae4a', 10, 1, 2, 6); },
  };
  (I[id] || I.oc)(); return itemC[id] = outline(c, '#17142a');
}
const plateC = {};
function plate(i) { if (plateC[i]) return plateC[i]; const c = mk(26, 20), g = c.getContext('2d'), a = FISH[i].a; R(g, '#c8d4d8', 5, 16, 16, 2); R(g, '#f7f7f0', 2, 13, 22, 3); R(g, '#e0e6e4', 3, 15, 20, 1);
  const n = i % 3; if (n === 0) for (let k = 0; k < 2; k++) { R(g, '#fffaf0', 4 + k * 9, 9, 8, 4); R(g, a.s, 3 + k * 9, 6, 10, 4); R(g, a.u, 4 + k * 9, 7, 8, 1); R(g, '#24402c', 7 + k * 9, 6, 2, 7); }
  else if (n === 1) { R(g, a.b, 5, 8, 15, 5); R(g, a.s, 5, 7, 14, 4); R(g, '#6a3a20', 7, 8, 1, 3); R(g, '#6a3a20', 11, 8, 1, 3); R(g, '#6a3a20', 15, 8, 1, 3); R(g, a.f, 2, 7, 4, 5); R(g, '#6ac04a', 18, 9, 4, 4); R(g, '#ffd84a', 10, 12, 4, 1); }
  else { R(g, '#b85a34', 4, 9, 18, 5); R(g, '#e8a04a', 5, 8, 16, 3); R(g, a.s, 7, 6, 6, 3); R(g, a.u, 13, 5, 5, 4); R(g, '#6ac04a', 10, 5, 3, 2); R(g, '#e03a34', 17, 7, 2, 2); }
  return plateC[i] = outline(c, '#17142a'); }
const iconURL = {};
const icon = (k, c) => iconURL[k] || (iconURL[k] = c().toDataURL());
function trim(c) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let a = c.width, b = c.height, e = 0, f = 0; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3]) { a = Math.min(a, x); e = Math.max(e, x); b = Math.min(b, y); f = Math.max(f, y); } const o = mk(e - a + 1, f - b + 1); o.getContext('2d').drawImage(c, -a, -b); return o; }
const fishURL = i => icon('f' + i, () => trim(fishS(i, 0, 1))), itemURL = id => icon('i' + id, () => itemS(id));
