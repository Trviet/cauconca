// Dữ liệu game: vùng biển, cá, dụng cụ, nhiệm vụ. Muốn thêm nội dung mới thì sửa ở đây.
const DOCK = 160;                       // vị trí thuyền khi cập bến
const ZONES = [
  { n: 'Vịnh Làng Chài', x0: 100,  x1: 1100, dep: 150, w: ['#3fc3d6', '#1c6f9c'], g: ['#e8cf94', '#c9a566', '#8a6a48'] },
  { n: 'Rạn San Hô',     x0: 1100, x1: 2300, dep: 250, w: ['#36cfd0', '#176a9a'], g: ['#f0dcae', '#cf9f86', '#84566a'] },
  { n: 'Biển Khơi',      x0: 2300, x1: 3800, dep: 400, w: ['#2a9fd8', '#0f3d7c'], g: ['#a9b7a0', '#6f8288', '#3d4d63'] },
  { n: 'Vực Thẳm',       x0: 3800, x1: 5400, dep: 660, w: ['#2277b8', '#0a1f52'], g: ['#7a78a8', '#4c4a80', '#2a2853'] },
  { n: 'Đảo Núi Lửa',    x0: 5400, x1: 7000, dep: 520, w: ['#3a8fae', '#2c1f4c'], g: ['#6b4a52', '#40303e', '#241c2a'] },
  { n: 'Biển Băng',      x0: 7000, x1: 8800, dep: 470, w: ['#7fd0e4', '#17456f'], g: ['#e4f2f8', '#a4c8dc', '#5f86a8'] },
  { n: 'Nghĩa Địa Tàu',  x0: 8800, x1: 10800, dep: 610, w: ['#5f9a94', '#14282f'], g: ['#8a8f74', '#565e50', '#2c3530'] },
  { n: 'Thuỷ Cung',      x0: 10800, x1: 13000, dep: 750, w: ['#2fc0b4', '#1a2468'], g: ['#f0dc9c', '#b89a6c', '#6a5a7c'] },
];
const WORLD_END = 13000;
// z: vùng, d: độ sâu [min,max], p: giá, sz: cỡ 1-5, str: sức kéo, sp: tốc độ, w: độ phổ biến, night: 1 chỉ đêm
// a: thông số vẽ (L dài, H cao, b lưng, s thân, u bụng, f vây, c điểm nhấn, pat hoa văn)
const FISH = [
  { id: 'com',   n: 'Cá cơm',        z: [0],    d: [10, 70],   p: 4,   sz: 1, str: .4, sp: 26, w: 10, sch: 5, a: { L: 11, H: 4, b: '#4f7f9e', s: '#c8dde2', u: '#f3f7f2', f: '#9fc0cc', c: '#e8f6fa', pat: 'line' } },
  { id: 'trich', n: 'Cá trích',      z: [0],    d: [20, 100],  p: 6,   sz: 1, str: .6, sp: 28, w: 9, sch: 4,  a: { L: 15, H: 6, b: '#2f6f8f', s: '#a8cbd6', u: '#eef5f2', f: '#6f9db0', c: '#f2d36b', pat: 'line' } },
  { id: 'bong',  n: 'Cá bống',       z: [0],    d: [90, 150],  p: 9,   sz: 1, str: .7, sp: 12, w: 7,  a: { L: 15, H: 7, b: '#7a5a3c', s: '#b48a5a', u: '#e6cfa0', f: '#9a7448', c: '#5a3f2a', pat: 'spot', nose: 1, tail: 'round' } },
  { id: 'nuc',   n: 'Cá nục',        z: [0, 1], d: [30, 120],  p: 11,  sz: 2, str: .9, sp: 32, w: 7, sch: 3,  a: { L: 19, H: 7, b: '#2d6b74', s: '#8fc0b8', u: '#f2f2e2', f: '#e0b84a', c: '#e9c85a', pat: 'line' } },
  { id: 'chi',   n: 'Cá chỉ vàng',   z: [0, 1], d: [40, 130],  p: 14,  sz: 2, str: 1,  sp: 28, w: 5, sch: 3,  a: { L: 18, H: 8, b: '#5f8f8a', s: '#dfe3c8', u: '#fbf7e4', f: '#f0b429', c: '#f5b921', pat: 'line' } },
  { id: 'doi',   n: 'Cá đối',        z: [0],    d: [10, 80],   p: 16,  sz: 2, str: 1.2, sp: 30, w: 4, a: { L: 23, H: 8, b: '#4d5f6e', s: '#a9b6b8', u: '#eeeee4', f: '#7c8c94', c: '#5f7380', pat: 'rows', nose: 1 } },
  { id: 'muc',   n: 'Mực ống',       z: [0, 1], d: [30, 160],  p: 26,  sz: 2, str: 1.2, sp: 24, w: 6, night: 1, kind: 'squid', a: { L: 24, H: 9, b: '#c9688a', s: '#f0a9b4', u: '#fbe0dc', f: '#d9809a', c: '#a9486e' } },
  { id: 'he',    n: 'Cá hề',         z: [1],    d: [120, 250], p: 25,  sz: 1, str: .7, sp: 18, w: 7,  a: { L: 14, H: 8, b: '#e8621c', s: '#ff8a2a', u: '#ffb14f', f: '#f0701c', c: '#fff6e6', pat: 'clown', tail: 'round' } },
  { id: 'buom',  n: 'Cá bướm',       z: [1],    d: [80, 230],  p: 32,  sz: 1, str: .9, sp: 18, w: 6,  a: { L: 15, H: 13, b: '#f2c21f', s: '#ffe04a', u: '#fff3a8', f: '#f0a818', c: '#2a2a3c', pat: 'bars', dors: 'long' } },
  { id: 'mo',    n: 'Cá mó',         z: [1],    d: [90, 240],  p: 48,  sz: 3, str: 1.8, sp: 24, w: 5, a: { L: 25, H: 12, b: '#1f8f9c', s: '#35c9b4', u: '#8ff0c4', f: '#f06aa0', c: '#ff86b0', pat: 'rows', nose: 1, dors: 'long' } },
  { id: 'noc',   n: 'Cá nóc',        z: [1],    d: [60, 220],  p: 58,  sz: 2, str: 1.5, sp: 12, w: 4, a: { L: 17, H: 15, b: '#8a7a3c', s: '#e0c867', u: '#fdf8e6', f: '#d9a441', c: '#5f4f28', pat: 'spot', spike: 1, tail: 'round' } },
  { id: 'chinh', n: 'Cá chình',      z: [1],    d: [170, 250], p: 72,  sz: 3, str: 2.2, sp: 20, w: 3, a: { L: 38, H: 7, b: '#4f6b2f', s: '#93a848', u: '#dfe3a0', f: '#6f8a38', c: '#33481f', pat: 'spot', eel: 1 } },
  { id: 'mu',    n: 'Cá mú',         z: [1, 2], d: [150, 300], p: 85,  sz: 3, str: 2.6, sp: 16, w: 3, a: { L: 30, H: 16, b: '#7c3427', s: '#c45a3c', u: '#eab08c', f: '#a0432f', c: '#5a2220', pat: 'spot', nose: 1, dors: 'spiky', tail: 'round' } },
  { id: 'chuon', n: 'Cá chuồn',      z: [2],    d: [4, 60],    p: 60,  sz: 2, str: 1.6, sp: 60, w: 6, sch: 3, a: { L: 21, H: 6, b: '#234f9c', s: '#6fa6e0', u: '#eaf4fb', f: '#8fc7f2', c: '#bfe3fb', pat: 'line', wing: 1 } },
  { id: 'thu',   n: 'Cá thu',        z: [2],    d: [50, 220],  p: 98,  sz: 3, str: 2.8, sp: 50, w: 6, sch: 2, a: { L: 34, H: 10, b: '#1f4f6e', s: '#7fb0bc', u: '#f0f4ee', f: '#3f6f86', c: '#1b3a52', pat: 'tiger' } },
  { id: 'heo',   n: 'Cá nục heo',    z: [2],    d: [20, 160],  p: 145, sz: 4, str: 3.4, sp: 52, w: 4, a: { L: 40, H: 15, b: '#1f7f8f', s: '#5fcf6a', u: '#ffe04a', f: '#2a6fc0', c: '#2a8fd0', pat: 'spot', nose: 1, dors: 'long' } },
  { id: 'duoi',  n: 'Cá đuối',       z: [2],    d: [220, 400], p: 165, sz: 4, str: 3.6, sp: 26, w: 3, kind: 'ray', a: { L: 42, H: 16, b: '#4a4a6a', s: '#6f7094', u: '#d6d6e4', f: '#5a5a7e', c: '#a8d4f0' } },
  { id: 'ngu',   n: 'Cá ngừ',        z: [2, 3], d: [90, 300],  p: 190, sz: 4, str: 4.2, sp: 58, w: 4, sch: 2, a: { L: 44, H: 18, b: '#1a2f5c', s: '#5f84ae', u: '#e6ecee', f: '#f0c62a', c: '#2f4f84', pat: 'rows', fins: 1 } },
  { id: 'kiem',  n: 'Cá kiếm',       z: [2, 3], d: [120, 330], p: 330, sz: 5, str: 5.2, sp: 62, w: 1.6, a: { L: 50, H: 15, b: '#2b2f5e', s: '#5a68a4', u: '#cdd6e4', f: '#3a3f7a', c: '#8f9fd4', pat: 'line', bill: 16, dors: 'sail' } },
  { id: 'map',   n: 'Cá mập',        z: [2, 3], d: [80, 380],  p: 460, sz: 5, str: 6.2, sp: 48, w: 1.3, haz: 1, a: { L: 62, H: 20, b: '#4a5f70', s: '#7b909c', u: '#eef0ec', f: '#5c7180', c: '#3a4b5a', pat: '', dors: 'shark', gills: 1 } },
  { id: 'ho',    n: 'Cá hố',         z: [3],    d: [200, 480], p: 215, sz: 3, str: 3.6, sp: 36, w: 6, a: { L: 48, H: 7, b: '#8fa6c4', s: '#dfe8f4', u: '#ffffff', f: '#b4c8e4', c: '#f5fbff', pat: 'line', eel: 1, dors: 'long' } },
  { id: 'den',   n: 'Cá lồng đèn',   z: [3],    d: [360, 660], p: 280, sz: 3, str: 4,  sp: 14, w: 5, glow: '#8ff5e0', a: { L: 26, H: 20, b: '#2a2140', s: '#54406e', u: '#7a5f8c', f: '#3a2c54', c: '#9ff8e4', pat: 'spot', lamp: 1, teeth: 1, nose: 1 } },
  { id: 'trang', n: 'Cá mặt trăng',  z: [3],    d: [120, 420], p: 500, sz: 5, str: 5.4, sp: 14, w: 2, a: { L: 36, H: 32, b: '#6f8298', s: '#b0c0cc', u: '#e9eef0', f: '#7f92a6', c: '#8fa0b2', pat: 'spot', moon: 1, tail: 'none' } },
  { id: 'mkl',   n: 'Mực khổng lồ',  z: [3],    d: [420, 660], p: 780, sz: 5, str: 7,  sp: 26, w: 1.2, kind: 'squid', a: { L: 66, H: 20, b: '#8c2f3c', s: '#cc5a52', u: '#f0a080', f: '#a83c44', c: '#ffd98a' } },
  { id: 'rong',  n: 'Cá mái chèo',   z: [3, 4], d: [300, 600], p: 950, sz: 5, str: 7,  sp: 28, w: 1, a: { L: 84, H: 9, b: '#a0b4c8', s: '#dce8f0', u: '#ffffff', f: '#f0405a', c: '#5f7a94', pat: 'spot', eel: 1, dors: 'long', crest: 1 } },
  { id: 'nham',  n: 'Cá nham thạch', z: [4],    d: [200, 520], p: 780, sz: 3, str: 5.5, sp: 26, w: 6, glow: '#ff9a3c', a: { L: 28, H: 14, b: '#2c1a22', s: '#5a2a28', u: '#ff7a2a', f: '#ff5a1f', c: '#ffc23c', pat: 'tiger', dors: 'spiky' } },
  { id: 'sutu',  n: 'Cá sư tử lửa',  z: [4],    d: [260, 520], p: 1080, sz: 4, str: 6.2, sp: 18, w: 4, glow: '#ff6a5a', a: { L: 30, H: 16, b: '#8a1f2c', s: '#e0483c', u: '#ffb08a', f: '#ff8a5a', c: '#fff0dc', pat: 'bars', dors: 'spiky', wing: 1 } },
  { id: 'vang',  n: 'Cá Rồng Vàng',  z: [4],    d: [380, 520], p: 2800, sz: 5, str: 8.5, sp: 40, w: .5, glow: '#ffe28a', a: { L: 66, H: 20, b: '#c47a10', s: '#ffc93c', u: '#fff2a8', f: '#ff6a3c', c: '#fff8d8', pat: 'scale', dors: 'long', whisk: 1 } },
  // Bắt bằng lồng bẫy
  { id: 'ghe',   n: 'Ghẹ xanh',      z: [0, 1], trap: 1, p: 34,  sz: 1, w: 6, kind: 'crab', a: { L: 20, H: 12, b: '#2f6f9c', s: '#5fa6c8', u: '#dfeef0', f: '#f08a4a', c: '#ffffff' } },
  { id: 'tom',   n: 'Tôm hùm',       z: [1, 2], trap: 1, p: 120, sz: 2, w: 4, kind: 'lob',  a: { L: 28, H: 10, b: '#a02a2a', s: '#e0523c', u: '#ffa070', f: '#c43c30', c: '#ffd0a0' } },
  { id: 'tuoc',  n: 'Bạch tuộc',     z: [1, 2, 3], trap: 1, p: 140, sz: 3, w: 3, kind: 'octo', a: { L: 24, H: 20, b: '#8c3f7c', s: '#cc6aa4', u: '#f4b0c8', f: '#a84f90', c: '#ffe0ec' } },
  { id: 'cua',   n: 'Cua hoàng đế',  z: [3, 4], trap: 1, p: 420, sz: 4, w: 4, kind: 'crab', a: { L: 34, H: 18, b: '#a83a28', s: '#e2643c', u: '#ffc08c', f: '#d04c30', c: '#ffe8c8' } },
  // Cá theo thời tiết (wx) và các vùng biển xa
  { id: 'cvong', n: 'Cá cầu vồng',   z: [0, 1, 2], d: [15, 120], p: 130, sz: 2, str: 1.6, sp: 34, w: 5, wx: 'rain', a: { L: 24, H: 10, b: '#5a5ad0', s: '#3fc8c0', u: '#ffe88a', f: '#ff6a8c', c: '#ff9a3c', pat: 'line', dors: 'long' } },
  { id: 'suong', n: 'Cá sương mù',   z: [0, 1, 2, 3], d: [20, 200], p: 290, sz: 3, str: 2.4, sp: 20, w: 5, wx: 'fog', glow: '#cfe0f0', a: { L: 30, H: 11, b: '#8fa0b4', s: '#cdd8e4', u: '#ffffff', f: '#b0c0d4', c: '#e8f0fa', pat: 'tiger', wing: 1 } },
  { id: 'sam',   n: 'Cá sấm sét',    z: [0, 1, 2, 3, 4, 5, 6, 7], d: [30, 180], p: 640, sz: 3, str: 3, sp: 56, w: 2.4, wx: 'storm', glow: '#ffe85a', a: { L: 32, H: 12, b: '#2a2a6a', s: '#4a5ad8', u: '#cfe0ff', f: '#ffe03a', c: '#fff27a', pat: 'tiger', dors: 'spiky' } },
  { id: 'tuyet', n: 'Cá tuyết',      z: [5], d: [120, 460], p: 760, sz: 3, str: 5.6, sp: 30, w: 7, sch: 2, a: { L: 34, H: 13, b: '#6a7a6a', s: '#b4bca0', u: '#f4f4ea', f: '#8a9a88', c: '#5a6858', pat: 'spot', dors: 'spiky' } },
  { id: 'hoib',  n: 'Cá hồi băng',   z: [5], d: [60, 300], p: 940, sz: 4, str: 6, sp: 54, w: 5, sch: 2, a: { L: 38, H: 13, b: '#3a6a9a', s: '#ff9a8a', u: '#ffe4dc', f: '#c45a6a', c: '#7ab0d8', pat: 'spot' } },
  { id: 'bang',  n: 'Cá pha lê',     z: [5], d: [280, 470], p: 1250, sz: 3, str: 6.4, sp: 22, w: 3, glow: '#a8f0ff', a: { L: 28, H: 14, b: '#7fd0f0', s: '#c8f4ff', u: '#ffffff', f: '#9ae0ff', c: '#ffffff', pat: 'scale', dors: 'long' } },
  { id: 'kylan', n: 'Kỳ lân biển',   z: [5], d: [80, 420], p: 2300, sz: 5, str: 8, sp: 44, w: 1.2, a: { L: 60, H: 20, b: '#5a7088', s: '#a8bac8', u: '#f0f4f4', f: '#6a8298', c: '#70869a', pat: 'spot', bill: 22, nose: 1, dors: 'none' } },
  { id: 'ma',    n: 'Cá ma',         z: [6], d: [100, 580], p: 1450, sz: 3, str: 7, sp: 30, w: 6, glow: '#a0ffd8', a: { L: 32, H: 13, b: '#4a9a8c', s: '#9ae8cc', u: '#e4fff4', f: '#7ad8c0', c: '#d0ffee', pat: '', eel: 1, dors: 'long' } },
  { id: 'xuong', n: 'Cá xương',      z: [6], d: [200, 600], p: 1750, sz: 4, str: 7.6, sp: 26, w: 4, a: { L: 38, H: 14, b: '#8a8470', s: '#2a2c30', u: '#d8d0b8', f: '#d8d0b8', c: '#f4ecd4', pat: 'tiger', dors: 'spiky', teeth: 1 } },
  { id: 'dao',   n: 'Cá đao',        z: [6], d: [300, 600], p: 2300, sz: 5, str: 8.6, sp: 34, w: 2.4, haz: 1, a: { L: 58, H: 17, b: '#5a5a48', s: '#8f8c6a', u: '#dcd8c0', f: '#6a6a52', c: '#46463a', pat: 'spot', bill: 24, dors: 'shark' } },
  { id: 'levi',  n: 'Thuỷ quái Levi', z: [6], d: [420, 600], p: 5200, sz: 5, str: 10.5, sp: 34, w: .6, haz: 1, glow: '#ff5a6a', a: { L: 96, H: 18, b: '#1a2a3c', s: '#2f5a5c', u: '#8fc0a0', f: '#c43a4a', c: '#5fe0b0', pat: 'spot', eel: 1, dors: 'spiky', crest: 1 } },
  { id: 'nbich', n: 'Cá ngọc bích',  z: [7], d: [100, 700], p: 2500, sz: 3, str: 8.4, sp: 36, w: 6, glow: '#7affc4', a: { L: 30, H: 15, b: '#0f8a6a', s: '#3fe0a0', u: '#d8ffe8', f: '#ffd24a', c: '#b8ffdc', pat: 'scale', dors: 'long' } },
  { id: 'hde',   n: 'Cá hoàng đế',   z: [7], d: [250, 740], p: 3300, sz: 4, str: 9.4, sp: 32, w: 4, a: { L: 42, H: 22, b: '#2a2a9a', s: '#3f7af0', u: '#ffe04a', f: '#ffb02a', c: '#ffe04a', pat: 'bars', dors: 'long', nose: 1 } },
  { id: 'phuong', n: 'Cá phượng hoàng', z: [7], d: [300, 740], p: 5000, sz: 4, str: 10.4, sp: 46, w: 2, glow: '#ff9a4a', a: { L: 46, H: 17, b: '#c42a5a', s: '#ff6a3c', u: '#ffe08a', f: '#ffc83c', c: '#fff4c0', pat: 'scale', dors: 'sail', wing: 1, whisk: 1 } },
  { id: 'longv', n: 'Long Vương',    z: [7], d: [560, 740], p: 15000, sz: 5, str: 13, sp: 42, w: .35, glow: '#8affea', a: { L: 100, H: 19, b: '#0f6a8c', s: '#2fd0c4', u: '#fff2a8', f: '#ffc83c', c: '#d8fff4', pat: 'scale', eel: 1, dors: 'long', crest: 1, whisk: 1 } },
  { id: 'tomb',  n: 'Tôm hùm băng',  z: [5, 6, 7], trap: 1, p: 1100, sz: 3, w: 4, kind: 'lob', a: { L: 30, H: 11, b: '#2a5a9a', s: '#5fb0e8', u: '#d8f4ff', f: '#3f7ac4', c: '#e8fbff' } },
];
// Độ hiếm suy ra từ độ phổ biến w: càng hiếm càng khó kéo và bán càng đắt
const RAR = [{ n: 'Thường', c: '#b4d6d8', p: 1, s: 1 }, { n: 'Hiếm', c: '#6fc0ff', p: 1.1, s: 1.05 }, { n: 'Sử thi', c: '#dc9cff', p: 1.25, s: 1.1 }, { n: 'Huyền thoại', c: '#ffc93c', p: 1.5, s: 1.15 }];
const FI = {}; FISH.forEach((f, i) => { f.i = i; FI[f.id] = f; f.r = f.w >= 5 ? 0 : f.w >= 2.5 ? 1 : f.w >= 1 ? 2 : 3; f.p = Math.round(f.p * RAR[f.r].p); if (f.str) f.str *= RAR[f.r].s; });
const SHINY = .035;                     // tỉ lệ cá ánh kim, thưởng nóng gấp 2 lần giá cá

