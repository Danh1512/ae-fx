# AE FX: ghi chú để làm tiếp

Trang web tĩnh mô phỏng hiệu ứng After Effects bằng WebGL, mỗi hiệu ứng xuất ra một file `.jsx` dựng lại nó trong AE.
Thư viện phục vụ **game slot**: khung sáng, thắng lớn, light sweep, lửa, Saber.
Đã bỏ theo ý người dùng, đừng thêm lại: nền chung chung (sọc TV, kính vạn hoa), thời tiết và nền trời (mưa, mây, sương mù, vân nước, cánh hoa, bokeh, bay xuyên sao), khói bốc, xu, điện, khung lửa, reel quay mờ, symbol trúng thưởng, đường thắng, vòng quay, symbol rơi, nút spin, số tiền chạy, bóng đèn viền, pháo hoa, đèn sân khấu, vết nứt, trận pháp, chùm laser, tụ năng lượng, chữ thắng đập xuống, chữ cháy / tan bụi / vỡ kính / nhảy từng ký tự / tỏa tia Shine / viền chạy đèn.
Trả lời người dùng bằng tiếng Việt, ngắn gọn. Chữ trên web cũng là tiếng Việt.

Web chạy bằng GitHub Pages từ nhánh `main`, thư mục gốc: https://danh1512.github.io/ae-fx/
Push lên `main` là lên web thật. Repo công khai, nên không commit thông tin riêng, đường dẫn máy hay key.

## Quy trình

1. `git pull` trước khi sửa (dự án được làm trên nhiều máy).
2. Chỉ sửa trong `src/`. Không sửa tay `index.html` và `jsx/`, chúng do build sinh ra.
3. `npm install` (lần đầu), `npm run build`, `npm test` (phải ra "Tat ca dat").
4. Mở `index.html` xem hiệu ứng mới bằng mắt, kể cả từng bước dựng, và xem console có lỗi shader không.
5. Commit cả `src/`, `index.html`, `jsx/` rồi push.

Đổi tên hoặc xoá hiệu ứng thì xoá file `.jsx` cũ trong `jsx/`, build không tự dọn.
Đổi số lượng hiệu ứng thì sửa con số trong `README.md`.

## Mã nguồn

- `src/js/ae-lib.js`: thư viện `FX` chèn vào đầu mọi `.jsx`. ExtendScript ES3: không `let`, arrow, template string.
- `src/js/engine.js`: engine preview, các hàm GLSL dùng chung (`fbm`, `rdg`, `ev`, `turn`, `dsp`, `cn`, `tri`...).
- `src/js/effects-1.js` tới `effects-7.js`: hiệu ứng (`FXS`), tag (`TAGS`). `effects-5.js` là nhóm Saber và Trapcode, `effects-6.js` và `effects-7.js` là nhóm game slot.
- Trang trộn không có mẫu sẵn: người dùng kéo hiệu ứng từ thư viện vào khung hình hoặc danh sách lớp (`drag()` trong `app.js`).
- Kiểu loop: `native`, `cross`, `echo`, `saber`, `pingpong`, `none`. Engine preview (`engine.js`) và `FX.build` (`ae-lib.js`) phải làm giống nhau.
- `src/js/plugins.js`: trang "Copilot & Trapcode". `app.js`: giao diện. `export.js`: sinh `.jsx`. `panel.js`: panel trong AE.

Thêm file js mới thì phải khai báo ở cả `src/index.html` và danh sách trong `tools/build.js`.

## Một hiệu ứng

Chép một mục có sẵn gần giống rồi sửa. Các trường:

- `id`, `n` (tên, không được trùng tên file sau khi bỏ dấu), `tags`, `c` (2 màu), `D` (giây một vòng), `d` (mô tả), `ln` (giải thích cách loop).
- `nat`: có loop gốc khít tuyệt đối không. `alpha`: đã trong suốt sẵn. `full`: phủ kín khung, không cần khử đen. `pre`: giây chạy đà cho hạt.
- `txt`: có chữ. `art`: nhận layer người dùng đang chọn làm hình gốc (`FX.art`). `mau`: có sẵn hình mẫu, chỉ dùng chữ khi người dùng chọn. `noimg`: chỉ chạy với chữ (Saber Text). `hit`: cú nổ bắt đầu ngay frame đầu, không tính là giật.
- `gold`: chữ vàng dập nổi, `'logo'` = chữ. `say`: chữ mặc định của riêng hiệu ứng.
- `need`: plugin bắt buộc, `alt`: id hiệu ứng thay thế bằng đồ có sẵn.
- `st`: các bước dựng, khớp với `ST(n, màu)` trong shader.
- `g`: thân hàm GLSL `vec3 fx(vec2 p)`. `ae(c, L)`: dựng thật trong AE, viết ES3.

