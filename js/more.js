// Bảng mới: hải đồ, kỹ năng, bảng tin, bè cá, sòng bạc, trang phục, trạm dừng, lưu game
const vn = n => Math.round(n).toLocaleString('vi-VN');
const refP = f => () => f();
const head = t => el('h3', 'hd', t);
const note = t => el('p', 'note', t);
const BI = i => ['bau', 'ga', 'nai'].includes(BC[i][0]) ? itemURL(BC[i][0]) : fishURL({ cua: FI.cua.i, tomx: FI.tom.i, ca: FI.chi.i }[BC[i][0]]);
/* ---------- Hải đồ ---------- */
function mapCv() {
  const c = mk(620, 150), q = c.getContext('2d'), X = x => 6 + (x + 200) / (WORLD_END + 200) * 608;
  ZONES.forEach((z, i) => { const a = X(i ? z.x0 : 0), b = X(z.x1), lock = i > S.gear.hull; for (let y = 24; y < 150; y++) R(q, mix(z.w[0], z.w[1], (y - 24) / 110), a, y, b - a + 1, 1); for (let x = a | 0; x <= b; x += 2) { const y = 24 + bed((x - 6) / 608 * (WORLD_END + 200) - 200) / 790 * 118; R(q, z.g[1], x, y, 2, 150 - y); R(q, z.g[0], x, y, 2, 3); } if (lock) { q.globalAlpha = .62; R(q, '#17142a', a, 24, b - a + 1, 126); q.globalAlpha = 1; } });
  R(q, '#5fae5a', 0, 18, X(100), 132); R(q, '#e6c896', 0, 30, X(100), 120); R(q, '#d8412f', 3, 8, 12, 5); R(q, '#fff0d0', 5, 13, 8, 6);
  POSTS.forEach((p, i) => { const x = X(p.x); R(q, S.vis[i] ? '#ffc93c' : '#8c949c', x - 4, 15, 9, 9); R(q, '#17142a', x - 1, 18, 3, 6); });
  if (S.tm) { const x = X(S.tm); pline(q, x - 4, 28, x + 4, 36, '#ff4a3a', 2); pline(q, x + 4, 28, x - 4, 36, '#ff4a3a', 2); }
  if (W.E) { R(q, EVN[W.E.k].c, X(W.E.x) - 3, 5, 7, 7); }
  const bc = chap(); if (bc && bc.bs && S.sy.s === 1) { const x = X(BOSS[bc.bs].x); R(q, '#17142a', x - 7, 24, 15, 15); R(q, '#ff4a3a', x - 6, 25, 13, 13); R(q, '#fff', x - 4, 28, 3, 3); R(q, '#fff', x + 2, 28, 3, 3); R(q, '#fff', x - 3, 34, 7, 2); }
  const b = X(W.boat.x); R(q, '#17142a', b - 7, 13, 15, 10); R(q, '#ffffff', b - 6, 18, 13, 4); R(q, '#d8412f', b - 1, 9, 3, 9); return c;
}
function tabMap() {
  const c = mapCv(); c.className = 'map'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Bản đồ vùng biển');
  return [c, note(`Bạn đang ở ${W.boat.x < 230 ? 'bến làng' : ZONES[zoneAt(W.boat.x)].n}.` + (S.tm ? ' Dấu X đỏ là chỗ kho báu.' : '') + (chap() && chap().bs && S.sy.s === 1 ? ` Mặt đỏ là chỗ ${BOSS[chap().bs].n} ẩn náu.` : '') + (S.res ? ' Trên thuyền có người gặp nạn, đưa về bến hoặc trạm gần nhất.' : '')),
    ...ZONES.map((z, i) => { const ok = i <= S.gear.hull, L = FISH.filter(f => f.z.includes(i)), n = L.filter(f => S.dex[f.id]).length; return row(fishURL(L.filter(f => !f.wx && !f.trap).pop().i), 1, z.n, ok ? `Sâu tới ${z.dep} m, đã tìm thấy ${n}/${L.length} loài` : `Cần ${GEAR.hull.l[i]}`, ok ? null : el('span', 'tag', 'Chưa mở')); })];
}
function tabWx() {
  const o = [], left = Math.max(0, S.wt - nowH()), one = (k, t) => row(itemURL(k), 0, `${t}: ${WX[k].n}`, WX[k].d); o.push(one(S.wx, 'Bây giờ'), one(S.nx, `Khoảng ${Math.max(1, Math.round(left))} giờ nữa`)); o.push(head('Lịch sắp tới'));
  for (let d = S.day; d < S.day + 6; d++) { const e = dayEv(d); o.push(row(itemURL(e === 'cho' ? 'xu' : e === 'thi' ? 'rod' : e === 'den' ? 'deco' : e === 'tra' ? 'lamp' : e === 'gio' ? 'sao' : e === 'mua' ? 'tom' : e === 'cuoi' ? 'ngoc' : e === 'khach' ? 'rest' : 'giun'), 0, d === S.day ? `Hôm nay, ngày ${d}` : `Ngày ${d}`, `Biển: ${seaOf(d).n}. ${seaOf(d).d}` + (e ? ` Ở làng: ${DAYEV[e].n}. ${DAYEV[e].d}` : ''))); } return o;
}
/* ---------- Kỹ năng, thành tựu ---------- */
function tabSkill() { const l = level(), a = xpOf(l), b = xpOf(l + 1), p = points(); return [el('div', 'xp', el('b', '', `Cấp ${l}`), el('div', 'xb', (() => { const i = el('i'); i.style.width = clamp((S.xp - a) / (b - a) * 100, 0, 100) + '%'; return i; })()), el('span', '', `${vn(S.xp - a)}/${vn(b - a)}`)), note(p > 0 ? `Còn ${p} điểm để cộng.` : 'Câu cá, bán hàng và vượt sự kiện để lên cấp, mỗi cấp được 1 điểm.'), ...Object.keys(SKILL).map(k => row(itemURL(SKILL[k].ic), 0, SKILL[k].n, SKILL[k].d, pips(skN(S, k), 5), skN(S, k) < 5 ? btn('Cộng 1', () => cmd('skill', k), 'go', p <= 0) : null))]; }
function tabAch() { return ACH.map(a => { const n = Math.min(a.m, cnt(S, a.id)), d = S.ach[a.id]; return row(itemURL(d ? 'sao' : 'chai'), 0, a.n, `${a.t} (${n}/${a.m})`, d ? el('span', 'tag ok', 'Đã nhận') : xu(a.r)); }); }
/* ---------- Bảng tin ---------- */
function tabOrder() { const O = orders(S); return [note('Đơn đổi mỗi sáng, trả hơn gấp đôi giá chợ.'), ...O.map((o, i) => { const have = S.fish[o.f.id] || 0, done = S.od[0] === S.day && S.od[i + 1]; return row(fishURL(o.f.i), 1, `${o.n} con ${o.f.n}`, done ? 'Đã giao' : `Đang có ${have}. Sống ở ${ZONES[o.f.z[0]].n}`, xu(o.r), done ? null : btn('Giao', () => cmd('order', i), 'go', have < o.n)); })]; }
function tabCup() { if (dayEv(S.day) !== 'thi') { let d = S.day + 1; while (dayEv(d) !== 'thi') d++; return [el('p', 'empty', `Hội thi câu cá lần tới vào ngày ${d}. Hôm đó bắt càng nhiều ký cá càng tốt.`)]; } const L = [...RIVAL.map((r, i) => [r[0], rivalKg(S, i)]), ['Hai bạn', S.dkg]].sort((a, b) => b[1] - a[1]); return [note(S.cup ? 'Hội thi hôm nay đã kết thúc.' : 'Chốt kết quả lúc 20:00 hoặc khi hai bạn đi ngủ.'), ...L.map((r, i) => row(itemURL(i ? 'rod' : 'sao'), 0, `Hạng ${i + 1}: ${r[0]}`, kgs(r[1]), r[0] === 'Hai bạn' ? el('span', 'tag ok', 'Bạn') : null))]; }
/* ---------- Bè nuôi ---------- */
function tabPen() {
  if (!S.gear.farm) return [note('Mua bè để nuôi cá. Mỗi sáng cá trong bè sinh thêm con.'), ...shopG('farm')]; const mx = GEAR.farm.v[S.gear.farm], n = penN(), P = FISH.filter(f => S.pen[f.id]), H = FISH.filter(f => S.fish[f.id] && canPen(f));
  return [note(`Trong bè có ${n}/${mx} con. Cần ít nhất 2 con cùng loài để sinh sản. Mỗi sáng thêm tối đa ${bornMax()} con.`), ...P.map(f => row(fishURL(f.i), 1, `${f.n} ×${S.pen[f.id]}`, S.pen[f.id] > 1 ? 'Sáng mai có thêm con' : 'Cần thêm 1 con nữa', btn('Vớt 1', () => cmd('penOut', f.id, 1)), S.pen[f.id] > 1 && btn('Vớt hết', () => cmd('penOut', f.id, 999)))), head('Thả từ thùng cá'), ...(H.length ? H.map(f => row(fishURL(f.i), 1, `${f.n} ×${S.fish[f.id]}`, RAR[f.r].n, btn('Thả 1', () => cmd('penIn', f.id), 'go', n >= mx))) : [note('Không có cá nào nuôi được. Bè nhận cá Thường và Hiếm cỡ vừa.')]), head('Nâng cấp'), ...shopG('farm')];
}
/* ---------- Sòng bạc: chỉ dùng xu trong game ---------- */
const CZ = { b: [0, 0, 0, 0, 0, 0], chip: 10, n: 10, r: 0, g: '', d: null, t: 0, w: 0, end: 0, hold: 0, iv: 0, wait: 0 };
const rolling = () => Date.now() < CZ.end;
const purse = () => rolling() ? CZ.hold : S.coins;
function play(name, a, b, cost) { if (rolling() || Date.now() < CZ.wait || cost > S.coins) return; CZ.wait = Date.now() + 700; cmd(name, a, b); }
function onBet([g_, d], [t, w]) { if (UI.open !== 'casino') return; Object.assign(CZ, { g: g_, d, t, w, hold: S.coins - w, end: Date.now() + (g_ === 'race' ? 4200 : 1300) }); clearInterval(CZ.iv); sfx('reel'); refreshPanel(); hud(); let k = 0; CZ.iv = setInterval(() => { spin(); if (++k % 3 === 0) sfx('blip'); if (!rolling()) { clearInterval(CZ.iv); sfx(w > t ? 'good' : w ? 'coin' : 'sad'); refreshPanel(); hud(); } }, 80); }
const cellU = (g_, v) => g_ === 'bc' ? BI(v) : fishURL(FI[REEL[v][0]].i);
function spin() { const e = $('cz'); if (!e) return; if (CZ.g === 'race') return raceMove(e); const r = rolling(), left = CZ.end - Date.now(); e.querySelectorAll('img').forEach((m, i) => { m.src = cellU(CZ.g, r && left > (2 - i) * 330 ? Math.random() * 6 | 0 : CZ.d[i]); }); }
function raceMove(e) { const T = 4000, k = clamp(1 - (CZ.end - 200 - Date.now()) / T, 0, 1), [win, , sd] = CZ.d; e.querySelectorAll('.lane img').forEach((m, i) => { const f = i === win ? 1 : .8 + hash(sd, i) * .14, p = k * f + Math.sin(k * Math.PI) * (hash(sd, i + 9) - .5) * .24 + Math.sin(k * 14 + i * 2) * .012 * Math.sin(k * Math.PI); m.style.left = `calc(${clamp(p, 0, 1) * 100}% - ${clamp(p, 0, 1) * 64}px)`; }); }
const outcome = g_ => CZ.g !== g_ || !CZ.d ? 'Chọn mức cược rồi bắt đầu.' : rolling() ? (g_ === 'race' ? 'Đang đua…' : 'Đang quay…') : CZ.w > CZ.t ? `Thắng! Nhận ${vn(CZ.w)} xu` : CZ.w ? `Lấy lại ${vn(CZ.w)} xu` : `Mất ${vn(CZ.t)} xu, lần sau nhé`;
const stage = (g_, n) => { const e = el('div', 'reels', ...Array.from({ length: n }, (_, i) => el('div', 'cell', img(cellU(g_, CZ.g === g_ && CZ.d ? CZ.d[i] : i + 1), 'ic fish')))); e.id = 'cz'; return e; };
const steps = () => [10, 50, 200, 1000, 5000, 20000].filter(v => v <= maxBet());
const chips = (cur, f) => el('div', 'chipsr', ...steps().map(v => btn(vn(v), () => { f(v); refreshPanel(); }, cur === v ? 'on' : '', rolling())));
const luck = t => note(`${t} Mức cược tối đa ${vn(maxBet())} xu, tăng theo cấp. Chỉ dùng xu trong game.`);
function tabBC() { const t = CZ.b.reduce((a, v) => a + v, 0); return [stage('bc', 3), el('p', 'res', outcome('bc')), chips(CZ.chip, v => CZ.chip = v), el('div', 'board', ...BC.map((c, i) => { const b = btn('', () => { if (t + CZ.chip > Math.min(maxBet(), S.coins)) return toast('Quá mức cược hoặc không đủ xu.'); CZ.b[i] += CZ.chip; sfx('blip'); refreshPanel(); }, CZ.b[i] ? 'bet' : '', rolling()); b.append(img(BI(i), 'ic fish'), el('span', '', c[1]), el('b', '', CZ.b[i] ? vn(CZ.b[i]) : '')); return b; })), el('div', 'two2', btn('Bỏ cược', () => { CZ.b.fill(0); refreshPanel(); }, '', !t || rolling()), btn(`Lắc (${vn(t)} xu)`, () => play('bc', CZ.b.join(), 0, t), 'go', !t || t > S.coins || rolling())), luck('Ra một mặt trả gấp 2, hai mặt gấp 3, ba mặt gấp 4 tiền cược.')]; }
function tabSlot() { return [stage('slot', 3), el('p', 'res', outcome('slot')), chips(CZ.n, v => CZ.n = v), btn(`Quay (${vn(CZ.n)} xu)`, () => play('slot', CZ.n, 0, CZ.n), 'go big', CZ.n > S.coins || rolling()), el('div', 'pay', ...REEL.map(r => el('div', '', img(fishURL(FI[r[0]].i), 'ic fish'), el('span', '', `×${r[2]}`)))), luck('Ba con giống nhau trả theo bảng. Hai con từ Cá hề trở lên thì hoàn tiền.')]; }
function tabRace() { const t = el('div', 'track', ...RACE.map((r, i) => { const m = img(fishURL(FI[r[0]].i), 'ic fish'); return el('div', 'lane' + (CZ.r === i ? ' me' : ''), m); })); t.id = 'cz'; if (CZ.g === 'race' && CZ.d) setTimeout(() => t.isConnected && raceMove(t)); return [t, el('p', 'res', CZ.g === 'race' && CZ.d && !rolling() ? `${FI[RACE[CZ.d[0]][0]].n} về nhất. ` + outcome('race') : outcome('race')), chips(CZ.n, v => CZ.n = v), el('div', 'board five', ...RACE.map((r, i) => btn(el('span', '', FI[r[0]].n, el('br'), `×${String(r[2]).replace('.', ',')}`), () => { CZ.r = i; refreshPanel(); }, CZ.r === i ? 'on' : '', rolling()))), btn(`Đặt ${vn(CZ.n)} xu vào ${FI[RACE[CZ.r][0]].n}`, () => play('race', CZ.r, CZ.n, CZ.n), 'go big', CZ.n > S.coins || rolling()), luck('Cá yếu hơn thì trả cao hơn.')]; }
/* ---------- Trang phục ---------- */
function skinPrev(k, i) { const c = mk(30, 44), q = c.getContext('2d'), s = SKINS[k], h = human(s ? { ...LOOK[i], ...s.o } : LOOK[i], 'm' + i + k, 'idle', 0, 1); q.drawImage(h, 15 - h.width / 2 | 0, 44 - h.height); return trim(c); }
function boatPrev(k) { const G = { ...S.gear, paint: k }, a = boat(G, 0, 1), c = mk(a.width, a.height), q = c.getContext('2d'); q.drawImage(a, 0, 0); q.drawImage(boat(G, 1, 1), 0, 0); return trim(c); }
function tabSkin(kind, i) { const cur = kind === 'b' ? S.sb : S.sp[i], one = (k, n, c) => { const has = !k || S.own[k], on = (cur || '') === k; return el('div', 'card', img(icon('s' + kind + i + k + (kind === 'b' ? Object.values(S.gear).join() : ''), () => kind === 'b' ? boatPrev(k) : skinPrev(k, i)), 'skin'), el('b', '', n), has ? btn(on ? 'Đang dùng' : 'Dùng', () => cmd('skin', k || (kind === 'b' ? 'b' : ''), i), on ? 'on' : '', on) : btn(xu(c), () => cmd('skin', k, i), 'go', S.coins < c)); }; return [note(kind === 'b' ? 'Sơn mới cho thuyền, không đổi chỉ số.' : 'Mua một bộ thì cả Tí và Na đều mặc được.'), el('div', 'grid', one('', kind === 'b' ? 'Màu gốc' : 'Đồ thường ngày', 0), ...Object.keys(SKINS).filter(k => SKINS[k].k === kind).map(k => one(k, SKINS[k].n, SKINS[k].c)))]; }
/* ---------- Trạm dừng ---------- */
function tabPost() {
  const i = nearPost(); if (i < 0) return [el('p', 'empty', 'Lái thuyền lại gần trạm nhé.')]; const need = fuelMax() - S.fuel, c = Math.ceil(Math.min(need, S.coins * 2) * .5);
  return [row(itemURL('tank'), 0, 'Đổ đầy dầu', `Đang có ${Math.round(S.fuel)}/${fuelMax()}`, btn(xu(c), () => cmd('fuel'), 'go', need < 1 || S.coins < 1)), row(itemURL('long'), 0, 'Neo thuyền, ngủ tới sáng', 'Sáng mai ra khơi ngay từ đây. Cả hai phải ở trên thuyền.', btn('Neo lại', () => cmd('anchor'), 'go')), row(itemURL('tom'), 0, `Mồi tôm (có ${S.items.tom || 0})`, ITEMS.tom.d, btn(el('span', '', '5 cái ', xu(ITEMS.tom.buy * 5)), () => cmd('buy', 'tom', 5), '', S.coins < ITEMS.tom.buy * 5))];
}
function tabGo() { const L = [-1, ...POSTS.keys()].filter(i => i < 0 || S.vis[i]); return [note('Đi nhanh tới nơi đã ghé, tốn xu và khoảng một tới ba giờ.'), ...L.map(i => { const x = i < 0 ? DOCK : POSTS[i].x, here = Math.abs(x - W.boat.x) < 90, c = travelCost(i); return row(itemURL('hull'), 0, i < 0 ? 'Bến làng' : POSTS[i].n, here ? 'Đang ở đây' : ZONES[zoneAt(x + 60)].n, here ? null : btn(xu(c), () => { cmd('travel', i); closePanel(); }, 'go', S.coins < c)); })]; }
function tabDeal() { return !W.E || W.E.k !== 'buo' ? [el('p', 'empty', 'Thuyền buôn đã đi mất rồi.')] : [note('Hàng hiếm giữa biển, giá mềm hơn trong làng.'), ...deals().map(d => row(itemURL(d.k), 0, `${ITEMS[d.k].n} ×${d.n}`, ITEMS[d.k].d, btn(xu(d.c), () => cmd('deal', d.k), 'go', S.coins < d.c)))]; }
/* ---------- Cốt truyện, gặp gỡ, sổ sự kiện, âm nhạc ---------- */
const port = w => { const N = NPC[w]; return img(icon('npc' + w, () => { const c = mk(30, 44), h = human(N.L, 'q' + w, 'idle', 0, 1); c.getContext('2d').drawImage(h, 15 - h.width / 2 | 0, 44 - h.height); return trim(c); }), 'port'); };
const speech = (w, L) => el('div', 'talk', port(w), el('div', 'say', el('b', '', NPC[w].n), ...L.map(t => el('p', '', t))));
const art = (i, fin) => { const m = img(icon('art' + i + (fin ? 'f' : ''), () => chapArt(i, fin)), 'art'); m.alt = CHAP[i].n; return m; };
function tabTalk() {
  const y = S.sy, c = chap(); if (!c) return [art(7, 1), speech('tu', FIN[y.f.end === 'giu' ? 'giu' : 'tra']), note(y.f.end === 'giu' ? 'Hai bạn đã giữ ngọc cho làng.' : 'Hai bạn đã trả ngọc cho biển. Giáp Long Vương nằm trong Tiệm quần áo.')];
  const h = [head(`Chương ${y.c + 1}: ${c.n}`), art(y.c)]; if (y.s === 0) return [...h, speech(c.who, c.a), row(itemURL('sao'), 0, c.g, c.bs ? `Tìm ở ${ZONES[BOSS[c.bs].z].n}, xem dấu đỏ trong Hải đồ` : 'Làm xong thì quay lại đây hoặc ghé trạm giữa biển', xu(c.r)), btn('Nhận lời', () => cmd('story'), 'go big')];
  if (y.s === 1) return [...h, speech(c.who, [c.a[c.a.length - 1]]), row(itemURL('chai'), 0, c.g, `Đã được ${storyN()}/${c.m}`, xu(c.r))];
  return [...h, speech(c.zw || c.who, c.z), ...(c.end ? c.end.map(([t, k]) => btn(t, () => cmd('story', k), 'go big')) : [btn(el('span', '', 'Nhận thưởng: ', xu(c.r)), () => cmd('story'), 'go big')])];
}
function tabGap() {
  if (GP) { const q = SCN[GP[0]]; return [speech(q.who, [q.r[GP[1]]]), btn('Đi tiếp', closePanel, 'go big')]; } const E = W.E; if (!E || E.k !== 'gap') return [el('p', 'empty', 'Họ đã đi mất rồi.')];
  const q = SCN[E.b]; return [speech(q.who, [q.t]), ...q.ch.map((c, i) => btn(typeof c[0] === 'function' ? c[0]() : c[0], () => cmd('meet', i), 'big', c[1] && !c[1]()))];
}
function tabStory() { const y = S.sy; return [note('Trò chuyện với Bà Tư ở cầu tàu, hoặc ghé trạm giữa biển, tab Trò chuyện.'), ...CHAP.map((c, i) => { const d = i < y.c, on = i === y.c; return i > y.c ? null : el('div', 'row q' + (d ? ' done' : ''), port(c.zw && d ? c.zw : c.who), el('div', 'tx', el('b', '', `Chương ${i + 1}: ${c.n}`), el('span', '', d ? c.z[c.z.length - 1] : y.s === 0 ? 'Có người đang chờ để kể chuyện' : y.s === 2 ? 'Xong việc rồi, quay lại trò chuyện nhé' : `${c.g} (${storyN()}/${c.m})`)), el('div', 'rt', xu(c.r))); }).filter(Boolean), y.c < CHAP.length ? note(`Còn ${CHAP.length - y.c} chương.`) : note('Bảy mảnh ngọc đã lành lại.')]; }
function tabLog() {
  const E = Object.keys(EVN).filter(k => k !== 'gap' && k !== 'bos'), n = E.filter(k => S.log[k]).length, m = SCN.filter(q => S.log['g_' + q.id]).length, bn = Object.keys(BOSS).filter(k => cnt(S, 'b_' + k)).length;
  return [note(`Đã gặp ${n}/${E.length} sự kiện, ${m}/${SCN.length} người lạ, hạ ${bn}/${Object.keys(BOSS).length} trùm.`), head('Trùm biển'), ...Object.entries(BOSS).map(([k, q]) => { const w = cnt(S, 'b_' + k); return row(itemURL(w ? 'sao' : 'chai'), 0, w || S.log.bos && S.gear.hull >= q.z ? q.n : '???', w ? q.d : `Ẩn náu ở ${ZONES[q.z].n}`, w ? el('span', 'tag ok', `Đã hạ ×${w}`) : null); }),
    head('Sự kiện trên biển'), ...E.map(k => row(itemURL(S.log[k] ? 'bdo' : 'chai'), 0, S.log[k] ? EVN[k].n.replace(/!$/, '') : '???', S.log[k] ? EVN[k].d : 'Chưa gặp', S.log[k] ? el('span', 'tag', `×${S.log[k]}`) : null)),
    head('Người lạ trên biển'), el('div', 'grid', ...SCN.map(q => { const k = S.log['g_' + q.id]; return el('div', 'card' + (k ? '' : ' no'), port(q.who), el('b', '', k ? NPC[q.who].n : '???'), el('span', '', k ? `Đã gặp ${k} lần` : 'Chưa gặp')); }))];
}
function tabMus() {
  const sl = (t, k) => { const i = el('input'); i.type = 'range'; i.min = 0; i.max = 100; i.value = Math.round(VOL[k] * 100); i.setAttribute('aria-label', t); i.oninput = () => { VOL[k] = i.value / 100; setVol(); try { localStorage.setItem('dbc-vol', JSON.stringify(VOL)); } catch {} }; if (k === 's') i.onchange = () => sfx('ding'); return el('label', 'row vol', el('span', '', t), i); };
  const pk = (k, n, d) => { const on = Mus.pick === k; return row(itemURL(on ? 'sao' : 'lv'), 0, n, d, btn(on ? 'Đang chọn' : 'Nghe', () => { Mus.pick = k; refreshPanel(); }, on ? 'on' : '', on)); };
  return [sl('Nhạc nền', 'm'), sl('Tiếng động', 's'), btn(muted ? 'Bật tiếng' : 'Tắt tiếng', togMute, 'big'), head('Máy hát'), pk('', 'Tự đổi theo cảnh', 'Nhạc đổi theo vùng biển, thời tiết và sự kiện'), ...Object.entries(TRK).filter(([k, t]) => !t.disc || S.disc[k]).map(([k, t]) => pk(k, t.n, t.disc ? 'Đĩa nhạc sưu tầm' : '')), S.disc.d1 && S.disc.d2 && S.disc.d3 ? null : note(`Còn ${3 - Object.keys(S.disc).length} đĩa nhạc ẩn, tìm qua những cuộc gặp gỡ trên biển.`)].filter(Boolean);
}
const togMute = () => { muted = !muted; try { localStorage.setItem('dbc-mute', muted ? '1' : '0'); } catch {} setVol(); refreshPanel(); };
const storyHud = () => { const c = chap(), y = S.sy; return !c ? [] : [el('i', 'st', y.s === 1 ? `Truyện: ${c.g} (${storyN()}/${c.m})` : y.s ? 'Truyện: gặp Bà Tư nhận thưởng' : 'Truyện: tới cầu tàu gặp Bà Tư')]; };
/* ---------- Menu trong game: lưu, âm thanh, thoát ---------- */
async function saveNow(b) { if (mode === 'guest') return; b.disabled = true; let lo = false, cl = false; S.ts = Date.now(); const j = JSON.stringify(S); try { localStorage.setItem(KEY, j); lo = localStorage.getItem(KEY) === j; } catch {} if (cloud_) try { lastCloud = Date.now(); await cloud_.set({ json: j }); cl = true; } catch {} b.disabled = false; sfx(lo || cl ? 'good' : 'sad'); toast(lo && cl ? 'Đã lưu trên máy này và trong tài khoản của bạn.' : cl ? 'Đã lưu trong tài khoản của bạn.' : lo ? 'Đã lưu trên máy này.' : 'Không lưu được. Hãy chép mã lưu để giữ tiến trình.', null, 1); }
let codeOn = 0;
function tabSys() {
  const g_ = mode === 'guest', o = [g_ ? note('Tiến trình được lưu ở máy của chủ phòng.') : note('Game tự lưu mỗi 8 giây và khi thoát. Vào lại sẽ bắt đầu ở bến hoặc trạm neo gần nhất, giữ nguyên cá, đồ và xu.')]; const sv = btn('Lưu game ngay', () => saveNow(sv), 'go big');
  const m = btn(muted ? 'Bật tiếng' : 'Tắt tiếng', togMute, 'big');
  if (!g_) o.push(sv, btn(codeOn ? 'Ẩn mã lưu' : 'Lấy mã lưu dự phòng', () => { codeOn = codeOn ? 0 : 1; refreshPanel(); }, 'big')); if (codeOn && !g_) { const t = el('textarea', 'code'); t.readOnly = true; t.value = toCode(); t.onclick = () => t.select(); o.push(note('Chép mã này và cất đi. Dán lại ở màn hình đầu để chơi tiếp trên máy khác.'), t, btn('Chép mã', async () => { t.select(); let ok = false; try { await navigator.clipboard.writeText(t.value); ok = true; } catch { try { ok = document.execCommand('copy'); } catch {} } toast(ok ? 'Đã chép mã lưu.' : 'Mã đã được bôi đen, hãy tự chép nhé.'); }, 'big')); }
  o.push(m, el('div', 'gq', el('span', '', 'Đồ hoạ'), ...[['auto', 'Tự động'], ['high', 'Đẹp'], ['low', 'Nhẹ']].map(([k, t]) => btn(t, () => { setGfx(k); refreshPanel(); }, GQ.set === k ? 'on' : ''))), btn(g_ ? 'Rời phòng' : 'Lưu và thoát', toMenu, 'red big')); return o;
}
Object.assign(PANELS, {
  talk: { t: 'Trò chuyện', tabs: [['Trò chuyện', tabTalk]] },
  gap: { t: 'Gặp gỡ trên biển', tabs: [['Gặp gỡ', tabGap]] },
  sys: { t: 'Menu', tabs: [['Lưu và thoát', tabSys], ['Âm nhạc', tabMus], ['Cách chơi', () => [help()]]] },
  map: { t: 'Hải đồ', tabs: [['Bản đồ', tabMap], ['Thời tiết và lịch', tabWx]] },
  board: { t: 'Bảng tin làng', tabs: [['Đơn hàng', tabOrder], ['Hội thi', tabCup], ['Thời tiết và lịch', tabWx]] },
  farm: { t: 'Bè nuôi cá', tabs: [['Bè nuôi', tabPen]] },
  casino: { t: 'Sòng Cá Ngựa', tabs: [['Bầu cua', tabBC], ['Máy quay', tabSlot], ['Đua cá', tabRace]] },
  skin: { t: 'Tiệm quần áo', tabs: [['Áo cho Tí', () => tabSkin('p', 0)], ['Áo cho Na', () => tabSkin('p', 1)], ['Sơn thuyền', () => tabSkin('b', 0)]] },
  post: { t: 'Trạm dừng', tabs: [['Dịch vụ', tabPost], ['Trò chuyện', tabTalk], ['Bán cá', () => tabFish(1)], ['Đi nhanh', tabGo]] },
  buon: { t: 'Thuyền buôn', tabs: [['Mua hàng', tabDeal], ['Bán đồ nhặt', () => tabItems(1)]] },
});
/* ---------- Tin báo mới ---------- */
Object.assign(MSG, { soon: 'Sắp có bão! Tìm bến hoặc trạm mà trú, hoặc ở lại săn cá sấm sét.', aboard: 'Đã vớt người gặp nạn. Đưa họ về bến hoặc trạm nhé.', escaped: 'Đã cắt đuôi cướp biển!', gone: 'Lỡ mất rồi, lần sau nhé.', allon: 'Cả hai phải ở trên thuyền đã.', fullf: 'Bình dầu còn đầy.', havem: 'Đang có một kho báu chưa vớt, xem Hải đồ.', mapped: 'Đã đánh dấu kho báu trong Hải đồ!', nohold: 'Thùng đá hết chỗ.', auto: 'Thuyền tự lái. Cầm lái lại để dừng.', saved: 'Suýt sổng! Cần Thần níu lại một lần.', perf: 'Hoàn hảo! Thưởng thêm kinh nghiệm.', suit: 'Mặc đồ xong. Bấm Nhảy xuống để xuống biển.', lowo: 'Sắp hết khí! Bơi lên mặt nước mau.', thua: 'Cô Út về trước rồi. Lần sau gỡ lại nhé.', weak: 'Nó thấm mệt rồi! Ném lúc này đau gấp đôi.', bosgone: 'Nó lặn mất rồi. Vá thuyền xong hãy quay lại chỗ cũ.', bfend: 'Hết tác dụng tăng sức.' });
const EV2 = {
  shiny: (w, a, b) => { sfx('good'); toast(`Cá ánh kim! Thưởng nóng ${vn(b)} xu`, fishURL(a), 1); },
  got: (w, a, b) => { sfx('ok'); toast(a ? 'Vớt được ' + ITEMS[a].n : `Trong thùng có ${vn(b)} xu`, itemURL(a || 'xu')); },
  evt: (w, a, b) => { sfx(['pir', 'loc', 'kra', 'bos', 'nui'].includes(a) ? 'alarm' : 'ding'); const q = a === 'bos' && BOSS[b]; toast(q ? `${q.n}: ${q.d} ${EVN.bos.d}` : `${EVN[a].n.replace(/!$/, '')}: ${EVN[a].d}`, null, 1); },
  lvl: (w, a) => { sfx('good'); toast(`Lên cấp ${a}! Mở Túi đồ, tab Kỹ năng để cộng điểm.`, itemURL('lv'), 1); },
  ach: (w, a) => { const q = ACH.find(x => x.id === a); if (q) toast(`Thành tựu: ${q.n}. Thưởng ${vn(q.r)} xu`, itemURL('sao'), 1); },
  wx: (w, a) => { toast(`${WX[a].n}. ${WX[a].d}`, itemURL(a), a === 'storm'); if (a === 'storm') sfx('thunder'); },
  chap: (w, a, b) => { const c = CHAP[a]; if (!c) return; sfx('good'); toast(b === 0 ? `Cốt truyện: đã xong việc. Về gặp Bà Tư hoặc ghé một trạm.` : b === 1 ? `Chương ${a + 1}, ${c.n}: ${c.g}` : `Xong chương ${a + 1}: ${c.n}. Thưởng ${vn(c.r)} xu`, itemURL('sao'), 1); },
  gain: (w, a, b) => { sfx(a === 'xu' ? 'coin' : 'ok'); toast(a === 'xu' ? `Nhận ${vn(b)} xu` : `Nhận ${ITEMS[a].n}` + (b > 1 ? ` ×${b}` : ''), itemURL(a)); },
  buff: (w, a, b) => { sfx('good'); toast(`${BUFF[a]} trong ${b} giây`, itemURL('sao')); }, disc: (w, a) => { sfx('good'); toast(`Có đĩa nhạc mới: ${TRK[a].n}. Mở Menu, tab Âm nhạc để nghe.`, itemURL('sao'), 1); },
  say: (w, a, b) => { const q = SCN[a]; if (!q) return; if (UI.open === 'gap') { GP = [a, b]; refreshPanel(); } else toast(`${NPC[q.who].n}: ${q.r[b]}`, null, 1); },
  beat: (w, a) => { const p = W.P[w]; if (a) { tone(a === 2 ? 784 : 587, .12, 'triangle', .09); float(absX(p), -52, a === 2 ? 'Chuẩn!' : 'Được', a === 2 ? '#8ff5a0' : '#ffe88a'); } else { tone(130, .1, 'square', .04); float(absX(p), -52, 'Lệch', '#ff9a7a'); } },
  hoend: (w, a, b) => { sfx(a >= 60 ? 'good' : 'ding'); toast(`${a >= 90 ? 'Nhịp quá chuẩn' : a >= 60 ? 'Kéo lưới giỏi lắm' : 'Lưới lên được một ít'}: ${a} điểm. Chia phần ${vn(b)} xu và cá`, itemURL('net'), 1); },
  stun: (w, a) => { sfx('hurt'); if (ctl.includes(w) && navigator.vibrate) try { navigator.vibrate(120); } catch {} }, land: () => sfx('splash'),
  bolt: (w, a, b) => sfx(b ? 'boom' : 'thunder'), boom: () => sfx('boom'), plop: () => noise(.15, .05, 900), wave: () => sfx('splash'), leak: () => { sfx('hurt'); if (Date.now() - (EV2.l || 0) > 9000) { EV2.l = Date.now(); toast('Thuyền bị thủng! Đứng cạnh chỗ phun nước và giữ nút để vá.', null, 1); } },
  sink: (w, a, b) => { sfx('sad'); closePanel(); toast(`Thuyền chìm! Dân làng kéo về bến. Mất ${a} con cá và ${vn(b)} xu.`, null, 1); },
  win: (w, a, b) => { sfx('good'); toast({ kra: 'Đánh lui Kraken!', pir: 'Cướp biển bỏ chạy, để lại hàng!', voi: 'Cá voi tặng quà!', dua: 'Thắng cuộc đua!', nui: 'Thoát khỏi mưa lửa!', bos: 'Đánh bại trùm biển!' }[a] + ` Thưởng ${vn(b)} xu`, itemURL('xu'), 1); },
  spun: () => { sfx('boom'); toast('Vòi rồng cuốn văng thuyền!', null, 1); }, rob: (w, a) => { sfx('sad'); toast(a ? `Cướp biển lấy mất ${a} con cá.` : 'Cướp biển bỏ đi tay không.', null, 1); },
  treas: (w, a) => { sfx('good'); toast(`Vớt được kho báu! ${vn(a)} xu và ngọc trai`, itemURL('tien'), 1); },
  vis: (w, a, b) => { sfx('ding'); toast(a < 0 ? 'Đã về bến làng.' : b ? `Đã tới ${POSTS[a].n}.` : `Tìm ra ${POSTS[a].n}! Ở đây bán được cá, đổ dầu và ngủ lại.`, itemURL('hull'), !b); },
  saved: (w, a) => { sfx('good'); toast(`Đã đưa người gặp nạn về an toàn. Thưởng ${vn(a)} xu`, itemURL('xu'), 1); },
  cup: (w, a, b) => { sfx(a === 1 ? 'good' : 'ding'); toast(`Hội thi câu cá: hạng ${a}. Thưởng ${vn(b)} xu`, itemURL('sao'), 1); },
  born: (w, a) => toast(`Bè cá sinh thêm ${a} con.`, itemURL('farm')), vip: () => { sfx('ding'); toast('Nhà phê bình ẩm thực tới! Phục vụ nhanh, trả gấp 4.', itemURL('sao'), 1); },
  star: () => toast('Nhà phê bình rất hài lòng!', itemURL('sao')), fire: () => { sfx('alarm'); toast('Cháy bếp! Ra bếp giữ nút để dập lửa.', null, 1); }, bet: (w, a, b) => onBet(a, b),
};
Object.assign(SFX, { throw: () => tone(260, .18, 'sine', .06, 620), fixed: () => { tone(180, .06, 'square', .06); tone(240, .06, 'square', .06, 0, .09); }, cannon: () => { noise(.35, .2, 420); tone(90, .3, 'sine', .14, 40); }, boom: () => { noise(.4, .22, 700); tone(110, .3, 'sine', .12, 45); }, boost: () => { noise(.6, .12, 1500); tone(120, .5, 'sawtooth', .04, 340); }, thunder: () => { noise(1.3, .3, 300); tone(62, 1, 'sine', .15, 34); }, alarm: () => [0, .16, .32].forEach(d => tone(740, .11, 'square', .045, 520, d)), reel: () => noise(.5, .06, 2600) });
// Tiếng mưa, gió chạy nền
let amb = null; function ambience() { if (!AC) return; if (!amb) { const n = AC.sampleRate * 2, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const s = AC.createBufferSource(), f = AC.createBiquadFilter(), a = AC.createGain(); s.buffer = b; s.loop = true; f.type = 'lowpass'; f.frequency.value = 900; a.gain.value = 0; s.connect(f).connect(a).connect(Mus.sb); s.start(); amb = { a, f }; } const v = muted || mode === 'menu' ? 0 : VS.rain * .05 + VS.wave * .035; amb.a.gain.setTargetAtTime(v, AC.currentTime, .5); amb.f.frequency.setTargetAtTime(500 + VS.rain * 2200, AC.currentTime, .5); }
/* ---------- Thanh trạng thái mới ---------- */
let hud2K = '';
function hud2() { if (mode === 'menu') { ambience(); return; } ambience(); const p = points(), fu = Math.round(S.fuel), mx = fuelMax(), bf = S.bf ? Math.ceil(S.bf[1] / 5) * 5 : 0, k = [fu, mx, level(), p, S.wx, S.nx, bf].join(); if (k === hud2K) return; hud2K = k; $('fuel').replaceChildren(img(itemURL('dau'), 'coin'), `${fu}/${mx}`); $('fuel').classList.toggle('full', S.fuel < mx * .15); $('lvl').replaceChildren(img(itemURL('lv'), 'coin'), p > 0 ? `Cấp ${level()} (+${p})` : `Cấp ${level()}`); $('wx').replaceChildren(img(itemURL(S.wx), 'coin'), WX[S.wx].n); $('buff').hidden = !bf; if (bf) $('buff').textContent = `${BUFF[S.bf[0]]} (${bf} giây)`; }