const ITEMS = {
  giun:  { n: 'Mồi giun',       d: 'Mồi cơ bản, dùng mãi không hết.', bait: 1 },
  tom:   { n: 'Mồi tôm',        d: 'Cá hiếm dễ cắn gấp đôi. Mất 1 mồi mỗi lần cá cắn.', bait: 2, buy: 8 },
  sang:  { n: 'Mồi phát sáng',  d: 'Cá hiếm dễ cắn gấp bốn, cá tìm tới từ xa.', bait: 4, buy: 30 },
  long:  { n: 'Lồng bẫy',       d: 'Thả từ thuyền, vài giờ sau quay lại kéo ghẹ, tôm hùm, cua.', buy: 45 },
  oc:    { n: 'Vỏ ốc',          d: 'Nhặt dưới đáy biển.', sell: 18 },
  sh:    { n: 'Nhánh san hô',   d: 'San hô rụng, dân làng thích trưng.', sell: 45 },
  chai:  { n: 'Chai thư',       d: 'Thư đã nhoè, nhưng chai cổ rất đẹp.', sell: 70 },
  ngoc:  { n: 'Ngọc trai',      d: 'Ánh lên bảy màu dưới nắng.', sell: 150 },
  tien:  { n: 'Đồng tiền cổ',   d: 'Từ một con tàu đắm rất xưa.', sell: 260 },
  dau:   { n: 'Can dầu',        d: 'Đổ thêm 100 dầu ngay giữa biển.', buy: 60, use: 1 },
  bdo:   { n: 'Bản đồ kho báu', d: 'Mở ra để biết chỗ kho báu, xem trong Hải đồ.', use: 1 },
  sao:   { n: 'Mảnh sao băng',  d: 'Còn ấm, sáng lấp lánh.', sell: 650 },
};
// c: giá từng cấp (cấp 0 là đồ khởi đầu hoặc chưa có), l: tên từng cấp, t: mô tả
const GEAR = {
  rod:   { g: 'shop', n: 'Cần câu',   l: ['Cần tre', 'Cần gỗ lim', 'Cần carbon', 'Cần titan', 'Cần Thần Biển', 'Cần Long Vương', 'Cần Sao Băng'], c: [0, 90, 550, 2400, 9000, 48000, 120000], v: [130, 210, 340, 560, 800, 900, 900], pw: [1.2, 2, 3.2, 5, 7.6, 11.5, 15], t: v => `Dây dài ${v} m, ô xanh dài hơn khi kéo cá.`,
    fx: ['', 'Hiện tên và độ hiếm của cá trước khi giật', 'Mồi đôi: 20% câu được 2 con', 'Tự giật cần khi cá cắn', 'Cứu dây: mỗi con cá được níu lại 1 lần khi sắp sổng', 'Gọi cá hiếm tới nhiều hơn', 'Cá vùng ít đi một nửa'] },
  net:   { g: 'shop', n: 'Lưới cá',   l: ['Chưa có', 'Lưới tay', 'Lưới kéo', 'Lưới thép'], c: [0, 280, 1500, 6000], v: [0, 10, 20, 36], t: v => `Mỗi mẻ tối đa ${v} con. Thả ở đuôi thuyền rồi lái để kéo.` },
  cool:  { g: 'shop', n: 'Thùng đá',  l: ['Xô nhựa', 'Thùng xốp', 'Thùng đá lớn', 'Hầm lạnh', 'Kho đông'], c: [0, 80, 450, 1900, 6500], v: [15, 30, 60, 120, 240], t: v => `Chứa được ${v} con cá.` },
  dive:  { g: 'shop', n: 'Đồ lặn',    l: ['Chưa có', 'Bình khí nhỏ', 'Bình khí đôi', 'Đồ lặn biển sâu'], c: [0, 800, 3200, 9500], v: [0, 45, 75, 120], md: [0, 240, 430, 800], t: v => `Lặn ${v} giây mỗi lần, kèm súng xiên. Đứng trên thuyền rồi bấm nút Lặn.` },
  spear: { g: 'shop', n: 'Súng xiên', l: ['Xiên gỗ', 'Xiên thép', 'Xiên khí nén'], c: [0, 1100, 4800], v: [1, 2, 4], t: v => `Sức xiên ${v}. Cá lớn cần nhiều phát.` },
  hull:  { g: 'yard', n: 'Thân thuyền', l: ['Thuyền gỗ nhỏ', 'Thuyền gỗ lớn', 'Tàu cá vỏ thép', 'Tàu viễn dương', 'Tàu chịu nhiệt', 'Tàu phá băng', 'Tàu Ma', 'Rồng Vàng'], c: [0, 300, 1600, 5500, 15000, 32000, 65000, 130000], v: [0, 1, 2, 3, 4, 5, 6, 7], t: v => `Ra được tới ${ZONES[v].n}.`,
    fx: ['', 'Vỏ dày: nước vào chậm hơn', 'Khoang phụ: chứa thêm 20 con cá', 'Tự lái: rời tay lái thuyền vẫn chạy tiếp', 'Cột thu lôi: sét không làm thủng thuyền', 'Mũi thép: húc được tàu cướp', 'Tàng hình: ít gặp cướp biển', 'Khiên rồng: vòi rồng và Kraken yếu đi một nửa'] },
  eng:   { g: 'yard', n: 'Động cơ',   l: ['Máy cũ', 'Máy dầu', 'Máy đôi', 'Tua-bin', 'Phản lực nước', 'Lõi sao băng'], c: [0, 130, 700, 2600, 8000, 40000], v: [125, 165, 215, 275, 345, 430], t: v => `Tốc độ ${Math.round(v / 6)} hải lý/giờ.`,
    fx: ['', '', 'Tăng tốc: khi lái, bấm xuống để vọt nhanh', '', 'Vọt xa gấp rưỡi', ''] },
  lamp:  { g: 'yard', n: 'Đèn câu đêm', l: ['Chưa có', 'Dàn đèn'], c: [0, 380], v: [0, 1], t: v => 'Sáng rực ban đêm, gọi mực và cá đến gần thuyền.' },
  sonar: { g: 'yard', n: 'Máy dò cá', l: ['Chưa có', 'Máy dò', 'Máy dò cá hiếm'], c: [0, 650, 5200], v: [0, 1, 2], t: v => v < 2 ? 'Hiện màn hình dò cá quanh thuyền.' : 'Chỉ rõ tên con cá hiếm nhất gần thuyền.' },
  rest:  { g: 'rest', n: 'Nhà hàng',  l: ['Chưa mở', 'Quán Đôi Bạn'], c: [0, 500], v: [0, 1], t: v => 'Nấu cá mình câu, bán được giá cao hơn chợ.' },
  seat:  { g: 'rest', n: 'Ghế ngồi',  l: ['4 ghế', '6 ghế', '8 ghế'], c: [0, 700, 2500], v: [4, 6, 8], t: v => `Đón ${v} khách cùng lúc.` },
  kit:   { g: 'rest', n: 'Bếp',       l: ['Bếp than', 'Bếp gas', 'Bếp nhà hàng'], c: [0, 600, 2800], v: [2, 1.3, .8], t: v => `Nấu một món trong ${String(v).replace('.', ',')} giây.` },
  deco:  { g: 'rest', n: 'Trang trí', l: ['Mộc mạc', 'Đèn lồng', 'Sang trọng'], c: [0, 900, 4200], v: [1, 1.25, 1.6], t: v => `Giá món ăn ×${String(v).replace('.', ',')}.` },
  chef:  { g: 'rest', n: 'Phụ bếp',   l: ['Chưa thuê', 'Bác Ba phụ bếp'], c: [0, 3500], v: [0, 1], t: v => 'Tự nấu món khi có khách gọi.' },
  tank:  { g: 'yard', n: 'Bình dầu',  l: ['Bình nhỏ', 'Bình đôi', 'Bồn lớn', 'Bồn viễn dương'], c: [0, 220, 1800, 9000], v: [110, 220, 420, 760], t: v => `Chứa ${v} dầu, đi được khoảng ${Math.round(v * 8)} hải lý.` },
  pump:  { g: 'yard', n: 'Máy bơm',   l: ['Gáo dừa', 'Bơm tay', 'Bơm điện'], c: [0, 350, 2600], v: [0, 1.6, 3.6], t: v => 'Tự bơm nước ra khi thuyền bị thủng.' },
  gun:   { g: 'yard', n: 'Vũ khí',    l: ['Ném dừa', 'Súng nước', 'Pháo dừa', 'Đại bác'], c: [0, 600, 4000, 22000], v: [1, 2, 4, 8], t: v => `Sức đánh ${v} khi ném cướp biển và trùm biển.` },
  pet:   { g: 'yard', n: 'Thú cưng',  l: ['Chưa nuôi', 'Mèo Mun', 'Mèo Mun và chó Vàng'], c: [0, 450, 3000], v: [0, 1, 2], t: v => v < 2 ? 'Mèo gọi cá: cá cắn câu nhanh hơn.' : 'Thêm chó Vàng: tự vá lỗ thủng giúp hai bạn.' },
  farm:  { g: 'farm', n: 'Bè nuôi',   l: ['Chưa có', 'Bè nhỏ', 'Bè lớn', 'Trại cá'], c: [0, 700, 4500, 20000], v: [0, 12, 30, 70], t: v => `Nuôi tối đa ${v} con. Mỗi sáng cá sinh thêm.` },
};
const cnt = (S, k) => S.stats[k] || 0;
const dexN = (S, id) => (S.dex[id] || [0])[0];
const QUESTS = [
  { n: 'Mẻ cá đầu tiên',    t: 'Ra thuyền, câu 3 con cá', v: S => cnt(S, 'caught'), m: 3, r: 30 },
  { n: 'Ra chợ',            t: 'Về bến, bán cá ở Chợ cá', v: S => cnt(S, 'sold'), m: 1, r: 30 },
  { n: 'Đồ nghề mới',       t: 'Mua Cần gỗ lim ở Tiệm ngư cụ', v: S => S.gear.rod, m: 1, r: 60 },
  { n: 'Ra xa hơn',         t: 'Nâng Thân thuyền ở Xưởng', v: S => S.gear.hull, m: 1, r: 80 },
  { n: 'Sắc màu san hô',    t: 'Bắt 5 con cá hề hoặc cá bướm', v: S => dexN(S, 'he') + dexN(S, 'buom'), m: 5, r: 120 },
  { n: 'Một người lái, một người lưới', t: 'Mua Lưới, kéo được 8 con', v: S => cnt(S, 'netted'), m: 8, r: 150 },
  { n: 'Khai trương',       t: 'Mở nhà hàng ở làng', v: S => S.gear.rest, m: 1, r: 100 },
  { n: 'Đông khách',        t: 'Phục vụ 12 khách', v: S => cnt(S, 'served'), m: 12, r: 250 },
  { n: 'Lồng bẫy',          t: 'Bắt 3 con ghẹ hoặc tôm hùm', v: S => dexN(S, 'ghe') + dexN(S, 'tom'), m: 3, r: 250 },
  { n: 'Lặn xuống',         t: 'Mua Đồ lặn, xiên 5 con cá', v: S => cnt(S, 'spear'), m: 5, r: 400 },
  { n: 'Biển khơi',         t: 'Câu được 1 con Cá ngừ', v: S => dexN(S, 'ngu'), m: 1, r: 600 },
  { n: 'Ánh sáng vực thẳm', t: 'Bắt Cá lồng đèn', v: S => dexN(S, 'den'), m: 1, r: 1000 },
  { n: 'Quái vật biển sâu', t: 'Bắt Mực khổng lồ', v: S => dexN(S, 'mkl'), m: 1, r: 2000 },
  { n: 'Huyền thoại',       t: 'Bắt Cá Rồng Vàng', v: S => dexN(S, 'vang'), m: 1, r: 8000 },
  { n: 'Phá băng',          t: 'Tới Biển Băng, bắt Cá tuyết', v: S => dexN(S, 'tuyet'), m: 1, r: 12000 },
  { n: 'Bóng ma đại dương', t: 'Bắt Cá ma ở Nghĩa Địa Tàu', v: S => dexN(S, 'ma'), m: 1, r: 20000 },
  { n: 'Cổng Thuỷ Cung',    t: 'Bắt Cá ngọc bích ở Thuỷ Cung', v: S => dexN(S, 'nbich'), m: 1, r: 35000 },
  { n: 'Diện kiến Long Vương', t: 'Bắt được Long Vương', v: S => dexN(S, 'longv'), m: 1, r: 80000 },
  { n: 'Bậc thầy biển cả',  t: 'Đủ bộ sưu tập', v: S => Object.keys(S.dex).length, m: FISH.length, r: 20000 },
];
// Thành tựu: làm lúc nào cũng được
const ACH = [
  { id: 'storm',  n: 'Vượt bão',          t: 'Ở ngoài biển tới khi bão tan', m: 1, r: 200 },
  { id: 'fixed',  n: 'Thợ vá thuyền',     t: 'Vá 10 lỗ thủng', m: 10, r: 200 },
  { id: 'pirate', n: 'Dẹp cướp biển',     t: 'Đánh đuổi 3 tàu cướp', m: 3, r: 900 },
  { id: 'whale',  n: 'Bạn của cá voi',    t: 'Đi cùng cá voi tới khi nhận quà', m: 1, r: 300 },
  { id: 'saved',  n: 'Người hùng biển',   t: 'Cứu 3 người gặp nạn', m: 3, r: 600 },
  { id: 'crate',  n: 'Nhặt đồ trôi',      t: 'Vớt 15 thùng hàng', m: 15, r: 400 },
  { id: 'treas',  n: 'Thợ săn kho báu',   t: 'Vớt 3 kho báu', m: 3, r: 1500 },
  { id: 'kraken', n: 'Chém Kraken',       t: 'Đánh lui Kraken', m: 1, r: 4000 },
  { id: 'order',  n: 'Giao hàng tận nơi', t: 'Hoàn thành 10 đơn hàng', m: 10, r: 800 },
  { id: 'cup',    n: 'Cúp vàng',          t: 'Về nhất Hội thi câu cá', m: 1, r: 1200 },
  { id: 'critic', n: 'Năm sao',           t: 'Phục vụ 3 nhà phê bình', m: 3, r: 900 },
  { id: 'dua',    n: 'Tay chèo số một',  t: 'Thắng 3 cuộc đua thuyền', m: 3, r: 1000 },
  { id: 'ho9',    n: 'Đúng nhịp',         t: 'Hò kéo lưới đạt từ 90 điểm', m: 1, r: 800 },
  { id: 'boss',   n: 'Khắc tinh trùm biển', t: 'Đánh bại 5 trùm biển', m: 5, r: 8000 },
  { id: 'gap',    n: 'Quen mặt cả biển',  t: 'Trò chuyện với 12 người lạ', m: 12, r: 1500 },
  { id: 'coop',   n: 'Ăn ý',              t: 'Kéo phụ thành công 20 lần', m: 20, r: 700 },
];
const SKILL = {
  cau:  { n: 'Tay câu',      d: 'Ô xanh dài thêm 5% mỗi cấp', ic: 'rod' },
  lai:  { n: 'Tài công',     d: 'Thuyền nhanh hơn 5%, tốn ít dầu hơn 8% mỗi cấp', ic: 'eng' },
  gio:  { n: 'Dạn sóng gió', d: 'Vá thuyền và đánh nhanh hơn 20% mỗi cấp', ic: 'pump' },
  lan:  { n: 'Thợ lặn',      d: 'Thêm 10% khí mỗi cấp', ic: 'dive' },
  buon: { n: 'Khéo bán',     d: 'Bán cá giá cao hơn 4% mỗi cấp', ic: 'xu' },
  bep:  { n: 'Đầu bếp',      d: 'Nấu nhanh hơn 10%, tiền boa thêm 5% mỗi cấp', ic: 'kit' },
};
const WX = {
  sun:   { n: 'Nắng đẹp',  d: 'Biển êm, dễ đi xa.', bite: 1, w: 3, dark: 0, wave: 0 },
  heat:  { n: 'Nắng gắt',  d: 'Cá lặn sâu, cắn chậm. Khách gọi trà đá nhiều.', bite: .7, w: 1, dark: 0, wave: 0 },
  cloud: { n: 'Nhiều mây', d: 'Trời dịu, cá cắn đều.', bite: 1.15, w: 1.6, dark: .3, wave: .15 },
  rain:  { n: 'Mưa',       d: 'Cá cắn nhanh hơn. Có cá cầu vồng.', bite: 1.5, w: 2.6, dark: .5, wave: .3 },
  fog:   { n: 'Sương mù',  d: 'Khó nhìn, dễ gặp cướp biển. Có cá sương mù.', bite: 1.2, w: 1.2, dark: .25, wave: 0 },
  wind:  { n: 'Gió lớn',   d: 'Gió đẩy thuyền trôi. Xuôi gió chạy rất nhanh.', bite: 1, w: 1.4, dark: .1, wave: .55 },
  storm: { n: 'Bão',       d: 'Sóng lớn và sét làm thủng thuyền. Có cá sấm sét.', bite: 1.9, w: 1.4, dark: 1, wave: 1 },
};
const DAYEV = {
  cho: { n: 'Phiên chợ lớn',      d: 'Hôm nay giá cá ở mọi nơi tăng 40%.' },
  thi: { n: 'Hội thi câu cá',     d: 'Tổng số ký cá bắt trong ngày sẽ được xếp hạng lúc 20:00.' },
  den: { n: 'Lễ hội đèn lồng',    d: 'Khách đông gấp rưỡi, boa gấp rưỡi. Tối có pháo hoa.' },
  gio: { n: 'Giỗ tổ nghề cá',     d: 'Mọi việc hôm nay được gấp đôi kinh nghiệm.' },
  mua: { n: 'Mùa cá rộ',          d: 'Cá cắn câu nhanh hơn 40% suốt ngày.' },
  cuoi: { n: 'Đám cưới trong làng', d: 'Đơn hàng ở Bảng tin trả thêm 60%.' },
  khach: { n: 'Đoàn khách du lịch', d: 'Quán đông hơn một phần ba, hay có nhà phê bình ghé.' },
  tra: { n: 'Đêm trăng tròn',     d: 'Tối nay cá hiếm xuất hiện nhiều gấp đôi.' },
};
const dayEv = d => d < 2 ? '' : ['cho', '', 'thi', 'gio', '', 'den', 'mua', 'tra', '', 'thi', 'cuoi', 'khach', '', 'cho'][d % 14];
const RIVAL = [['Đội Bạch Tuộc', 46], ['Cô Út Hải', 28], ['Ông Sáu', 16]];
const rivalKg = (S, i) => Math.round(RIVAL[i][1] * (1 + S.gear.hull * 1.7) * (.85 + hash(S.day, i + 60) * .3));
const POSTS = [ // trạm dừng giữa biển: bán cá, đổ dầu, ngủ lại, đi nhanh
  { n: 'Đảo Dừa', x: 2330 }, { n: 'Làng Nổi', x: 3830 }, { n: 'Trạm Núi Lửa', x: 5430 }, { n: 'Trạm Băng', x: 7050 }, { n: 'Hải Đăng Cổ', x: 8850 }, { n: 'Cổng Thuỷ Cung', x: 10850 },
];
const EVN = { // sự kiện trên biển
  dan: { n: 'Đàn cá lớn!',         d: 'Mặt biển sôi lên. Quăng câu hoặc kéo lưới ở đó.', c: '#8fe8f4' },
  thu: { n: 'Hàng trôi dạt',       d: 'Lái thuyền qua để vớt thùng hàng.', c: '#ffd84a' },
  buo: { n: 'Thuyền buôn lạ',      d: 'Lại gần để mua đồ hiếm.', c: '#e0a0ff' },
  cuu: { n: 'Có người kêu cứu!',   d: 'Vớt họ lên rồi đưa về bến hoặc trạm.', c: '#ff9a7a' },
  voi: { n: 'Cá voi xanh',         d: 'Đi cạnh cá voi một lúc để nhận quà.', c: '#8fc8ff' },
  pir: { n: 'Cướp biển!',          d: 'Lên boong ném trả, hoặc tăng tốc bỏ chạy.', c: '#ff5a4a' },
  loc: { n: 'Vòi rồng!',           d: 'Lái tránh xa ngay.', c: '#c8d4e8' },
  kra: { n: 'KRAKEN!',             d: 'Đứng cạnh xúc tu và giữ nút để chém.', c: '#ff5a6a' },
  sao: { n: 'Sao băng rơi!',       d: 'Tới chỗ sáng để vớt mảnh sao.', c: '#fff2a0' },
};
const lvOf = xp => Math.floor(Math.pow(xp / 40, 1 / 1.7)) + 1, xpOf = l => Math.ceil(40 * Math.pow(l - 1, 1.7));
const skN = (S, k) => S.sk[k] || 0;
const orders = S => [0, 1, 2].map(i => { const mz = S.gear.hull, L = FISH.filter(f => !f.trap && !f.wx && !f.night && f.w >= 3 && f.z[0] <= mz && f.z[0] >= Math.max(0, mz - 1 - i % 2)), f = L[hash(S.day, i * 7 + 3) * L.length | 0], n = 2 + (hash(S.day, i + 40) * 4 | 0); return { f, n, r: Math.round(f.p * n * 2.2 * (dayEv(S.day) === 'cuoi' ? 1.6 : 1) / 5) * 5 + 10 }; });
const BUILD = [
  { id: 'skin', n: 'Tiệm quần áo', x: -1100 },
  { id: 'casino', n: 'Sòng Cá Ngựa', x: -965 },
  { id: 'board', n: 'Bảng tin làng', x: -830 },
  { id: 'farm', n: 'Bè nuôi cá',   x: -695 },
  { id: 'home', n: 'Nhà',           x: -560 },
  { id: 'rest', n: 'Nhà hàng',      x: -440 },
  { id: 'mark', n: 'Chợ cá',        x: -310 },
  { id: 'shop', n: 'Tiệm ngư cụ',   x: -195 },
  { id: 'yard', n: 'Xưởng thuyền',  x: -80 },
];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const hash = (x, y = 0) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise1 = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i, 7), hash(i + 1, 7), u); };
const noise2 = (x, y, px = 1e9) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, k = y - j, u = f * f * (3 - 2 * f), v = k * k * (3 - 2 * k), m = a => ((a % px) + px) % px;
  return lerp(lerp(hash(m(i), j), hash(m(i + 1), j), u), lerp(hash(m(i), j + 1), hash(m(i + 1), j + 1), u), v); };
