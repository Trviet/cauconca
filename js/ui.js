// Bảng, túi đồ, cửa hàng, thông báo, âm thanh
const $ = id => document.getElementById(id);
const el = (t, c, ...k) => { const e = document.createElement(t); if (c) e.className = c; for (const x of k) if (x !== null && x !== undefined && x !== false) e.append(x); return e; };
const btn = (t, fn, c = '', dis) => { const b = el('button', c, t); b.type = 'button'; b.disabled = !!dis; b.onclick = fn; return b; };
const img = (u, c = 'ic') => { const i = el('img', c); i.src = u; i.alt = ''; i.draggable = false; return i; };
const xu = n => { const s = el('span', 'xu', img(itemURL('xu'), 'coin'), Math.round(n).toLocaleString('vi-VN')); return s; };
const UI = { open: null, tab: 0 };
let GP = null; // lời đáp của người vừa gặp trên biển
const kgs = v => v.toLocaleString('vi-VN') + ' kg';

/* ---------- Âm thanh ---------- */
let AC = null, muted = false, mus = null; try { muted = localStorage.getItem('dbc-mute') === '1'; } catch {}
function audio() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); musicInit(); } catch {} } else if (AC.state === 'suspended') AC.resume().catch(() => {}); }
function tone(f, t = .12, type = 'square', v = .05, to = 0, dl = 0) { if (!AC || muted) return; const o = AC.createOscillator(), a = AC.createGain(), s = AC.currentTime + dl; o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + t); a.gain.setValueAtTime(v, s); a.gain.exponentialRampToValueAtTime(.0001, s + t); o.connect(a).connect(Mus.sb); o.start(s); o.stop(s + t + .02); }
function noise(t = .25, v = .08, fr = 900) { if (!AC || muted) return; const n = AC.sampleRate * t | 0, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = AC.createBufferSource(), f = AC.createBiquadFilter(), a = AC.createGain(); f.type = 'lowpass'; f.frequency.value = fr; a.gain.value = v; s.buffer = b; s.connect(f).connect(a).connect(Mus.sb); s.start(); }
const SFX = { splash: () => noise(.4, .16, 1100), cast: () => { tone(300, .2, 'sine', .05, 900); setTimeout(() => noise(.25, .1), 420); }, bite: () => { tone(880, .08); tone(1175, .1, 'square', .05, 0, .09); }, hook: () => tone(420, .14, 'square', .05, 840), surge: () => tone(160, .22, 'sawtooth', .04, 90), coin: () => { tone(988, .07, 'square', .04); tone(1319, .2, 'square', .04, 0, .07); }, ding: () => { tone(1568, .3, 'sine', .07); }, ok: () => tone(660, .07, 'triangle', .07), door: () => { tone(200, .08, 'triangle', .1); tone(150, .1, 'triangle', .1, 0, .1); }, pour: () => noise(.5, .06, 2400), spear: () => noise(.12, .12, 3000), blip: () => tone(700, .05, 'triangle', .06), sad: () => tone(330, .3, 'triangle', .06, 180), snap: () => { noise(.1, .2, 4000); tone(240, .3, 'sawtooth', .05, 70); }, good: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .16, 'square', .04, 0, i * .08)), hurt: () => tone(140, .25, 'sawtooth', .07, 60) };
const sfx = k => { const f = SFX[k]; if (f && AC) f(); };

