# AE FX

Thư viện 110 hiệu ứng After Effects: https://danh1512.github.io/ae-fx/

Xem trực tiếp trên web, chỉnh thông số, rồi tải file `.jsx`. Trong AE: File > Scripts > Run Script File.
Tải cả repo về thì mở `index.html` là dùng được, không cần cài gì.

- `jsx/`: file sẵn cho 110 hiệu ứng, 17 bản trộn (`Tron-*.jsx`) và panel `AE_FX_Library.jsx`.
- 17 hiệu ứng có tag "Cần plugin ngoài" dùng Saber hoặc Trapcode. Còn lại chỉ dùng effect có sẵn.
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
