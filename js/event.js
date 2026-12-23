// Các số vé tham gia. Đội được chia theo mã chia đội (4 chữ số) mà người tổ chức công bố.
// Chỉ dùng số vé, không ghi tên người, vì repo và trang chơi đều công khai.
const EVENT = {
  tickets: [1, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21],
  // Các trò của mỗi ván, theo thứ tự chơi. Xoá bớt để chơi ngắn hơn, cần còn từ 6 đến 10 trò.
  // Đổi danh sách trước khi bắt đầu, vì mọi máy phải có cùng danh sách.
  games: ['bells', 'maze', 'swap', 'elves', 'runes', 'scale', 'lights', 'wires', 'knit', 'tickets'],
};
if (typeof module !== 'undefined') module.exports = EVENT;
