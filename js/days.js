// Mỗi ngày biển mang một kiểu riêng: màu nước, vật trôi trên mặt biển và một lợi thế. Nạp sau data.js.
const SEAD = [
  { id: 'vang',  n: 'Biển vàng',            d: 'Hàng trôi và thuyền buôn hay ghé, thùng hàng có gấp đôi xu.', c: '#ffd86a', w: '#e8b44a', k: .2,  s: '#ffd890', ev: { thu: 3, buo: 3 } },
  { id: 'sau',   n: 'Nước trồi từ vực',     d: 'Cá của vùng sâu hơn một bậc lạc lên đây.', c: '#a8a0ff', w: '#1c1450', k: .36, s: '#8a80c0' },
  { id: 'rong',  n: 'Rừng rong nổi',        d: 'Cá tụ về đông hơn hẳn quanh những bè rong.', c: '#9af07a', w: '#3f9c4a', k: .24, s: '#c8e8b0' },
  { id: 'luu',   n: 'Dòng hải lưu',         d: 'Nước chảy xiết, thuyền chạy nhanh hơn 35%.', c: '#8fe8ff', w: '#2a8cff', k: .2,  s: '#a0d8ff' },
  { id: 'hong',  n: 'Triều hồng',           d: 'Người mua tranh nhau, cá bán được giá hơn 20%.', c: '#ff9ab0', w: '#e0506a', k: .3,  s: '#ffb0b8' },
  { id: 'guong', n: 'Mặt biển gương',       d: 'Sóng lặng, cá cắn câu nhanh hơn 25%.', c: '#c8fff4', w: '#a8f0f0', k: .16, s: '#e0ffff' },
  { id: 'cuop',  n: 'Ngày của Sáu Râu',     d: 'Cướp biển kéo ra đông, đánh thắng được thưởng gấp đôi.', c: '#ff8a7a', w: '#2a1c30', k: .3,  s: '#a88088', ev: { pir: 4 } },
  { id: 'san',   n: 'San hô nở hoa',        d: 'Nước trong vắt, bình khí lặn dùng lâu hơn 40%.', c: '#ffb0e8', w: '#40f0e0', k: .22, s: '#ffd0f0' },
  { id: 'bang',  n: 'Băng trôi',            d: 'Đá lạnh khắp nơi, thùng đá chứa thêm 15 con.', c: '#e0f8ff', w: '#c0ecff', k: .3,  s: '#e8f8ff' },
  { id: 'sua',   n: 'Mùa sứa',              d: 'Cá ánh kim xuất hiện nhiều gấp năm.', c: '#e0b0ff', w: '#9a70f0', k: .24, s: '#d8c0ff' },
  { id: 'voi',   n: 'Mùa cá voi',           d: 'Cá voi đi thành đàn, quà của chúng nhiều gấp đôi.', c: '#a0d0ff', w: '#3a6ac0', k: .24, s: '#b8d8ff', ev: { voi: 7 } },
  { id: 'hoa',   n: 'Biển hoa đăng',        d: 'Đêm xuống, cá hiếm theo ánh đèn nổi lên.', c: '#ffc07a', w: '#5a3a9c', k: .2,  s: '#ffc8a0' },
];
// 12 ngày liền nhau là 12 kiểu khác nhau, vòng sau đổi thứ tự
const seaOf = d => SEAD[(d * 5 + Math.floor((d - 1) / 12) * 3) % 12], seaIs = k => seaOf(S.day).id === k;