Preview và bản AE phải trông giống nhau và nhận cùng thông số `sp`, `sc`, `am`, `sd`, màu 1, màu 2.

## Thời gian

- Mặc định 15 fps. `D` luôn tròn frame, ít nhất 5 frame; giao diện gọi là "Thời gian", nhập bằng frame hoặc kéo thanh.
- Preview chạy theo đồng hồ thật và nhảy đúng nhịp fps đã chọn. Máy yếu thì bỏ frame chứ không chạy chậm lại, nên tốc độ luôn giống AE.
- Bật `preserveNestedFrameRate` khi chèn vào comp khác fps. Thông số nào đếm bằng frame (CC Wide Time) phải nhân theo `L.fps`.

- Phím cách là dừng / chạy ở mọi trang, trừ lúc đang gõ chữ.

## Thay chữ, thay hình

- Mọi hiệu ứng có `txt` nhận cả chữ lẫn hình. Settings: `src` (`text`, `img`, rỗng = mặc định), `img` (hình đã cắt viền trống, tối đa 1200px, chỉ nằm trong trang).
- Shader lấy nội dung qua `pic(p)` và `own(p, màu)`. Bên AE dùng `FX.text(c, chữ, cỡ, màu, keep)`: có hình thì nó trả layer hình, `keep` = giữ màu gốc của hình, không thì tô một màu. Cỡ nội dung lấy bằng `FX.box(layer, L)`, đang dùng hình thì `FX.pic` khác null.
- File `.jsx` gói hình dạng base64, `FX.unpack` bung ra thư mục "AE FX hinh" cạnh project. AE chặn script ghi file thì hỏi chọn hình.

## Bài học khi test AE thật

- Saber và Trapcode có nhiều tham số trùng tên hiển thị, nên `FX.plug` ghi bằng 4 số cuối của matchName.
- Levels (`ADBE Easy Levels2`) nhận thang 0–1, đừng dùng `FX.pct`. Sai là hình đen thui mà không báo lỗi.
- Fractal Type 5 kèm Turbulent Displace bị nứt đen, khói và sương dùng Type 1.
- Tritone đặt thẳng lên hạt có alpha chỉ ra một màu: lót nền đen rồi tô bằng Adjustment Layer. Displace thì đặt trên layer hạt, đặt ở Adjustment sẽ lòi viền mép khung.
- Expression JavaScript không nhân được mảng với số (`[1,1]*x` ra NaN), viết từng thành phần.
- Light sweep đúng kiểu người dùng hay làm: vệt trắng cứng, nghiêng, không blur, không glow, blend Normal, bị chính hình bẻ gãy bằng Displacement Map (Red đẩy ngang, Green đẩy dọc), rồi cắt theo alpha của hình. Dùng `FX.sweep` và `swp()`.
- ExtendScript hiểu `a ? b : c ? d : e` thành `(a ? b : c) ? d : e`, phải thêm ngoặc cho vế sau. Nối chuỗi với mảng (`"[" + L.c1 + "]"`) thì báo lỗi, dùng `.join(",")`. `npm test` bắt được cả hai.
- Layer có transform mà gắn Set Matte thì lệch: gói phần chuyển động vào precomp rồi mới cắt mask.
- Glow đặt ở Adjustment Layer trên hình cam hoặc kem thì cháy ra vàng trắng. Muốn quầng đúng màu thì nhân bản hình, tô màu 1, blur, blend Add.
- `npm test` chỉ chạy trên AE giả lập: bắt lỗi cú pháp, expression và giá trị sai, không biết hình render ra sao. Máy không có AE thì nói rõ là chưa thử trong AE thật.
- Máy có AE thì đối chiếu thêm tên tham số: `node tools/test.js acorn "<thư mục Support Files của AE>"`.