/* ---------- Thông báo ---------- */
function toast(t, ic, big) { const e = el('div', 'toast' + (big ? ' big' : ''), ic ? img(ic) : null, el('span', '', t)); $('toasts').append(e); while ($('toasts').children.length > (innerWidth < 760 || innerHeight < 460 ? 2 : 3)) $('toasts').firstChild.remove(); setTimeout(() => e.classList.add('out'), big ? 3200 : 2200); setTimeout(() => e.remove(), big ? 3600 : 2600); }
const NAME = ['Tí', 'Na'];
const MSG = { wait: 'Lồng cần thêm thời gian, lát nữa quay lại.', empty: 'Lưới trống. Thả lưới rồi lái thuyền qua đàn cá.', fast: 'Thuyền chạy nhanh quá, phải thu dây.', miss: 'Hụt mất rồi! Thấy dấu ! thì bấm ngay.', away: 'Cá kéo hết dây và chạy thoát.', faint: 'Hết khí! Bạn được kéo lên và rơi mất nửa số cá.', nomenu: 'Kho không còn cá cho thực đơn tối nay.' };
function onEv([, t, who, a, b]) {
  const mine = who < 0 || ctl.includes(who), p = W.P[who], two = W.P[0].on && W.P[1].on, nm = two && who >= 0 ? NAME[who] + ' bắt được ' : 'Bắt được ';
  const px = p ? (p.pl === 'r' ? p.x : absX(p)) : 0;
  if (t === 'sfx') { if (mine || ['splash', 'ding'].includes(a)) sfx(a); if (a === 'splash' && p && p.pl === 'w') puff(px + (p.st === 'net' ? -40 * W.boat.dir : p.dir * 50), 0, 14, '#eaffff', 40); }
  else if (t === 'catch') { sfx('coin'); toast(nm + FISH[a].n + ', ' + kgs(b), fishURL(a)); if (p) puff(px, -26, 8, '#eaffff', 30); }
  else if (t === 'new') { sfx('good'); toast('Loài mới! ' + FISH[a].n + ', ' + kgs(b), fishURL(a), 1); if (p) puff(px, -30, 16, '#ffe04a', 40); }
  else if (t === 'full') { if (mine) { sfx('sad'); toast('Thùng đá đầy rồi! Về bến bán cá hoặc nâng cấp thùng.'); } }
  else if (t === 'ui') { if (mine) openPanel(a); }
  else if (t === 'coin') { sfx('coin'); float(b, 128, '+' + a + ' xu', '#ffe04a', 1); }
  else if (t === 'sold') { sfx('coin'); toast('Bán được ' + a.toLocaleString('vi-VN') + ' xu', itemURL('xu')); }
  else if (t === 'bite') { if (mine) { sfx('bite'); if (navigator.vibrate) try { navigator.vibrate(60); } catch {} } }
  else if (t === 'msg') { if (mine && MSG[a]) toast(MSG[a]); }
  else if (t === 'snap') { sfx('snap'); if (mine) toast('Cá sổng mất rồi! Giữ ô xanh trùm lên con cá nhé.'); }
  else if (t === 'item') { sfx('ok'); toast('Nhặt được ' + ITEMS[a].n, itemURL(a)); }
  else if (t === 'hit') { sfx('blip'); puff(a, b, 6, '#ffb0a0', 20); }
  else if (t === 'hurt') { if (mine) { sfx('hurt'); toast('Cá dữ táp! Mất 12 giây khí.'); } }
  else if (t === 'gate') { if (Date.now() - (onEv.g || 0) > 4000) { onEv.g = Date.now(); toast('Sóng lớn quá! Cần nâng Thân thuyền để vào ' + ZONES[a].n + '.'); } }
  else if (t === 'up') { sfx('good'); toast('Đã có ' + GEAR[a].l[b] + '!', itemURL(a), 1); if (a === 'dive' && b === 1) setTimeout(() => toast(touch ? 'Lên thuyền hoặc ra cuối cầu tàu rồi bấm nút Lặn màu xanh.' : 'Lên thuyền hoặc ra cuối cầu tàu rồi bấm F để lặn. Hai người một máy: Na bấm ↓.', itemURL('dive'), 1), 1200); }
  else if (t === 'quest') { sfx('good'); toast('Xong: ' + QUESTS[a].n + '. Thưởng ' + QUESTS[a].r.toLocaleString('vi-VN') + ' xu', itemURL('xu'), 1); }
  else if (t === 'day') { closePanel(); toast((b ? 'Khuya quá, hai bạn ngủ quên. ' : '') + 'Ngày ' + a + ' bắt đầu. ' + seaOf(a).n + ': ' + seaOf(a).d, null, 1); }
  else if (t === 'open') { sfx('good'); toast('Quán mở cửa! Một bạn nấu, một bạn bưng.', itemURL('rest'), 1); }
  else if (t === 'close') { sfx('good'); toast(`Đóng cửa: ${b} lượt khách, thu ${a.toLocaleString('vi-VN')} xu`, itemURL('xu'), 1); }
  else if (EV2[t]) EV2[t](who, a, b);
  fxEv(t, a, b); if (t === 'msg' && a === 'saved' && !mine) return;
  hud(); if (['sold', 'up', 'quest', 'cup', 'ach', 'evt', 'chap', 'gain'].includes(t)) refreshPanel();
}
/* ---------- HUD ---------- */
let hudK = '';
function hud() {
  const rh = !!(W.E && W.E.k === 'ho' && W.E.s && mode !== 'menu'); if (rh !== hud.r) { hud.r = rh; document.body.classList.toggle('rhy', rh); }
  if (mode === 'menu') return; const hh = Math.floor(S.time) % 24, mm = Math.floor(S.time % 1 * 6) * 10, q = QUESTS[S.q], zn = ZONES[zoneAt(W.boat.x)].n, onl = mode === 'host' ? (Net.peer ? 'Đang chơi cùng Na' : 'Mã phòng ' + Net.code) : '';
  hud2(); const k = [purse(), S.day, hh, mm, S.q, q && q.v(S), holdN(), capN(), zn, onl, W.boat.x < 230, S.sy.c, S.sy.s, storyN()].join(); if (k === hudK) return; hudK = k;
  $('coins').replaceChildren(xu(purse())); $('hold').replaceChildren(img(itemURL('cool'), 'coin'), holdN() + '/' + capN()); $('hold').classList.toggle('full', holdN() >= capN());
  $('clock').textContent = `Ngày ${S.day}, ${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`; $('zone').textContent = W.boat.x < 230 ? 'Bến làng' : zn; $('sea').textContent = seaOf(S.day).n; $('sea').style.color = seaOf(S.day).c;
  $('quest').replaceChildren(...(q ? [el('b', '', q.n), el('span', '', `${q.t} (${Math.min(q.v(S), q.m)}/${q.m})`)] : [el('b', '', 'Bậc thầy biển cả'), el('span', '', 'Xong mọi nhiệm vụ!')]), ...storyHud()); $('online').textContent = onl; $('online').hidden = !onl; $('online').className = onl && !Net.peer ? 'wait' : '';
}
/* ---------- Bảng ---------- */
const row = (ic, big, name, desc, ...right) => el('div', 'row', img(ic, big ? 'ic fish' : 'ic'), el('div', 'tx', el('b', '', name), desc ? el('span', '', desc) : null), el('div', 'rt', ...right));
const PANELS = {
  bag: { t: 'Túi đồ', tabs: [['Cá', tabFish], ['Đồ', tabItems], ['Dụng cụ', tabGear], ['Kỹ năng', () => tabSkill()], ['Bộ sưu tập', tabDex], ['Nhiệm vụ', tabQuest], ['Cốt truyện', () => tabStory()], ['Sổ sự kiện', () => tabLog()], ['Thành tựu', () => tabAch()]] },
  mark: { t: 'Chợ cá', tabs: [['Bán cá', () => tabFish(1)], ['Bán đồ nhặt', () => tabItems(1)]] },
  shop: { t: 'Tiệm ngư cụ', tabs: [['Dụng cụ', () => shopG('shop')], ['Mồi, lồng, dầu', shopI]] },
  yard: { t: 'Xưởng thuyền', tabs: [['Nâng cấp', () => shopG('yard')]] },
  rest: { t: 'Quán Đôi Bạn', tabs: [['Nâng cấp', () => shopG('rest')], ['Thực đơn', tabMenu]] },
};
function tabFish(sell) { const L = FISH.filter(f => S.fish[f.id]), o = [el('p', 'note', `Đang giữ ${holdN()}/${capN()} con. ` + (sell ? 'Giá đổi mỗi ngày.' : 'Đem ra Chợ cá bán hoặc giữ lại nấu ở nhà hàng.'))];
  if (!L.length) return [...o, el('p', 'empty', 'Chưa có con cá nào. Ra thuyền quăng câu thôi!')];
  if (sell) { const v = L.reduce((a, f) => a + priceOf(S, f) * S.fish[f.id], 0); o.push(el('div', 'bar', btn(el('span', '', 'Bán hết: ', xu(v)), () => cmd('sellAll'), 'go'))); }
  return [...o, ...L.map(f => { const p = priceOf(S, f), up = p > f.p * 1.1, dn = p < f.p * .92; return row(fishURL(f.i), 1, rname(f, ` ×${S.fish[f.id]}`), RAR[f.r].n + (sell ? (up ? ', hôm nay được giá' : dn ? ', hôm nay giá thấp' : '') : `. Bán ${p} xu, nấu được ${f.sz} phần`), ...(sell ? [xu(p), btn('Bán 1', () => cmd('sell', f.id, 1)), S.fish[f.id] > 1 && btn('Tất cả', () => cmd('sell', f.id, 999))] : [xu(p)])); })]; }
