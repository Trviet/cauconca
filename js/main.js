// Điều khiển + vòng lặp chính
let ctl = [0], touch = matchMedia('(pointer: coarse)').matches;
const keys = new Set(), edge = [{ a: 0, b: 0, c: 0 }, { a: 0, b: 0, c: 0 }];
const KM = [{ l: ['KeyA'], r: ['KeyD'], u: ['KeyW'], d: ['KeyS'], a: ['KeyE', 'Space'], b: ['KeyQ'], c: ['KeyF'] }, { l: ['ArrowLeft'], r: ['ArrowRight'], u: ['ArrowUp'], d: ['ArrowDown'], a: ['Enter', 'Numpad0', 'Period'], b: ['ShiftRight', 'NumpadDecimal', 'Slash'], c: ['ControlRight', 'Comma', 'Numpad1'] }];
const pads = [{ x: 0, y: 0, a: 0, b: 0 }, { x: 0, y: 0, a: 0, b: 0 }];
function clearKeys() { keys.clear(); for (const p of pads) p.x = p.y = p.a = p.b = p.c = 0; for (const e of edge) e.a = e.b = e.c = 0; document.querySelectorAll('.knob').forEach(k => k.style.transform = ''); }
addEventListener('keydown', e => { audio(); if (e.target.tagName === 'TEXTAREA' && e.code !== 'Escape') return; if (mode === 'menu') return; if (e.code === 'Escape' || e.code === 'KeyI') { if (UI.open) closePanel(); else openPanel('bag'); e.preventDefault(); return; } if (e.code === 'KeyM') { if (UI.open) closePanel(); else openPanel('map'); return; } if (UI.open) return;
  if (touch) { touch = false; layoutPads(); } if (/^(Arrow|Space|Enter|Tab|Slash)/.test(e.code)) e.preventDefault(); if (e.repeat) return; keys.add(e.code); for (const i of [0, 1]) for (const k of ['a', 'b', 'c']) if (KM[i][k].includes(e.code)) edge[ctl.length > 1 ? i : 0][k] = k === 'c' ? performance.now() + 180 : 1; });
addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', clearKeys);
function readInput() { // trả về phím cho từng người đang điều khiển trên máy này
  return ctl.map((pi, n) => { const M = ctl.length > 1 ? [KM[n]] : KM, h = k => M.some(m => m[k].some(c => keys.has(c))) ? 1 : 0, P = pads[n], E = edge[n]; const o = { x: h('r') - h('l') || P.x, y: h('d') - h('u') || (h('c') || P.c || E.c > performance.now() ? 1 : 0) || P.y, a: h('a') || P.a, b: h('b') || P.b, pa: E.a, pb: E.b }; E.a = E.b = 0; return o; });
}
/* ---------- Nút cảm ứng ---------- */
function layoutPads() { const r = $('pads'); r.replaceChildren(); r.hidden = !touch || mode === 'menu'; if (r.hidden) return; r.className = ctl.length > 1 ? 'two' : 'one';
  ctl.forEach((pi, n) => { const st = el('div', 'stick', el('div', 'knob')), kn = st.firstChild, A = el('div', 'pb a', el('span')), B = el('div', 'pb b', el('span')), C = el('div', 'pb c', el('span')), d = el('div', 'pad p' + n, st, el('div', 'pbs', B, A, C)); C.hidden = true; r.append(d); const P = pads[n]; let id = null;
    const mv = e => { const q = st.getBoundingClientRect(), R_ = q.width / 2, dx = e.clientX - q.left - R_, dy = e.clientY - q.top - R_, m = Math.hypot(dx, dy) || 1, k = Math.min(m, R_ * .75) / m; P.x = Math.abs(dx * k / (R_ * .75)) < .22 ? 0 : dx * k / (R_ * .75); P.y = Math.abs(dy * k / (R_ * .75)) < .3 ? 0 : dy * k / (R_ * .75); kn.style.transform = `translate(${dx * k}px,${dy * k}px)`; };
    st.onpointerdown = e => { audio(); id = e.pointerId; st.setPointerCapture(id); mv(e); e.preventDefault(); }; st.onpointermove = e => { if (e.pointerId === id) mv(e); }; st.onpointerup = st.onpointercancel = () => { id = null; P.x = P.y = 0; kn.style.transform = ''; };
    for (const [b, k] of [[A, 'a'], [B, 'b'], [C, 'c']]) { b.onpointerdown = e => { audio(); b.setPointerCapture(e.pointerId); P[k] = 1; edge[n][k] = k === 'c' ? performance.now() + 180 : 1; b.classList.add('dn'); e.preventDefault(); }; b.onpointerup = b.onpointercancel = () => { P[k] = 0; b.classList.remove('dn'); }; } }); }
function padLabels() { if (!touch || mode === 'menu') return; ctl.forEach((pi, n) => { const C = ctx(W.P[pi]), d = document.querySelector('.p' + n); if (!d) return; for (const k of ['a', 'b']) { const e = d.querySelector('.' + k), t = C[k] ? C[k][0] : '', s = e.firstChild; if (s.textContent !== t) s.textContent = t; e.classList.toggle('off', !t); } const c = d.querySelector('.c'), t = C.d ? C.d[0] : ''; if (c.hidden === !!t) { c.hidden = !t; if (!t) { pads[n].c = 0; c.classList.remove('dn'); } } if (t && c.firstChild.textContent !== t) c.firstChild.textContent = t; }); }
addEventListener('pointerdown', e => { audio(); if (e.pointerType === 'touch' && !touch) { touch = true; layoutPads(); } }, true); addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('gesturestart', e => e.preventDefault());

