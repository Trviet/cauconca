# cauconca

Game pixel câu cá cho 2 người, chơi ngay trên trình duyệt điện thoại hoặc PC.

**Chơi tại: https://hnamrt1226.github.io/cauconca/**

![cauconca](cover.png)

- Lái thuyền ra khơi, câu cá, kéo lưới, lặn biển, rồi mang cá về chợ bán hoặc nấu ở nhà hàng.
- 8 vùng biển, 12 kiểu biển đổi theo ngày, thời tiết, cướp biển, 5 trùm biển và cốt truyện 8 chương.
- Chơi một mình, 2 người chung 1 máy, hoặc 2 máy bằng mã phòng 4 số.

## Chơi 2 máy

1. Cả hai mở trang game, chọn **2 người, 2 máy online**.
2. Một máy bấm **Tạo phòng, lấy mã** rồi gửi mã cho máy kia.
3. Máy kia nhập mã và bấm **Vào phòng**.

Hai máy nối thẳng với nhau bằng WebRTC, dùng máy ghép phòng miễn phí của [PeerJS](https://peerjs.com). Một số mạng chặn kiểu kết nối này; khi đó thử đổi giữa wifi và 4G.

## Phím trên PC

| | Tí | Na |
|---|---|---|
| Đi, chỉnh dây | W A S D | phím mũi tên |
| Hành động | E | Enter |
| Lặn, tăng tốc | F hoặc S | ↓ |
| Nút phụ | Q | Shift phải |

Tiến trình tự lưu trong trình duyệt. Muốn chuyển sang máy khác thì vào Menu, lấy mã lưu.

## Chạy trên máy của bạn

Không cần cài hay build gì, chỉ cần một máy chủ file tĩnh:

```bash
python3 -m http.server 8000
```

Thư viện đi kèm: PeerJS (giấy phép MIT, xem `vendor/peerjs.LICENSE.txt`).