function tabItems(sell) { const L = Object.keys(ITEMS).filter(k => (k === 'giun' || S.items[k]) && (!sell || ITEMS[k].sell)); if (!L.length) return [el('p', 'empty', 'Chưa nhặt được gì. Có đồ lặn thì xuống đáy biển tìm.')];
  return L.map(k => { const it = ITEMS[k]; return row(itemURL(k), 0, it.n + (k === 'giun' ? '' : ' ×' + S.items[k]), it.d, it.sell && sell ? [xu(it.sell * S.items[k]), btn('Bán', () => cmd('sellItem', k), 'go')] : null, it.sell && !sell ? xu(it.sell) : null, it.bait ? btn(S.bait === k ? 'Đang dùng' : 'Dùng', () => cmd('bait', k), S.bait === k ? 'on' : '', S.bait === k) : null, it.use && !sell ? btn(k === 'dau' ? 'Đổ dầu' : 'Mở', () => cmd('use', k), 'go') : null); }).map(flat); }
const rname = (f, t = '') => { const e = el('i', 'rn', f.n + t); e.style.color = RAR[f.r].c; return e; };
const flat = e => { return e; };
function tabGear() { return Object.keys(GEAR).map(k => { const G = GEAR[k], l = S.gear[k], none = /^Chưa/.test(G.l[l]); return row(itemURL(k), 0, `${G.n}: ${G.l[l]}`, none ? 'Mua ở ' + { shop: 'Tiệm ngư cụ', yard: 'Xưởng thuyền', rest: 'Nhà hàng', farm: 'Bè nuôi cá' }[G.g] : gdesc(G, l), pips(l, G.c.length - 1)); }); }
const gdesc = (G, l) => G.t(G.v[l]) + (G.fx && G.fx[l] ? ' ' + G.fx[l] + '.' : '');
const pips = (n, m) => { const e = el('span', 'pips'); e.title = `Cấp ${n}/${m}`; for (let i = 0; i < m; i++) e.append(el('i', i < n ? 'y' : '')); return e; };
function shopG(g_) { return Object.keys(GEAR).filter(k => GEAR[k].g === g_).map(k => { const G = GEAR[k], l = S.gear[k], n = l + 1, max = n >= G.c.length, lock = g_ === 'rest' && k !== 'rest' && !S.gear.rest; return row(itemURL(k), 0, max ? `${G.n}: ${G.l[l]}` : `${G.l[n]}`, max ? 'Đã tối đa. ' + gdesc(G, l) : gdesc(G, n), pips(l, G.c.length - 1), max ? null : btn(xu(G.c[n]), () => cmd('up', k), 'go', lock || S.coins < G.c[n])); }); }
function shopI() { return Object.keys(ITEMS).filter(k => ITEMS[k].buy).map(k => { const it = ITEMS[k]; return row(itemURL(k), 0, `${it.n} (có ${S.items[k] || 0})`, it.d, btn(xu(it.buy), () => cmd('buy', k, 1), 'go', S.coins < it.buy), k === 'long' || k === 'dau' ? null : btn(el('span', '', '5 cái ', xu(it.buy * 5)), () => cmd('buy', k, 5), 'go', S.coins < it.buy * 5)); }); }
const rtag = f => { const e = el('i', 'rt2', RAR[f.r].n); e.style.color = RAR[f.r].c; return e; };
function tabDex() { const n = Object.keys(S.dex).length, gr = el('div', 'grid'); for (const f of FISH) { const d = S.dex[f.id], c = el('div', 'card' + (d ? '' : ' no'), img(fishURL(f.i), 'ic fish'), el('b', '', d ? f.n : '???'), rtag(f), S.sho[f.id] ? el('span', 'sho', `Ánh kim ×${S.sho[f.id]}`) : null, el('span', '', d ? `Đã bắt ${d[0]}, nặng nhất ${kgs(d[1])}` : `${ZONES[f.z[0]].n}${f.wx ? ', khi có ' + WX[f.wx].n.toLowerCase() : f.night ? ', ban đêm' : f.trap ? ', dùng lồng' : ''}`)); gr.append(c); } return [el('p', 'note', `Đã tìm thấy ${n}/${FISH.length} loài.`), gr]; }
function tabQuest() { return QUESTS.map((q, i) => i > S.q + 2 ? null : el('div', 'row q' + (i < S.q ? ' done' : i > S.q ? ' next' : ''), el('div', 'tx', el('b', '', q.n), el('span', '', i < S.q ? 'Đã xong' : `${q.t} (${Math.min(q.v(S), q.m)}/${q.m})`)), el('div', 'rt', xu(q.r)))).filter(Boolean); }
function tabMenu() { const L = FISH.filter(f => S.fish[f.id] || S.por[f.id]); if (!S.gear.rest) return [el('p', 'empty', 'Mở nhà hàng trước đã.')]; if (!L.length) return [el('p', 'empty', 'Chưa có cá để nấu.')]; return [el('p', 'note', 'Khách gọi các món đang bật. Tắt món để giữ cá lại.'), ...L.map(f => row(icon('p' + f.i, () => plate(f.i)), 0, `Món ${f.n.toLowerCase()}`, `Còn ${(S.fish[f.id] || 0) * f.sz + (S.por[f.id] || 0)} phần`, xu(dishPrice(S, f)), btn(S.off[f.id] ? 'Đang tắt' : 'Đang bật', () => cmd('menu', f.id), S.off[f.id] ? '' : 'on')))]; }
function openPanel(k, tab = 0) { GP = null; UI.open = k; UI.tab = tab; $('panel').hidden = false; document.body.classList.add('pan'); refreshPanel(); $('pbody').scrollTop = 0; $('px').focus({ preventScroll: true }); clearKeys(); }
function closePanel() { UI.open = null; $('panel').hidden = true; document.body.classList.remove('pan'); if (mode !== 'menu') save(); }
function refreshPanel() { if (!UI.open) return; const P = PANELS[UI.open], sc = $('pbody').scrollTop; $('pt').textContent = P.t; $('pc').replaceChildren(xu(purse())); $('tabs').hidden = P.tabs.length < 2; $('tabs').replaceChildren(...P.tabs.map((t, i) => { const b = btn(t[0], () => { UI.tab = i; refreshPanel(); $('pbody').scrollTop = 0; }, i === UI.tab ? 'on' : ''); b.setAttribute('aria-pressed', i === UI.tab); return b; })); $('pbody').replaceChildren(...P.tabs[UI.tab][1]()); $('pbody').scrollTop = sc; }

