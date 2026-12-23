# AE FX

Thư viện 40 hiệu ứng After Effects cho game slot: https://danh1512.github.io/ae-fx/

Xem trực tiếp trên web, chỉnh thông số, thay chữ hoặc thay hình của mình, rồi tải file `.jsx`. Thời gian tính theo frame, mặc định 15 fps, chạy đúng nhịp trong AE. Trang Trộn hiệu ứng cho kéo thả nhiều hiệu ứng từ thư viện thành một file. Trong AE: File > Scripts > Run Script File.
Tải cả repo về thì mở `index.html` là dùng được, không cần cài gì.

- `jsx/`: file sẵn cho 40 hiệu ứng và panel `AE_FX_Library.jsx`.
- 12 hiệu ứng có tag "Cần plugin ngoài" dùng Saber hoặc Trapcode. Còn lại chỉ dùng effect có sẵn.
- `src/`: mã nguồn. `index.html` và `jsx/` được dựng ra từ đây, đừng sửa tay.

## Sửa và cập nhật web

```
npm install
npm run build
npm test
git add -A
git commit -m "Thêm hiệu ứng"
git push
```

Đẩy lên nhánh `main` là web tự cập nhật sau khoảng 1-2 phút. Ghi chú kỹ thuật nằm ở `CLAUDE.md`.
