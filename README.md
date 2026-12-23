# Giải cứu ông già Noel

Game web giải đố hợp sức cho đội 2 đến 4 người. Vua Băng bắt cóc ông già Noel. Cả đội vượt 5 thử thách, thu thập 5 kỷ vật Giáng sinh, rồi ghép 5 chữ cái trên kỷ vật để mở cửa phòng giam.

## Chơi thử

Mở `index.html` bằng trình duyệt. Không cần cài đặt hay build.

- **Mỗi người một máy:** một người bấm số người để lập phòng, những người khác nhập mã phòng. Mỗi người chọn một yêu tinh, đếm ba hai một rồi cùng bấm Bắt đầu.
- **Chung một máy:** bấm "Chơi chung trên một máy" rồi đổi vai bằng các thẻ phía trên.

## Vì sao không cần máy chủ

Mã phòng (ví dụ `3KTRX`: 3 người, ván KTRX) sinh ra toàn bộ câu đố, nên mọi máy cùng mã có cùng một ván. Các máy không nối với nhau: người mở khoá đọc ba biểu tượng cho đồng đội nhập để cả đội cùng sang màn. Vì vậy đồng hồ cũng chạy riêng trên từng máy.

| Kỷ vật | Người mở khoá | Người giữ manh mối |
|---|---|---|
| Chuông tuần lộc | Rung sáu chuông | Có manh mối về thứ tự |
| La bàn Bắc Cực | Lái xe trượt, không thấy vách | Thấy vách băng và la bàn |
| Danh sách trẻ ngoan | Nhìn 12 yêu tinh | Nhớ đặc điểm ba kẻ tiếp tay |
| Túi quà không đáy | Nhập mã bốn số | Có các phép cân |
| Quả cầu tuyết | Xếp chín bông tuyết | Thấy hoa văn mẫu |

## Link chơi

https://hiep-zenga.github.io/Zenga_christmas_game_2026/

Link chạy sau khi bật GitHub Pages: vào Settings, Pages, chọn Deploy from a branch, nhánh `main`, thư mục `/ (root)`. Từ đó mỗi lần đẩy code lên `main`, bản chơi tự cập nhật.

## Sửa game

- `js/puzzles.js`: luật, câu đố, từ khoá cuối và gợi ý
- `js/app.js`: màn hình, lời thoại, mốc xếp hạng
- `js/art.js`: hình vẽ SVG. `js/sound.js`: âm thanh. `css/style.css`: giao diện
- `node tests/puzzles.test.js`: kiểm tra 1.500 ván ngẫu nhiên đều có đúng một đáp án
- `node tests/play.js`: chơi trọn ván bằng trình duyệt (cần cài Playwright)

Phông chữ Grandstander, Be Vietnam Pro (giấy phép OFL, trong `fonts/`). Mã QR: qrcode-generator (MIT).