/* ---------- Màn hình đầu ---------- */
let page = 'main', busy = '';
function drawMenu() {
  const m = $('mbody'); if (page === 'main') { const c = saved ? `Chơi tiếp từ ngày ${saved.day}, có ${saved.coins.toLocaleString('vi-VN')} xu` : 'Chuyến ra khơi đầu tiên';
    m.replaceChildren(btn('2 người, chung 1 máy', () => startLocal(2), 'go'), btn('2 người, 2 máy online', () => { page = 'net'; drawMenu(); }, 'go'), btn('Chơi một mình', () => startLocal(1)), btn('Cách chơi', () => { page = 'help'; drawMenu(); }), el('p', 'note', c), ...(saved ? [btn('Chơi lại từ đầu', () => { page = 'wipe'; drawMenu(); }, 'link')] : []), btn('Nhập mã lưu', () => { page = 'code'; drawMenu(); }, 'link')); }
  else if (page === 'code') { const t = el('textarea', 'code'); t.placeholder = 'Dán mã lưu vào đây'; t.setAttribute('aria-label', 'Mã lưu'); m.replaceChildren(el('p', '', saved ? `Dán mã để chơi tiếp. Tiến trình ngày ${saved.day} trên máy này sẽ bị thay.` : 'Dán mã để chơi tiếp tiến trình đã lưu.'), t, btn('Dùng mã này', () => { const s = fromCode(t.value); if (!s) return toast('Mã không đúng hoặc bị thiếu.'); s.ts = Date.now(); saved = s; const j = JSON.stringify(s); try { localStorage.setItem(KEY, j); } catch {} if (cloud_) cloud_.set({ json: j }).catch(() => {}); page = 'main'; drawMenu(); toast(`Đã nạp tiến trình ngày ${s.day}.`, null, 1); }, 'go'), btn('Quay lại', () => { page = 'main'; drawMenu(); })); }
  else if (page === 'wipe') m.replaceChildren(el('p', '', `Xoá hết tiến trình ngày ${saved.day}? Không lấy lại được.`), btn('Xoá và chơi lại', () => { saved = null; try { localStorage.removeItem(KEY); } catch {} if (cloud_) cloud_.delete().catch(() => {}); page = 'main'; drawMenu(); }, 'red'), btn('Giữ lại', () => { page = 'main'; drawMenu(); }));
  else if (page === 'help') m.replaceChildren(help(), btn('Quay lại', () => { page = 'main'; drawMenu(); }));
  else {
    const t = el('input', 'pin'); Object.assign(t, { type: 'text', inputMode: 'numeric', maxLength: 4, autocomplete: 'off', placeholder: '0000', value: Net.typed || '', id: 'pin' });
    const go = async () => { if (busy || $('vao').disabled) return; busy = 1; t.blur(); $('vao').textContent = 'Đang tìm phòng ' + t.value + '…'; drawRooms(); try { await joinRoom(t.value); } catch (x) { console.warn(x); toast(x.message === 'full' ? 'Phòng này đã đủ 2 người.' : x.message === 'no-host' ? `Không thấy phòng ${Net.typed}. Xem lại mã, và máy kia phải đang mở phòng.` : x.message === 'p2p' ? 'Thấy phòng nhưng hai mạng không nối được với nhau. Thử đổi wifi sang 4G hoặc ngược lại.' : 'Chưa vào được phòng. Kiểm tra mạng rồi thử lại nhé.', null, 1); } busy = ''; if (mode === 'menu' && page === 'net') drawMenu(); };
    t.oninput = () => { t.value = Net.typed = t.value.replace(/\D/g, '').slice(0, 4); drawRooms(); }; t.onkeydown = e => { if (e.key === 'Enter') go(); };
    const lb = el('label', 'pl', 'Nhập mã phòng 4 số'); lb.htmlFor = 'pin'; const v = btn('Vào phòng', go, 'go'); v.id = 'vao';
    const mk = btn('Tạo phòng, lấy mã', async e => { if (busy) return; busy = 1; e.target.textContent = 'Đang tạo phòng…'; try { await hostRoom(); startHost(); } catch (x) { console.warn(x); toast('Không tạo được phòng. Thử lại nhé.'); busy = ''; drawMenu(); } busy = ''; }, 'go'); mk.id = 'mk';
    m.replaceChildren(mk, lb, el('div', 'pr', t, v), el('div', 'rooms'), btn('Quay lại', () => { if (busy) return; page = 'main'; drawMenu(); })); drawRooms();
  }
}
// Trạng thái kết nối và khoá nút; không dựng lại ô nhập để khỏi mất số đang gõ
function drawRooms() { const r = document.querySelector('.rooms'); if (!r) return; const on = Net.lobby && !Net.dead; $('mk').disabled = !on || !!busy; $('vao').disabled = !on || !/^\d{4}$/.test($('pin').value);
  r.replaceChildren(el('p', 'note', on ? 'Một máy tạo phòng rồi gửi mã cho máy kia. Hai máy dùng mạng khác nhau vẫn được.' : !Net.ready ? 'Đang kết nối…' : (window.claude ? 'Chưa kết nối online được. Cả hai cần mở trang này trên claude.ai và đăng nhập.' : 'Chưa kết nối online được. Thử tải lại trang hoặc dùng trình duyệt khác.') + ' Bạn vẫn chơi chung 1 máy được.')); }