// Lúc cá cắn và lúc kéo cá: chạm hoặc giữ chuột chỗ nào trên khung cảnh cũng tính là nút hành động
let hold = null; cv.addEventListener('pointerdown', e => { if (mode === 'menu' || UI.open || ctl.length > 1) return; const p = W.P[ctl[0]]; if (p.st === 'line' && p.bt > 0) edge[0].a = 1; else if (p.st !== 'fight') return; hold = e.pointerId; pads[0].a = 1; });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { if (e.pointerId === hold) { hold = null; pads[0].a = 0; } });

/* ---------- Bắt đầu / thoát ---------- */
function begin(m, c) { mode = m; ctl = c; clearKeys(); $('menu').hidden = true; $('hud').hidden = false; for (const c of cams) { delete c.x; delete c.y; } split = false; hudK = hud2K = ''; codeOn = 0; CZ.d = null; layoutPads(); hud(); }
function fresh() { S = saved ? fixSave(JSON.parse(JSON.stringify(saved))) : newSave(); resetWorld(); W.P[0].on = 1; }
function hint() { if (saved) setTimeout(() => { const q = seaOf(S.day); toast(`Hôm nay: ${q.n}. ${q.d}`, null, 1); }, 700); if (!saved) setTimeout(() => toast(touch ? 'Đi sang phải, lên thuyền rồi cầm lái ra khơi!' : 'Đi sang phải ra cầu tàu, lên thuyền rồi cầm lái ra khơi!', itemURL('hull'), 1), 600); }
function startLocal(n) { fresh(); if (!saved) { W.P[0].x = -60; W.P[1].x = -90; } W.P[1].on = n > 1 ? 1 : 0; begin('local', n > 1 ? [0, 1] : [0]); hint(); save(1); }
function startHost() { fresh(); if (!saved) W.P[0].x = -60; begin('host', [0]); hint(); toast('Phòng ' + Net.code + ' đã mở. Gửi mã này cho bạn của bạn để vào cùng.', null, 1); save(1); }
function startGuest(d) { S = newSave(); resetWorld(); for (const p of W.P) p.on = 1; W.tb = d.b[0]; W.boat.x = d.b[0]; W.loot = []; begin('guest', [1]); toast('Bạn là Na, mũ xanh. Ra khơi thôi!', null, 1); }
function toMenu() { if (mode === 'menu') return; if (mode !== 'guest') { save(1); saved = JSON.parse(JSON.stringify(S)); } leaveNet(); closePanel(); mode = 'menu'; page = 'main'; $('menu').hidden = false; $('hud').hidden = true; layoutPads(); demo(); drawMenu(); }
function demo() { S = newSave(); S.time = 17.5; S.gear.hull = 1; S.gear.net = 1; resetWorld(); W.boat.x = 250; const [a, b] = W.P; a.on = b.on = 1; a.onb = b.onb = 1; a.x = 44; a.st = 'line'; a.hx = 60; a.hy = 40; b.x = -20; b.dir = -1; }
/* ---------- Vòng lặp ---------- */
let last = 0, hT = 0, sT = 0, rafT = 0, rafE = 16, odd = 0;
function frame(t) {
  requestAnimationFrame(frame); const gap = t - rafT; rafT = t; if (gap > 0 && gap < 60) rafE += (gap - rafE) * .05;
  // Màn hình 120 Hz trên điện thoại: vẽ cách khung để giữ đều 60, đỡ nóng máy
  if (touch && rafE < 10 && (odd ^= 1)) return; const dt = Math.min(.05, (t - last) / 1000 || .016); gfxWatch(last ? t - last : 16); last = t; tick(dt); draw(dt);
}
function tick(dt) {
  if (mode === 'menu') { W.t += dt; stepFish(dt); return; }
  const I = readInput();
  if (UI.open) for (const i of I) i.x = i.y = i.a = i.b = i.pa = i.pb = 0;
  if (mode === 'guest') { const p = W.P[1].in; Object.assign(p, I[0]); if (I[0].pa) Net.pa++; if (I[0].pb) Net.pb++; guestStep(dt); netTick(dt); }
  else { ctl.forEach((pi, n) => { const p = W.P[pi].in, i = I[n]; p.x = i.x; p.y = i.y; p.a = i.a; p.b = i.b; p.pa = p.pa || i.pa; p.pb = p.pb || i.pb; }); if (!(UI.open && !(mode === 'host' && Net.peer))) sim(dt); if (mode === 'host') netTick(dt); if ((sT += dt) > 8) { sT = 0; save(); } }
  if ((hT += dt) > .12) { hT = 0; hud(); padLabels(); }
}
// Khi tab bị ẩn, chủ phòng vẫn giữ nhịp để bạn chơi không bị đứng hình
setInterval(() => { if (document.hidden && mode === 'host' && Net.peer) for (let i = 0; i < 20; i++) tick(.05); }, 1000);
addEventListener('pagehide', () => save(1)); document.addEventListener('visibilitychange', () => { if (document.hidden) save(1); });
$('bbag').onclick = () => openPanel('bag'); $('bmap').onclick = () => openPanel('map'); $('bsys').onclick = () => openPanel('sys'); $('px').onclick = closePanel; $('panel').onclick = e => { if (e.target === $('panel')) closePanel(); };
$('bbag').prepend(img(itemURL('cool'), 'coin')); resetWorld(); demo(); drawMenu(); requestAnimationFrame(frame);
