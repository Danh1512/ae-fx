# Checkpoint 22/12/2026

Yêu cầu đang làm: thêm hiệu ứng mới, bỏ mấy cái nhìn lỗi thời, làm lại "Khói bốc" và "Sương mù" vì nhìn chưa đã.

**Trạng thái:** đã xem lại đủ 110 hiệu ứng và lên kế hoạch dưới đây. Chưa sửa gì trong `src/`, web vẫn là bản cũ.
Làm xong phần nào thì đánh dấu `[x]`, xong hết thì xoá file này và dòng nhắc nó trong `CLAUDE.md`.

## 1. Bỏ (đề xuất 16 cái)

- [ ] `tvbars` Sọc màu TV cũ, `starwipe` Mở hình sao, `blinds` Lá chớp chéo, `sunburst` Tia quạt quay
- [ ] `squares` Khung lồng xoáy, `radiowave` Sóng sao Radio Waves, `kaleido` Kính vạn hoa, `lava` Giọt dính
- [ ] `wavetext` Chữ lượn sóng, `chrome` Chữ kim loại, `firetext` Chữ bốc cháy, `echo` Chữ viền xếp lớp
- [ ] `hearts` Tim bay, `atom` Quỹ đạo nguyên tử, `mirmesh` Lưới đa giác Mir, `taoribbon` Ruy băng xoắn Tao

Không công thức trộn nào dùng 16 id này. Trước khi xoá vẫn phải tìm từng id trong `src/js/` (trường `alt`, link ở `plugins.js`, `app.js`).
Xoá luôn file `.jsx` tương ứng trong `jsx/`. Bỏ `mirmesh` và `taoribbon` thì số hiệu ứng cần plugin còn 15.

## 2. Làm lại khói và sương

Lỗi hiện tại: chỉ là noise tô màu, không có sáng tối nên phẳng, không thấy khối.

- [ ] `smoke` Khói bốc: bẻ noise theo chính nó (domain warp nhiều lớp) cho cuộn như bông cải, thêm ánh sáng một bên.
  - Shader: tính mật độ tại `p` và tại `p + hướng sáng`, lấy hiệu làm sáng tối: `mật độ * (0.5 + k * (d(p) - d(p + l)))`.
  - AE: precomp noise + Turbulent Displace; một bản gắn Emboss (Blend With Original khoảng 40%) để có khối, một bản MULTIPLY làm mật độ, rồi Tritone.
- [ ] `fog` Sương mù: nhiều lớp xa gần trôi khác tốc độ, có khoảng hở, cùng kiểu ánh sáng như trên. Giữ loop khít (`nat`).
- [ ] Xem lại các bản trộn đang dùng hai cái này: Trại lửa đêm tuyết, Cú nổ điện ảnh, Đấu kiếm ánh sáng, Giao tranh (`smoke`), Biển neon mưa đêm (`fog`).

Giữ nguyên `id` và tên để tên file `.jsx` không đổi.

## 3. Thêm mới (đề xuất 17 cái, đặt ở `src/js/effects-6.js`)

Khói:
- [ ] Khói là đà mặt sàn (đá khô, có phối cảnh)
- [ ] Mực màu tan trong nước
- [ ] Màn khói mở cảnh (tag chuyển cảnh)

Nền hiện đại:
- [ ] Kim loại lỏng: Fractal Noise, Contrast rất cao, Overflow Wrap Back để gấp thành dải
- [ ] Lụa sáng: cùng mẹo Wrap Back, noise kéo dài và xoay nghiêng
- [ ] Kính sọc (fluted glass): Displacement Map với precomp gồm các dải Ramp lặp bằng Motion Tile
- [ ] Ô lưới phát sáng: noise dạng khối và lưới
- [ ] Vệt đèn phơi sáng: noise kéo rất dài theo chiều ngang
- [ ] Viền hành tinh (đường chân trời phát sáng)
- [ ] Hố đen: đĩa bồi tụ và vành sáng cong
- [ ] Tinh vân

Chữ:
- [ ] Chữ chrome lỏng Y2K (thay chữ kim loại cũ)
- [ ] Chữ lặp chạy ngang (marquee, Motion Tile)
- [ ] Chữ cắt lát lệch nhịp
- [ ] Chữ hologram

Chiêu thức:
- [ ] Chùm năng lượng
- [ ] Nhát chém lửa

Thêm `effects-6.js` thì khai báo ở `src/index.html` và danh sách trong `tools/build.js`.

## 4. Tutorial người dùng gửi

Người dùng sẽ gửi link YouTube, đa phần là tutorial, có thể kèm file `.aep`, video hoặc ảnh. Bắt đầu làm thì hỏi xin link nếu chưa thấy gửi.

- [ ] Mỗi link: đọc tiêu đề, mô tả, phụ đề, rút ra các bước, effect và thông số. Không xem được hình trong video, đừng đoán là đã xem.
- [ ] Không lấy được phụ đề thì nhờ người dùng dán transcript. Video không lời thì xin ảnh bảng Effect Controls, timeline và kết quả cuối.
- [ ] Trùng hiệu ứng đã có thì nâng cấp cái cũ, không trùng thì thêm mới.
- [ ] Dựng lại theo cách riêng, không chép nguyên project hay footage của người khác.

File tham khảo để trong `ref/` (đã có trong `.gitignore`), không commit vì repo công khai.

Link (link, đoạn thích ở phút mấy, plugin):

- (chưa có)

## 5. Kết thúc

- [ ] Sửa số lượng hiệu ứng trong `README.md`
- [ ] `npm run build`, `npm test`, xem từng hiệu ứng mới bằng mắt, kiểm tra vết nối loop
- [ ] Máy có AE thì chạy thử `.jsx` thật, không có thì ghi rõ là chưa thử
- [ ] Commit, push lên `main`, mở link kiểm tra
