// Cốt truyện, trùm biển, đua thuyền, hò kéo lưới và những cuộc gặp gỡ. Nạp sau sea.js, trước sim.js.
Object.assign(EVN, {
  gap: { n: 'Có ai đó phía trước', d: 'Lại gần để nói chuyện.', c: '#ffe8a0' },
  ho: { n: 'Tiếng hò kéo lưới', d: 'Tới gần và cùng hò, bấm đúng nhịp để kéo lưới.', c: '#8ff5a0' },
  dua: { n: 'Lời thách đua', d: 'Lại gần chiếc thuyền cờ đỏ để nhận kèo.', c: '#ffb03a' },
  bos: { n: 'TRÙM BIỂN!', d: 'Tránh vệt đỏ trên boong và ném trả.', c: '#ff5a5a' },
  loe: { n: 'Biển phát sáng', d: 'Cá hiếm nổi lên trong vùng sáng xanh.', c: '#7affe0' },
  nui: { n: 'Núi lửa phun!', d: 'Lái tránh những chỗ có cột đỏ.', c: '#ff8a3a' },
});
/* ---------- Trùm ---------- */
const BOSS = {
  map: { n: 'Vây Trắng', z: 2, x: 3150, hp: 130, r: 1500, cd: 3.4, n0: 1, c: '#d8e4f0', d: 'Cá mập đầu đàn, vết sẹo dài trên mắt.' },
  cua: { n: 'Cua Dung Nham', z: 4, x: 6350, hp: 420, r: 5000, cd: 3.1, n0: 2, c: '#ff7a2a', d: 'Mai của nó đỏ rực như than.' },
  sua: { n: 'Nữ Hoàng Sứa', z: 5, x: 8000, hp: 620, r: 9000, cd: 2.8, n0: 2, c: '#9af0ff', d: 'Tiếng hát của nó làm nước đóng băng.' },
  tau: { n: 'Thuyền Trưởng Ma', z: 6, x: 9900, hp: 1000, r: 15000, cd: 2.6, n0: 3, c: '#8affd0', d: 'Con tàu không người lái, đèn vẫn sáng.' },
  rong: { n: 'Long Vương', z: 7, x: 12200, hp: 1500, r: 30000, cd: 2.4, n0: 3, c: '#ffd24a', d: 'Chủ nhân của bảy mảnh ngọc.' },
};
/* ---------- Nhân vật ---------- */
const lk = (skin, hat, shirt, pants, hair, long, scarf) => ({ skin, hat, shirt, sh2: mix(shirt, '#101428', .35), pants, hair, long, scarf: scarf || '#fff3d0' });
const NPC = {
  tu:   { n: 'Bà Tư', L: lk('#e8b07c', 'non', '#6a3a6a', '#2a2438', '#d8d4d0', 1, '#d8b06a') },
  bay:  { n: 'Ông Bảy hải đăng', L: lk('#c98a5a', 'none', '#4a5a6a', '#2c3440', '#e8e4e0', 0, '#d8412f') },
  ut:   { n: 'Cô Út Hải', L: lk('#f2c096', 'cap', '#d8342c', '#26303c', '#241a1c', 1, '#ffffff') },
  hai:  { n: 'Ông Ngoại', L: lk('#a8d8c8', 'pirate', '#3a6a64', '#24403c', '#d8f0e8', 0, '#8affd0') },
  vuong: { n: 'Long Vương', L: lk('#7ad8c4', 'crown', '#c4841a', '#0f4a6a', '#e8fff8', 1, '#d8342c') },
  rua:  { n: 'Ông lão bắt rùa', L: lk('#c98a5a', 'non', '#8a6a4a', '#3a3440', '#b0a8a0', 0) },
  ca:   { n: 'Cô ca sĩ lạc đường', L: lk('#f2c096', 'khan', '#d84a8c', '#f4f4ec', '#241a1c', 1, '#ffd84a') },
  bac:  { n: 'Tiến sĩ Lan', L: lk('#e8b07c', 'none', '#e8f0f4', '#3a4a6a', '#4a2c20', 1, '#4a90e0') },
  boi:  { n: 'Thầy bói biển', L: lk('#c98a5a', 'khan', '#5a3a8c', '#2a1c4c', '#b0a8a0', 0, '#ffd24a') },
  nam:  { n: 'Chú Năm và chú Sáu', L: lk('#c98a5a', 'non', '#3f8450', '#34405c', '#241a1c', 0) },
  cuop: { n: 'Tên cướp hoàn lương', L: lk('#8c5a3c', 'pirate', '#7a1f2c', '#24202c', '#241a1c', 0, '#ffffff') },
  meo:  { n: 'Con mèo trên phao', L: lk('#4a4458', 'cat', '#4a4458', '#322e40', '#322e40', 0, '#ff9cc0') },
  bun:  { n: 'Dì Ba bún cá', L: lk('#e8b07c', 'non', '#e07a3a', '#2f3a55', '#241a1c', 1, '#fff3d0') },
  cuoi: { n: 'Đôi vợ chồng mới cưới', L: lk('#f2c096', 'khan', '#d8342c', '#ffd24a', '#241a1c', 1, '#ffd84a') },
  be:   { n: 'Bé Bống', L: lk('#f2c096', 'cap', '#6fd0f0', '#3a6a9c', '#4a2c20', 1, '#ff9cc0') },
  xuc:  { n: 'Tay chơi xúc xắc', L: lk('#e8b07c', 'cap', '#2a2a6a', '#1c1c3c', '#241a1c', 0, '#ffd24a') },
  tho:  { n: 'Thợ máy già', L: lk('#c98a5a', 'cap', '#d88a2c', '#3a4450', '#8c949c', 0, '#3a4450') },
};
/* ---------- Gặp gỡ: mỗi lựa chọn có hậu quả ---------- */
const zN = () => zoneAt(W.boat.x) + 1, chance = p => Math.random() < p;
const give = c => { c = Math.round(c / 5) * 5; S.coins += c; ev('gain', -1, 'xu', c); }, item = (k, n = 1) => { add(S.items, k, n); ev('gain', -1, k, n); }, lose = c => { S.coins = Math.max(0, S.coins - Math.round(c)); };
const buff = (k, t) => { S.bf = [k, t]; ev('buff', -1, k, t); };
const BUFF = { bite: 'Cá cắn nhanh', luck: 'Gọi cá hiếm', fast: 'Thuyền chạy nhanh' };
const disc = () => { const k = ['d1', 'd2', 'd3'].find(k => !S.disc[k]); if (!k) return give(120 * zN()); S.disc[k] = 1; ev('disc', -1, k); };
const SCN = [
  { id: 'rua', who: 'rua', t: 'Tôi kéo lưới được con rùa già này. Mai nó khắc chữ, chắc ai đó từng thả nó. Đem về chợ cũng được khối tiền đấy.', ch: [
    [() => `Mua rùa rồi thả (${40 * zN()} xu)`, () => S.coins >= 40 * zN(), () => { lose(40 * zN()); S.sy.f.rua = 1; addXp(30); return 0; }],
    ['Khuyên ông thả rùa', 0, () => { if (chance(.55)) { S.sy.f.rua = 1; addXp(30); return 1; } return 2; }], ['Chào ông rồi đi', 0, () => 3]],
    r: ['Con rùa ngoái lại nhìn hai bạn thật lâu rồi lặn xuống. Biết đâu có ngày gặp lại.', 'Ông lão thở dài: "Ừ, nó già hơn cả tôi." Rồi ông nhẹ tay thả nó xuống nước.', '"Tôi còn phải nuôi cháu", ông nói rồi chèo thuyền đi.', 'Ông lão gật đầu, tiếp tục vá lưới.'] },
  { id: 'rua2', who: 'be', f: () => S.sy.f.rua === 1, w: 4, t: 'Anh chị ơi, có con rùa to lắm cứ bơi quanh thuyền em! Nó ngậm cái gì lấp lánh, mà em lại gần thì nó lùi ra. Hình như nó chờ ai đó.', ch: [
    ['Đưa tay ra với rùa', 0, () => { S.sy.f.rua = 2; item('ngoc', 3); item('bdo'); addXp(60); return 0; }], ['Nhường quà cho bé Bống', 0, () => { S.sy.f.rua = 2; disc(); buff('luck', 150); return 1; }]],
    r: ['Con rùa năm xưa! Nó nhả vào tay hai bạn ba viên ngọc trai và một tấm bản đồ cuộn tròn.', 'Bé Bống cười tít mắt, tặng lại hai bạn chiếc đĩa nhạc của mẹ. Con rùa quẫy đuôi, đàn cá lạ kéo tới quanh thuyền.'] },
  { id: 'ca', who: 'ca', t: 'Trời ơi may quá! Thuyền hội diễn bỏ quên tôi rồi. Tối nay tôi còn phải hát ở làng. Hai bạn cho tôi đi nhờ được không?', f: () => !S.res, ch: [
    ['Mời cô lên thuyền', 0, () => { S.res = 160 * zN(); disc(); return 0; }], ['Xin cô hát một bài', 0, () => { buff('bite', 160); return 1; }]],
    r: ['Cô lên thuyền, tặng hai bạn chiếc đĩa nhạc của mình. Đưa cô về bến hoặc trạm gần nhất nhé.', 'Cô cất giọng, mặt biển bỗng lặng như tờ. Cá nổi lên nghe hát, cắn câu nhanh hơn hẳn.'] },
  { id: 'bac', who: 'bac', t: 'Tôi đang đếm loài cá ở vùng này. Hai bạn có mẫu nào cho tôi mượn không? Viện biển trả thù lao đàng hoàng.', ch: [
    ['Tặng 3 con cá bất kỳ', () => holdN() >= 3, () => { let n = 3, v = 0; for (const k of Object.keys(S.fish).sort((a, b) => FI[a].p - FI[b].p)) while (n && S.fish[k]) { add(S.fish, k, -1); v += FI[k].p; n--; } give(v * 3 + 30 * zN()); addXp(50); return 0; }],
    ['Kể về các loài đã gặp', 0, () => { const n = Object.keys(S.dex).length; give(n * 4 * zN()); return n > 15 ? 1 : 2; }], ['Đang bận mất rồi', 0, () => 3]],
    r: ['"Tuyệt vời! Vảy còn nguyên!" Cô trả gấp ba giá chợ và ghi tên hai bạn vào sổ.', 'Cô viết kín hai trang giấy, mắt sáng rỡ. "Hai bạn biết nhiều hơn cả giáo sư của tôi!"', '"Mới bấy nhiêu thôi à? Cố lên nhé", cô cười và trả thù lao.', '"Không sao, biển còn đó mà."'] },
  { id: 'boi', who: 'boi', t: 'Ta thấy trong sương có hai con đường. Một đường có gió, một đường có vàng. Con muốn hỏi biển điều gì?', ch: [
    ['Xin trời yên biển lặng', 0, () => { S.nx = 'sun'; S.wt = Math.min(S.wt, nowH() + .4); return 0; }], ['Xin một cơn mưa cá', 0, () => { S.nx = 'rain'; S.wt = Math.min(S.wt, nowH() + .4); return 1; }],
    [() => `Hỏi chỗ có vàng (${60 * zN()} xu)`, () => S.coins >= 60 * zN() && !S.tm, () => { lose(60 * zN()); if (chance(.75)) { item('bdo'); return 2; } return 3; }]],
    r: ['Thầy tung nắm muối lên trời. "Đi đi, lát nữa nắng sẽ lên."', 'Thầy gõ mõ ba tiếng. Phía chân trời, mây đen bắt đầu kéo lại.', 'Thầy đưa ra tấm da cũ, trên đó có dấu X còn chưa khô mực.', '"Hôm nay biển không muốn nói." Thầy bỏ tiền vào túi, chèo đi rất nhanh.'] },
  { id: 'nam', who: 'nam', t: 'Phân xử giùm coi! Con cá này tôi giật cần, nhưng chú Sáu mới là người vớt. Vậy nó là của ai?', ch: [
    ['Của người giật cần', 0, () => { give(35 * zN()); return 0; }], ['Của người vớt', 0, () => { give(35 * zN()); return 1; }], ['Đem nấu chung một nồi', 0, () => { buff('bite', 140); addXp(40); return 2; }]],
    r: ['Chú Năm đắc thắng, dúi cho hai bạn ít xu. Chú Sáu lầm bầm quay đi.', 'Chú Sáu cười khà khà, thưởng cho hai bạn. Chú Năm quăng nón xuống sàn thuyền.', 'Hai chú nhìn nhau rồi phá lên cười. Bốn người ăn một nồi canh chua, bụng no thì tay câu cũng nhạy.'] },
  { id: 'cuop', who: 'cuop', z: 1, t: 'Khoan đã, tôi bỏ nghề rồi! Tôi trốn khỏi tàu Sáu Râu, ba ngày chưa có gì bỏ bụng. Đừng bắn!', ch: [
    ['Chia cho 2 con cá', () => holdN() >= 2, () => { let n = 2; for (const k of Object.keys(S.fish).sort((a, b) => FI[a].p - FI[b].p)) while (n && S.fish[k]) { add(S.fish, k, -1); n--; } S.sy.f.cuop = 1; item('bdo'); addXp(40); return 0; }],
    ['Đuổi hắn đi', 0, () => { if (chance(.5)) { W.en = 5; W.nx = 'pir'; return 1; } return 2; }]],
    r: ['Hắn vừa ăn vừa khóc, rồi đưa hai bạn tấm bản đồ giấu trong ủng. "Sáu Râu sẽ không tìm ra tôi đâu."', 'Hắn huýt sáo một tiếng. Phía xa có cánh buồm đen đang lại gần…', 'Hắn cúi đầu, chèo đi trong im lặng.'] },
  { id: 'meo', who: 'meo', w: .7, t: 'Meo. (Một con mèo ngồi trên phao, lông khô ráo lạ thường, nhìn chằm chằm vào thùng cá của bạn.)', ch: [
    ['Cho mèo một con cá', () => holdN() >= 1, () => { const k = Object.keys(S.fish)[0]; add(S.fish, k, -1); if (!S.gear.pet) { S.gear.pet = 1; return 0; } buff('luck', 180); return 1; }], ['Meo lại với nó', 0, () => { if (chance(.5)) { item('ngoc'); return 2; } return 3; }]],
    r: ['Nó ăn xong, nhảy lên thuyền và nằm luôn ở mũi. Vậy là hai bạn có mèo!', 'Mèo Mun trên thuyền kêu lại. Hai con nói chuyện một hồi, rồi cá lạ bắt đầu tụ quanh thuyền.', 'Con mèo có vẻ xúc động. Nó đẩy một viên ngọc trai về phía bạn.', 'Con mèo nhìn bạn như nhìn một kẻ ngốc.'] },
  { id: 'bun', who: 'bun', t: 'Bún cá nóng đây! Ăn một tô no tới chiều, tay kéo cá nhanh gấp rưỡi nghen cưng!', ch: [
    [() => `Hai tô bún cá (${20 * zN()} xu)`, () => S.coins >= 20 * zN(), () => { lose(20 * zN()); buff('bite', 200); return 0; }], [() => `Cà phê sữa đá (${20 * zN()} xu)`, () => S.coins >= 20 * zN(), () => { lose(20 * zN()); buff('fast', 200); return 1; }], ['Để lần sau dì ơi', 0, () => 2]],
    r: ['Nước lèo ngọt lịm, cá thơm phức. Ăn xong câu con nào dính con đó.', 'Tỉnh như sáo! Tay lái nhẹ hẳn, thuyền lướt băng băng.', '"Ừ, đi cẩn thận nha con!"'] },
  { id: 'cuoi', who: 'cuoi', t: 'Tụi em mới cưới sáng nay, chèo ra biển chụp hình thì trôi mất bó hoa. Hai anh chị có món gì xinh xinh cho tụi em mượn không?', ch: [
    ['Tặng một nhánh san hô', () => S.items.sh > 0, () => { add(S.items, 'sh', -1); give(140 * zN()); addXp(30); return 0; }], ['Tặng một viên ngọc trai', () => S.items.ngoc > 0, () => { add(S.items, 'ngoc', -1); give(320 * zN()); addXp(60); return 1; }], ['Chúc hai bạn hạnh phúc', 0, () => { give(15 * zN()); return 2; }]],
    r: ['Cô dâu cài san hô lên tóc, đẹp không ngờ. Chú rể nhét vào tay bạn một phong bao dày.', 'Cả hai rưng rưng. "Tụi em sẽ kể cho con cháu nghe về hai anh chị."', 'Họ tặng bạn gói bánh phu thê và một ít xu lấy hên.'] },
  { id: 'thung', who: 'be', t: 'Em thấy cái thùng này trôi từ hôm qua. Bên trong cứ kêu tích tắc, tích tắc. Mở ra không anh chị?', ch: [
    ['Mở ra xem', 0, () => { if (chance(.65)) { give(160 * zN()); item('sang', 2); return 0; } leak(2); return 1; }], ['Ném thật xa', 0, () => { ev('boom', 0, Math.round(W.boat.x + 120)); addXp(20); return 2; }]],
    r: ['Là một chiếc đồng hồ quả quýt bằng vàng, bên cạnh có cả túi xu và mồi phát sáng!', 'ĐÙNG! Hàng cũ của bọn cướp biển. Thuyền thủng rồi, vá mau!', 'Thùng nổ tung giữa không trung. Bé Bống vỗ tay: "Đẹp quá!"'] },
  { id: 'xuc', who: 'xuc', z: 1, t: 'Tôi đố hai bạn một ván thôi. Tung xúc xắc, ra số lớn hơn 3 thì tôi trả gấp đôi. Chơi không?', ch: [
    [() => `Đặt ${50 * zN()} xu`, () => S.coins >= 50 * zN(), () => { if (chance(.5)) { give(50 * zN()); return 0; } lose(50 * zN()); return 1; }], ['Xem kỹ viên xúc xắc', 0, () => { if (chance(.6)) { give(40 * zN()); addXp(30); return 2; } return 3; }], ['Không chơi', 0, () => 3]],
    r: ['Viên xúc xắc lăn một vòng, dừng ở số 5. Hắn nhăn mặt trả tiền.', 'Số 2. Hắn cười, bỏ tiền vào túi rồi chèo đi.', 'Mặt nào cũng là số 2! Bị bắt quả tang, hắn dúi tiền cho hai bạn rồi chuồn thẳng.', 'Hắn nhún vai: "Tuỳ hai bạn."'] },
  { id: 'tho', who: 'tho', t: 'Nghe tiếng máy là tôi biết thuyền hai đứa đi xa lắm rồi. Để tôi chỉnh cho một chút, không lấy tiền đâu.', ch: [
    ['Nhờ ông chỉnh máy', 0, () => { S.fuel = fuelMax(); buff('fast', 220); return 0; }], ['Nhờ ông xem thân thuyền', 0, () => { W.boat.lk = []; W.boat.wtr = 0; item('dau', 2); return 1; }]],
    r: ['Ông vặn hai con ốc, châm đầy bình dầu. Tiếng máy êm ru, thuyền chạy như bay.', 'Ông trát kín từng kẽ hở, còn để lại hai can dầu. "Biển đang động, cẩn thận nghe."'] },
  { id: 'bay', who: 'bay', z: 2, w: .8, t: 'Hai mươi năm trước, tôi thắp đèn cả đêm chờ đoàn thuyền làng về. Chỉ có một chiếc phao trôi vào. Hai đứa có dám nghe hết chuyện không?', ch: [
    ['Ngồi nghe ông kể', 0, () => { S.time = Math.min(25, S.time + .7); addXp(90); return 0; }], ['Giúp ông lau đèn', 0, () => { item('sao'); return 1; }]],
    r: ['Ông kể về ông ngoại của Tí và Na, người lái chiếc thuyền cuối cùng. Kể xong, trăng đã lên cao. Hai bạn thấy mình hiểu biển hơn.', 'Đèn sáng trở lại. Ông Bảy lấy trong hộp ra một mảnh sao băng: "Ông ngoại hai đứa gửi tôi giữ."'] },
];
/* ---------- Cốt truyện ---------- */
const CHAP = [
  { n: 'Bức thư trong chai', who: 'tu', ev: 'thu', v: S => cnt(S, 'crate'), m: 3, g: 'Vớt 3 thùng hàng trôi trên biển', r: 150,
    a: ['Tí, Na, lại đây bà bảo. Đêm qua sóng đánh lên bến một cái chai, trong có nửa lá thư.', 'Nét chữ này bà nhận ra ngay. Của ông ngoại tụi con, người ra khơi hai mươi năm trước rồi không về.', 'Thư nói những thứ quan trọng nhất ông đã bỏ vào thùng gỗ, thả trôi theo dòng. Tụi con ra vịnh tìm thử nhé.'],
    z: ['Trong thùng cuối cùng có nửa lá thư còn lại!', '"Ta đã lấy viên ngọc của Long Vương để cứu làng khỏi cơn bão. Ngọc vỡ làm bảy, trôi khắp bảy vùng biển. Biển sẽ còn giận tới ngày ngọc lành lại."', 'Vậy ra mấy cơn bão bao năm nay là vì thế. Tụi con giống ông lắm, bà biết có cản cũng không được.'] },
  { n: 'Lá cờ của Cô Út', who: 'ut', ev: 'dua', v: S => cnt(S, 'dua'), m: 1, g: 'Thắng Cô Út Hải một cuộc đua thuyền', r: 250,
    a: ['Nghe nói hai đứa đi tìm ngọc rồng? Mảnh đầu tiên ở trong tay tôi đây, vớt được ở rạn san hô năm ngoái.', 'Muốn lấy thì đua với tôi một cuộc. Biển ngoài kia không chờ người chèo chậm đâu.', 'Thấy thuyền cờ đỏ của tôi thì cứ lại gần. Tôi nhường hai đứa chọn lúc.'],
    z: ['Được lắm! Lâu rồi tôi mới phải nhìn đuôi thuyền người khác.', 'Ngọc đây. Mà này, cẩn thận ở Biển Khơi. Có con cá mập trắng nuốt một mảnh ngọc, từ đó nó lớn không ngừng.'] },
  { n: 'Vây Trắng', who: 'bay', bs: 'map', v: S => cnt(S, 'b_map'), m: 1, g: 'Đánh lui Vây Trắng ở Biển Khơi', r: 700,
    a: ['Tôi là Bảy, giữ đèn biển. Ông ngoại hai đứa cứu tôi một lần, nên giờ tôi nói thật.', 'Vây Trắng quanh quẩn giữa Biển Khơi, xem Hải đồ là thấy. Khi nó đập đuôi, trên boong sẽ hiện vệt đỏ, phải tránh ngay.', 'Đánh lâu thì nó thấm mệt. Lúc nó lờ đờ, ném trúng sẽ đau gấp đôi.'],
    z: ['Nó nhả mảnh ngọc rồi lặn mất, nhẹ nhõm như vừa trút được gánh nặng.', 'Hai mảnh rồi. Mảnh thứ ba nằm dưới Vực Thẳm, nơi chỉ có cá lồng đèn soi đường.'] },
  { n: 'Đèn dưới vực', who: 'bay', v: S => dexN(S, 'den'), m: 2, g: 'Bắt 2 con Cá lồng đèn ở Vực Thẳm', r: 1500,
    a: ['Ánh sáng hải đăng của tôi không xuống tới đáy vực. Phải nhờ tới cá lồng đèn.', 'Bắt cho tôi hai con, tôi làm một cây đèn. Thả nó xuống là mảnh ngọc sẽ sáng lên đáp lại.'],
    z: ['Nhìn kìa, dưới kia có ánh vàng nhấp nháy! Kéo lên từ từ thôi…', 'Ba mảnh. Đêm qua đèn của tôi bỗng sáng gấp đôi, soi thẳng về phía núi lửa. Chắc ông ngoại hai đứa muốn chỉ đường.'] },
  { n: 'Trái tim núi lửa', who: 'ut', bs: 'cua', v: S => cnt(S, 'b_cua'), m: 1, g: 'Hạ Cua Dung Nham ở Đảo Núi Lửa', r: 4000,
    a: ['Đội tàu của tôi vừa chạy khỏi Đảo Núi Lửa. Có con cua to bằng cái nhà, mai đỏ như than.', 'Nó ném đá lửa mỗi lần hai ba cục. Đứng yên một chỗ là ăn đủ.', 'Mang theo thứ gì mạnh hơn trái dừa nhé. Tôi nói thật đấy.'],
    z: ['Trời đất, hai đứa làm được thật! Mai nó nguội rồi, mảnh ngọc găm ngay giữa lưng.', 'Bốn mảnh. Giờ thì tôi tin chuyện của ông ngoại hai đứa rồi. Tôi sẽ canh đường về cho.'] },
  { n: 'Khúc hát của băng', who: 'tu', bs: 'sua', v: S => cnt(S, 'b_sua'), m: 1, g: 'Đánh thức Nữ Hoàng Sứa ở Biển Băng', r: 9000,
    a: ['Đêm nào bà cũng mơ thấy tiếng hát. Giống bài ông ngoại hay ru mẹ tụi con ngày xưa.', 'Người ta nói ở Biển Băng có Nữ Hoàng Sứa, ôm mảnh ngọc mà hát mãi vì cô đơn.', 'Đừng ghét nó. Đánh cho nó tỉnh giấc thôi, rồi nó sẽ đưa ngọc cho tụi con.'],
    z: ['Nó tỉnh rồi, và nó trao ngọc cho tụi con bằng xúc tu mềm nhất.', 'Nó còn hát lại đoạn cuối của bài ru. Bà nghe rõ từ tận trong này. Ông ấy vẫn ở ngoài kia, trong nghĩa địa tàu.'] },
  { n: 'Con tàu không về', who: 'bay', bs: 'tau', v: S => cnt(S, 'b_tau'), m: 1, g: 'Đối mặt Thuyền Trưởng Ma ở Nghĩa Địa Tàu', r: 18000,
    a: ['Tôi biết con tàu ma đó. Tôi từng sơn tên lên mũi nó.', 'Hai mươi năm nay nó vẫn chạy, vẫn đi tìm mảnh ngọc thứ sáu mà nó đang giữ.', 'Người trên tàu không còn nhớ mình là ai. Hai đứa phải gọi cho ông ấy nhớ lại.'],
    z: ['Tí… Na… lớn thế này rồi à. Ông tưởng mới hôm qua còn cõng hai đứa ra bến.', 'Ông lấy ngọc để cứu làng, nhưng lấy mà không xin thì vẫn là lấy trộm. Nên ông không về được.', 'Sáu mảnh ngọc đây. Mảnh cuối ở chỗ Long Vương. Hai đứa thay ông nói một lời với ngài, được không?'], zw: 'hai' },
  { n: 'Lời hứa của biển', who: 'vuong', bs: 'rong', v: S => cnt(S, 'b_rong'), m: 1, g: 'Gặp Long Vương ở Thuỷ Cung', r: 40000,
    a: ['Tiếng nói vang lên từ sáu mảnh ngọc: "Cháu của kẻ lấy trộm ngọc của ta đang tới."', '"Ta không cần lời xin lỗi. Ta muốn xem hai đứa có đủ sức giữ biển này hay không."', '"Tới Thuỷ Cung. Mang theo tất cả những gì các ngươi có."'],
    z: ['Đủ rồi. Đã lâu không ai đứng trên thuyền trước mặt ta mà không quay lưng bỏ chạy.', 'Bảy mảnh ngọc lại thành một. Nó đang ở trong tay các ngươi, và ta sẽ không giành lại.', 'Ngọc này gọi được bão, cũng gọi được cá. Các ngươi định làm gì với nó?'],
    end: [['Trả ngọc cho biển', 'tra'], ['Giữ ngọc cho làng', 'giu']] },
];
const FIN = { tra: ['Viên ngọc chìm xuống, sáng một lần rồi tắt. Long Vương cúi đầu.', '"Từ nay bão sẽ nhẹ tay với thuyền của các ngươi. Mặc áo giáp của ta mà đi khắp biển."', 'Sáng hôm sau, có một chiếc thuyền gỗ cũ trôi về bến. Trên mũi có hai chữ vừa sơn lại: "Tí Na".'], giu: ['Long Vương nhìn hai bạn rất lâu. "Vậy thì gánh lấy nó."', 'Ngọc sáng rực trên mái đình làng. Cá về đầy vịnh, thuyền buôn tấp nập, và bão cũng ghé thường hơn.', 'Bà Tư đặt nửa lá thư của ông ngoại dưới viên ngọc. "Để ông ấy trông nó giùm mình."'] };
const chap = () => CHAP[S.sy.c], storyN = () => { const c = chap(); return c ? clamp(c.v(S) - S.sy.b, 0, c.m) : 0; };
const STORYCMD = {
  story(k) { const c = chap(), y = S.sy; if (!c) return; if (y.s === 0) { y.s = 1; y.b = c.bs || c.ev ? c.v(S) : Math.min(c.v(S), 0); if (c.bs) W.bc = 4; ev('sfx', -1, 'good'); ev('chap', -1, y.c, 1); } else if (y.s === 2) { if (c.end && !FIN[k]) return; y.c++; y.s = 0; y.b = 0; S.coins += c.r; addXp(80 + y.c * 40); if (c.end) { y.f.end = k; if (k === 'tra') S.own.rong = 1; else S.coins += 120000; disc(); } ev('chap', -1, y.c - 1, 2); save(); } },
  meet(i) { const E = W.E; if (!E || E.k !== 'gap') return; const q = SCN[E.b], c = q && q.ch[i | 0]; if (!c || Math.abs(E.x - W.boat.x) > 170 || (c[1] && !c[1]())) return; W.E = null; const n = c[2](); add(S.log, 'g_' + q.id); add(S.stats, 'gap'); addXp(12); ev('say', -1, E.b, n); },
};
const cleanSy = y => { y = y && typeof y === 'object' ? y : {}; const f = {}, g = y.f || {}; for (const k of ['rua', 'cuop']) if (g[k]) f[k] = +g[k] || 0; if (g.end === 'tra' || g.end === 'giu') f.end = g.end; return { c: clamp(y.c | 0, 0, CHAP.length), s: clamp(y.s | 0, 0, 2), b: +y.b || 0, f }; };
function stepStory() { const y = S.sy, c = chap(); if (c && y.s === 1 && storyN() >= c.m) { y.s = 2; ev('chap', -1, y.c, 0); } }
/* ---------- Nút hành động ---------- */
function storyAct() {
  const E = W.E, d = E ? Math.abs(E.x - W.boat.x) : 1e9; if (!E) return null;
  if (E.k === 'gap' && d < 120) return ['Nói chuyện', 'ui', 'gap']; if (E.k === 'dua' && !E.s && d < 150) return ['Nhận kèo đua', 'godua']; if (E.k === 'ho' && !E.s && d < 130) return ['Cùng hò kéo lưới', 'goho']; return null;
}
// Hò kéo lưới: 1 là nhịp của Tí, 2 của Na, 3 cả hai
const HO = [], HOB = 60 / 110 / 2; '1...2...1...2.2.1.1.2...3...3...1.2.1.2.1...2.2.1.1.2.2.3.3.3...'.split('').forEach((c, i) => { if (c !== '.') HO.push([i * HOB, +c]); });
const HOL = 64 * HOB;
Object.assign(SEA, {
  godua() { const E = W.E, B = W.boat, mx = (S.gear.hull >= 7 ? WORLD_END : ZONES[S.gear.hull].x1) - 70; const rm = d => d > 0 ? mx - B.x : B.x - 260; let d = B.dir; if (rm(d) < 950 && rm(-d) > rm(d)) d = -d; const len = Math.min(950, rm(d)); Object.assign(E, { s: 1, pt: -3.2, l: [Math.round(B.x + d * len), d], x: B.x, v: 0, t: 80, hp: Math.round(B.x) }); B.v = 0; B.auto = 0; if (B.net) haul(-1); ev('sfx', -1, 'alarm'); },
  goho() { const E = W.E; for (const p of W.P) { if (['line', 'fight', 'cast'].includes(p.st)) endLine(p); if (['helm', 'net', 'don', 'suit', 'doff'].includes(p.st)) p.st = 'walk'; } const m = W.P.reduce((a, p) => a | (p.on && p.onb && p.st === 'walk' ? 1 << p.i : 0), 0); Object.assign(E, { s: 1, pt: -2.4, hp: m, l: HO.map(() => 0), mx: 0, t: 60 }); W.boat.v = 0; W.boat.auto = 0; },
  beat(p) { const E = W.E, t = E.pt - (p.i === 1 && mode === 'host' ? .1 : 0), bit = 1 << p.i; let best = -1, bd = .2; HO.forEach(([a, w], i) => { if (!(hoNeed(w, E.hp) & bit) || E.l[i] & bit) return; const d = Math.abs(a - t); if (d < bd) { bd = d; best = i; } }); if (best < 0) { if (t > 0) E.mx++; ev('beat', p.i, 0); } else { E.l[best] |= bit; ev('beat', p.i, bd < .09 ? 2 : 1); } },
});
const hoNeed = (w, m) => (w & m) || m;
const hoScore = E => { let a = 0, b = 0; HO.forEach(([, w], i) => { const n = hoNeed(w, E.hp); for (const k of [1, 2]) if (n & k) { b++; if (E.l[i] & k) a++; } }); return clamp(a / b - E.mx * .025, 0, 1); };
/* ---------- Chọn sự kiện mới ---------- */
const scnPool = () => { const z = zoneAt(W.boat.x); return SCN.map((q, i) => i).filter(i => (SCN[i].z || 0) <= z && (!SCN[i].f || SCN[i].f()) && i !== W.lg); };
function storyWeights(z, n, w) { const c = chap(), L = { gap: w === 'storm' ? .4 : 4, ho: w === 'storm' ? 0 : 1.8, dua: w === 'storm' || z > S.gear.hull ? 0 : 1.3, loe: n && w !== 'storm' ? 1.8 : 0, nui: z === 4 ? 2 : 0, bos: 0 }; if (S.sy.c > 2) for (const k in BOSS) if (BOSS[k].z === z && cnt(S, 'b_' + k)) L.bos = .6; if (c && S.sy.s === 1 && c.ev) L[c.ev] = 9; return L; }
function initEv(E, z) {
  const B = W.boat; Object.assign(E, { s: 0, pt: 0, hz: [], wk: 0 });
  if (E.k === 'gap') { const P = scnPool(); let s = 0; for (const i of P) s += SCN[i].w || 1; let r = Math.random() * s; E.b = P[0]; for (const i of P) if ((r -= SCN[i].w || 1) <= 0) { E.b = i; break; } W.lg = E.b; E.t = 80; }
  if (E.k === 'ho' || E.k === 'dua') E.t = 75;
  if (E.k === 'loe') { E.t = 55; E.x = Math.round(B.x + Math.sign(E.x - B.x) * 170); }
  if (E.k === 'nui') { E.t = 22; E.x = B.x; }
  if (E.k === 'bos') { E.b = E.b || Object.keys(BOSS).find(k => BOSS[k].z === z); const q = BOSS[E.b]; E.hp = E.mx = Math.round(q.hp * (W.P[0].on && W.P[1].on ? 1 : .6)); E.t = 200; E.cd = 4; E.pr = 0; E.x = Math.round(B.x + Math.sign(E.x - B.x) * 200); }
}
function bossStart() { // trùm của chương hiện tại chờ sẵn ở một chỗ
  if (W.bc > 0) return; const c = chap(); if (!c || S.sy.s !== 1 || !c.bs || W.R.on) return; if (Math.abs(W.boat.x - BOSS[c.bs].x) < 240) startEv('bos', c.bs);
}
/* ---------- Mỗi khung hình: trả về true khi đã xử lý xong sự kiện ---------- */
function stepNew(E, dt) {
  const B = W.boat, d = E.x - B.x, ad = Math.abs(d), z = zoneAt(B.x);
  if (E.k === 'dua' && E.s) {
    const dir = E.l[1]; E.pt += dt; if (E.pt < 0) { B.v = 0; return true; } const lead = (E.x - B.x) * dir, tg = speedMax(dir) * (lead > 60 ? .86 : lead < -60 ? 1 : .93); E.v += (dir * Math.min(tg, 560) - E.v) * dt * 1.1;
    const me = (B.x - E.l[0]) * dir >= 0, he = (E.x - E.l[0]) * dir >= 0; if (me || he) { W.E = null; if (me) { const c = 110 * (z + 1); S.coins += c; add(S.stats, 'dua'); addXp(50); ev('win', -1, 'dua', c); } else ev('msg', -1, 'thua'); return true; }
    if (E.t <= 0) { W.E = null; ev('msg', -1, 'thua'); } return true;
  }
  if (E.k === 'ho' && E.s) {
    E.pt += dt; B.v = 0; if (E.pt > HOL + .4) { const q = hoScore(E), n = Math.round(1 + q * 7), L = FISH.filter(f => !f.trap && !f.wx && !f.night && f.z.includes(z)); W.E = null; add(S.stats, 'hoke'); if (q >= .9) add(S.stats, 'ho9'); for (let i = 0; i < n; i++) if (!gain(pick(L).i, -1, 'ho')) break; const c = Math.round(60 * (z + 1) * q); S.coins += c; addXp(20 + 40 * q); ev('hoend', -1, Math.round(q * 100), c); } return true;
  }
  if (E.k === 'gap' && ad < 140) E.t += dt * .6;
  if (E.k === 'loe' && (E.t <= 0 || ad > 900)) { W.E = null; return true; }
  if (E.k === 'nui') { E.x = B.x; E.cd -= dt; if (E.cd <= 0) { E.cd = 1.2; const x = Math.round(B.x + B.v * 1.1 + rnd(-170, 170)); W.bolts.push({ x, t: 1.4, k: 1 }); ev('warn', -1, x, 1); } if (E.t <= 0) { W.E = null; const c = 140 * (z + 1); S.coins += c; add(S.stats, 'nui'); addXp(50); ev('win', -1, 'nui', c); } return true; }
  if (E.k === 'bos') {
    const q = BOSS[E.b], low = E.hp < E.mx * .5; E.x += ((B.x + (Math.sign(d) || 1) * 168) - E.x) * Math.min(1, dt * 1.6); E.pr += dt; if (E.wk > 0) E.wk -= dt; else if (E.pr > 13) { E.pr = 0; E.wk = 4; ev('msg', -1, 'weak'); }
    for (let i = E.hz.length; i--;) { const h = E.hz[i]; if ((h[1] -= dt) <= 0) { E.hz.splice(i, 1); ev('land', -1, h[0]); let hit = 0; for (const p of W.P) if (p.on && p.onb && p.st !== 'dive' && Math.abs(p.x - h[0]) < 13) { hit = 1; if (p.st === 'line' || p.st === 'fight') endLine(p); if (p.st !== 'walk') p.st = 'walk'; p.sn = 1.5; ev('stun', p.i); } if (B.lk.length < 4 && Math.random() < (hit ? .75 : .3)) leak(); } }
    if (E.wk <= 0) E.cd -= dt; if (E.cd <= 0) { E.cd = q.cd * (low ? .8 : 1); const n = q.n0 + (low ? 1 : 0), on = W.P.filter(p => p.on && p.onb && p.st !== 'dive'), u = []; for (let i = 0; i < n; i++) { let x = i < on.length && Math.random() < .8 ? on[i].x : rnd(-50, 50); x = Math.round(clamp(x, -50, 50)); if (u.some(v => Math.abs(v - x) < 14)) continue; u.push(x); E.hz.push([x, 1.25 + i * .22]); } ev('sfx', -1, 'cannon'); }
    if (E.hp <= 0) { const c = q.r; S.coins += c; add(S.stats, 'b_' + E.b); add(S.stats, 'boss'); add(S.items, 'ngoc', 2); addXp(120 + z * 40); W.E = null; W.en = 60; ev('win', -1, 'bos', c); return true; }
    if (E.t <= 0 || ad > 620) { W.E = null; W.bc = 45; W.en = 40; ev('msg', -1, 'bosgone'); } return true;
  }
  return false;
}
function throwHit(q) { const E = W.E; if (!E || q.o < 0 || (E.k !== 'pir' && E.k !== 'bos') || Math.abs(q.x - E.x) > (E.k === 'bos' ? 74 : 62)) return false; E.hp -= GEAR.gun.v[S.gear.gun] * (E.wk > 0 ? 2 : 1); return true; }

Object.assign(SEACMD, STORYCMD);
