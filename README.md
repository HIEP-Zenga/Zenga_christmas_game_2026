# Giải cứu ông già Noel

Game web giải đố hợp sức cho đội 3 người. Vua Băng bắt cóc ông già Noel. Cả đội vượt 6 thử thách, thu thập 6 kỷ vật Giáng sinh, rồi ghép 6 chữ cái trên kỷ vật để mở cửa phòng giam. Thiết kế cho khoảng 15 phút.

## Cách chơi

1. Mỗi người mở game trên máy của mình và nhập mã chia đội cùng số vé (quét QR trên bảng thì mã tự điền). Game báo đội và số vé của đồng đội.
2. Cả đội đếm ba hai một rồi cùng bấm Bắt đầu.
3. Mỗi màn có một người mở khoá, những người khác giữ manh mối. Chỉ được nói, không giơ màn hình.

Bảng chia đội để chiếu lên màn hình lớn: thêm `#bang-` và mã 4 chữ số vào cuối link, ví dụ `#bang-1234`. Muốn xem thử một mình thì bấm "Chơi thử một mình" (dùng số vé ngẫu nhiên và câu đố khác với các đội).

| Kỷ vật | Người mở khoá | Người giữ manh mối |
|---|---|---|
| Chuông tuần lộc | Rung bảy chuông | Có manh mối về thứ tự |
| La bàn Bắc Cực | Lái xe trượt, không thấy vách | Thấy vách băng, chìa khoá, la bàn |
| Danh sách trẻ ngoan | Nhìn 18 yêu tinh | Nhớ đặc điểm ba kẻ tiếp tay |
| Túi quà không đáy | Nhập mã năm số | Có các phép cân |
| Ngôi sao đỉnh thông | Chỉnh sáu dây đèn | Giữ các luật có thứ tự ưu tiên |
| Quả cầu tuyết | Nhập số vào máy soát vé | Cách tính từ số vé của cả đội |

Người mở khoá có đồng hồ đếm ngược ở mỗi màn (2 phút 30 đến 3 phút 30, sửa ở `LIMIT` trong `js/app.js`). Hết giờ thì phần đang làm dở bị xoá và đếm lại, đề giữ nguyên. Sau 4 phút ở một màn, người mở khoá có nút xin trợ giúp.

## Số vé và chia đội

Sửa trong `js/event.js`: `tickets` là các số vé tham gia. Mỗi mã chia đội 4 chữ số ứng với một cách chia, nên cả nhóm phải dùng chung một mã. Không ghi tên người vì repo và trang chơi đều công khai. Không cần máy chủ: mã chia đội và số đội sinh ra toàn bộ câu đố, nên mọi máy cùng đội có cùng một ván. Đồng hồ chạy riêng trên từng máy.

`chia-doi.html` là trang của người tổ chức để chia đội trước giờ chơi. Nội dung được mã hoá, cần mã mở khoá mới dùng được; mã không nằm trong repo.

Mỗi lần sửa file trong `js/` hoặc `css/`, tăng số `?v=` trong `index.html` để máy người chơi không dùng bản cũ.

## Link chơi

https://hiep-zenga.github.io/Zenga_christmas_game_2026/

Link chạy sau khi bật GitHub Pages: vào Settings, Pages, chọn Deploy from a branch, nhánh `main`, thư mục `/ (root)`. Từ đó mỗi lần đẩy code lên `main`, bản chơi tự cập nhật.

## Sửa game

- `js/puzzles.js`: luật, câu đố, từ khoá cuối và gợi ý
- `js/app.js`: màn hình, lời thoại, mốc xếp hạng
- `js/art.js`: hình vẽ SVG. `js/sound.js`: âm thanh. `css/style.css`: giao diện
- `node tests/puzzles.test.js`: kiểm tra hơn 400 ván đều có đúng một đáp án
- `node tests/play.js`: chơi trọn ván của mọi đội bằng trình duyệt (cần cài Playwright)

Phông chữ Grandstander, Be Vietnam Pro (giấy phép OFL, trong `fonts/`). Mã QR: qrcode-generator (MIT).