const zoneAt = x => { for (let i = ZONES.length - 1; i > 0; i--) if (x >= ZONES[i].x0) return i; return 0; };
function bed(x) {                       // độ sâu đáy biển tại x
  if (x < 40) return 34; if (x > WORLD_END + 100) x = WORLD_END + 100;
  const i = zoneAt(x), z = ZONES[i], pv = ZONES[Math.max(0, i - 1)].dep;
  const t = clamp((x - z.x0) / 260, 0, 1), base = i ? lerp(pv, z.dep, t * t * (3 - 2 * t)) : lerp(34, z.dep, clamp((x - 40) / 420, 0, 1));
  return base + (noise1(x / 90) - .5) * 44 * Math.min(1, (x - 40) / 200) + (noise1(x / 23) - .5) * 9;
}
const priceOf = (S, f) => Math.max(1, Math.round(f.p * (.8 + .5 * hash(S.day, f.i + 11)) * (1 + .04 * skN(S, 'buon')) * (dayEv(S.day) === 'cho' ? 1.4 : 1) * (seaIs('hong') ? 1.2 : 1) * postMul()));
const dishPrice = (S, f) => Math.round((f.p * 1.9 / f.sz + 9) * GEAR.deco.v[S.gear.deco]);

/* ---------- Trang phục và sơn thuyền: chỉ để đẹp ---------- */
const SKINS = {
  noel:  { k: 'p', n: 'Đồ Noel',        c: 400,   o: { hat: 'santa', shirt: '#d8342c', sh2: '#a02424', pants: '#8c2626', scarf: '#ffffff' } },
  aodai: { k: 'p', n: 'Áo dài lụa',     c: 900,   o: { hat: 'khan', shirt: '#2f7fd0', sh2: '#1f5aa0', pants: '#f4f4ec', scarf: '#ffd84a' } },
  meo:   { k: 'p', n: 'Đồ mèo',         c: 1500,  o: { hat: 'cat', shirt: '#4a4458', sh2: '#322e40', pants: '#322e40', scarf: '#ff9cc0' } },
  cuop:  { k: 'p', n: 'Thuyền trưởng cướp biển', c: 4000, o: { hat: 'pirate', shirt: '#7a1f2c', sh2: '#50141e', pants: '#24202c', scarf: '#ffffff' } },
  bang:  { k: 'p', n: 'Áo lông băng giá', c: 12000, o: { hat: 'santa', shirt: '#7fd0f0', sh2: '#4a90c0', pants: '#e8f8ff', scarf: '#ffffff', hatc: '#4a90c0' } },
  vua:   { k: 'p', n: 'Hoàng bào',      c: 40000, o: { hat: 'crown', shirt: '#ffc02a', sh2: '#c4841a', pants: '#a02424', scarf: '#d8342c' } },
  rong:  { k: 'p', n: 'Giáp Long Vương', c: 90000, o: { hat: 'crown', shirt: '#1fb8a8', sh2: '#0f7a80', pants: '#0f4a6a', scarf: '#ffc83c', hatc: '#7affe0' } },
  sen:   { k: 'b', n: 'Sơn Sen Hồng',   c: 800,   h: { h: ['#f08aa8', '#c45a80', '#8a3a5c'], tr: '#fff0d8', rf: ['#5fae6a', '#3f8450'], cab: ['#fff4ec', '#e8c4bc'], aw: ['#ff9cc0', '#ffffff'] } },
  trong: { k: 'b', n: 'Sơn Trống Đồng', c: 3000,  h: { h: ['#b8843c', '#8a5c28', '#5a3a1c'], tr: '#ffe08a', rf: ['#5a8a70', '#3c6450'], cab: ['#e8cc8c', '#b8945a'], aw: ['#c47a2a', '#ffe8b0'] } },
  ngvi:  { k: 'b', n: 'Sơn Ngân Hà',    c: 15000, h: { h: ['#4a3a9a', '#30246c', '#1c1444'], tr: '#8af0ff', rf: ['#ff6ac0', '#b03a8c'], cab: ['#d8d0ff', '#9a8cd0'], aw: ['#6a4ad0', '#c0b0ff'] } },
  vangr: { k: 'b', n: 'Sơn Vàng Ròng',  c: 75000, h: { h: ['#ffd24a', '#d89a20', '#94641a'], tr: '#fffbe0', rf: ['#d8342c', '#9a2020'], cab: ['#fff4c0', '#e0bc6a'], aw: ['#d8342c', '#ffd24a'] } },
};
/* ---------- Sòng bạc, chỉ dùng xu trong game ---------- */
const BC = [['bau', 'Bầu'], ['cua', 'Cua'], ['tomx', 'Tôm'], ['ca', 'Cá'], ['ga', 'Gà'], ['nai', 'Nai']];
const REEL = [['com', .34, 6], ['nuc', .25, 12], ['he', .18, 25], ['ngu', .12, 60], ['rong', .07, 200], ['vang', .04, 800]]; // cá, xác suất, thưởng khi ra ba con
const RACE = [['ngu', .35, 2.6], ['thu', .25, 3.7], ['heo', .18, 5.1], ['doi', .13, 7.1], ['noc', .09, 10.2]];             // cá, xác suất về nhất, tỉ lệ trả