function help() { const d = el('div', 'help'); d.innerHTML = `<h3>Phím trên PC</h3><table><tr><th></th><th>Tí (nón lá)</th><th>Na (mũ xanh)</th></tr><tr><td>Đi, chỉnh dây</td><td>W A S D</td><td>← ↑ ↓ →</td></tr><tr><td>Hành động</td><td>E</td><td>Enter</td></tr><tr><td>Nút phụ</td><td>Q</td><td>Shift phải</td></tr><tr><td>Lặn, tăng tốc</td><td>F hoặc S</td><td>↓</td></tr></table><p>Chơi một mình hoặc online thì dùng bộ phím nào cũng được. Phím I mở túi đồ. Trên điện thoại: cần tròn để đi, hai nút bên cạnh để hành động, chơi 2 người thì xoay ngang.</p><h3>Câu cá</h3><p>Giữ nút rồi thả để quăng. Lên xuống để chỉnh độ sâu. Hiện dấu ! thì bấm ngay. Lúc kéo cá có cột dọc: giữ nút thì ô xanh lên, thả ra thì ô rơi xuống. Giữ ô xanh trùm lên con cá cho đầy thanh bên cạnh là bắt được. Cá có loại lượn đều, loại hay phóng, loại hay lặn đáy, loại hay ngoi lên; cá huyền thoại thì khó đoán. Ô xanh không rời cá lần nào sẽ được thưởng kinh nghiệm. Chơi một mình hoặc online thì chạm hay giữ chuột chỗ nào trên màn hình cũng được. Bạn đứng cạnh giữ nút để kéo phụ: ô dài hơn, thanh đầy nhanh hơn.</p><h3>Lặn</h3><p>Mua Đồ lặn ở tiệm ngư cụ. Lên thuyền hoặc ra cuối cầu tàu, bấm nút Lặn (PC: F, hoặc ↓ cho Na) để mặc đồ, xong thì bấm Nhảy xuống. Dưới nước, giữ nút để ngắm, đẩy cần để xoay hướng, thả ra để bắn. Giữ tới khi vạch ngắm hoá vàng thì xiên xa và mạnh hơn. Mặt nước nạp lại khí. Muốn lên thì bơi về cạnh thuyền rồi bấm Lên thuyền. Hết khí sẽ mất nửa số cá.</p><h3>Cùng nhau</h3><p>Một người lái, một người thả lưới ở đuôi thuyền. Về bến bán cá ở chợ, hoặc từ 16:00 mở nhà hàng: một người nấu, một người bưng. Nâng thuyền để ra vùng biển mới, mua đồ lặn để xuống đáy.</p><h3>Thời tiết và sự kiện</h3><p>Xem dự báo trong Hải đồ. Mưa thì cá cắn nhanh, bão thì có cá sấm sét nhưng thuyền dễ thủng: đứng cạnh chỗ phun nước và giữ nút để vá. Gặp cướp biển thì lên boong ném trả hoặc bỏ chạy, gặp Kraken thì giữ nút để chém xúc tu.</p><h3>Cốt truyện và trùm biển</h3><p>Bà Tư đứng ở đầu cầu tàu, nói chuyện để theo dấu bảy mảnh ngọc của Long Vương. Đánh trùm: tránh vệt đỏ trên boong, ném liên tục, và ném mạnh tay khi nó mệt. Gặp thuyền lạ thì lại gần trò chuyện, mỗi lựa chọn có kết quả riêng.</p><h3>Hò kéo lưới</h3><p>Bấm nút hành động khi ô màu chạm khung trắng, đúng theo nhịp nhạc. Ô vàng của Tí, ô xanh của Na, ô lục thì cả hai cùng bấm.</p><h3>Mỗi ngày một kiểu biển</h3><p>Kiểu biển đổi mỗi sáng, mỗi kiểu có một lợi thế riêng. Tên kiểu biển hôm nay nằm dưới ô thời tiết, lịch những ngày tới ở Hải đồ.</p><h3>Đi xa</h3><p>Chạy thuyền tốn dầu, hết dầu vẫn đi được nhưng rất chậm. Trạm giữa biển bán được cá, đổ dầu và ngủ lại. Phím M mở Hải đồ.</p><h3>Tiêu xu</h3><p>Đi sang trái trong làng có bảng tin, bè nuôi cá, sòng Cá Ngựa và tiệm quần áo. Sòng chỉ dùng xu trong game và về lâu dài nhà cái luôn lời một chút.</p>`; return d; }
