# HuyNews - Trang tin tức Full-stack trên Cloudflare

Frontend HTML/CSS/JS + Backend Cloudflare Worker + Database Cloudflare D1 (SQLite).

## Tính năng
- Trang chủ đọc tin, lọc danh mục, tìm kiếm, phân trang, xem nội dung chi tiết.
- Trang `/admin.html` đăng nhập bằng bí mật `ADMIN_TOKEN`, tạo/sửa/xóa bài viết, lưu nháp hoặc xuất bản.
- Dữ liệu lưu thật trong Cloudflare D1, không dùng localStorage cho bài viết.
- Chưa có bài viết ban đầu; bạn tự đăng bài đầu tiên ở trang quản trị. Không tự động lấy tin từ báo khác.

## Cài đặt
Yêu cầu Node.js và tài khoản Cloudflare.

```bash
npm install
npx wrangler login
npx wrangler d1 create huynews-db
```

Sao chép `database_id` được in ra, thay `REPLACE_WITH_D1_DATABASE_ID` trong `wrangler.jsonc` bằng ID thật. Nếu Wrangler đã tự cập nhật file cấu hình, kiểm tra binding tên `DB`.

```bash
npm run db:remote
npx wrangler secret put ADMIN_TOKEN
npm run deploy
```

Khi nhập secret, sử dụng chuỗi **ngẫu nhiên ít nhất 16 ký tự**, tốt nhất từ 32 ký tự trở lên. Không commit secret lên GitHub.

Mở URL `*.workers.dev` sau deploy, truy cập `/admin.html` để đăng bài.

## Chạy local
```bash
npm run db:local
```

Tạo `.dev.vars` (file bị gitignore):
```text
ADMIN_TOKEN="replace-with-a-long-random-secret"
```

```bash
npm run dev
```

## Đẩy lên GitHub
Tạo repository trống, rồi chạy:
```bash
git init
git add .
git commit -m "Build HuyNews Cloudflare Worker and D1"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/huynews.git
git push -u origin main
```

## Kết nối `huyweb.eu.org`
Chỉ sau khi NIC.eu.org phê duyệt và zone Cloudflare ở trạng thái **Active**:
1. Cloudflare Dashboard > Workers & Pages > Worker `huynews` > Settings > Domains & Routes.
2. Thêm **Custom Domain** là `huyweb.eu.org` nếu zone đủ điều kiện.
3. Chờ Cloudflare xác nhận DNS và chứng chỉ HTTPS. Không tự đổi nameserver khỏi cặp đã đăng ký ở NIC.eu.org.

## Bảo mật / lưu ý
- Admin API yêu cầu header `Authorization: Bearer <ADMIN_TOKEN>`. Đây là mô hình một quản trị viên cho dự án nhỏ, chưa có tài khoản nhiều người, MFA, rate limiting, CSRF/session auth hay nhật ký kiểm toán.
- Không dùng mật khẩu quản trị trùng với mật khẩu tài khoản khác. Nên bổ sung Cloudflare Access và rate limiting trước khi mở rộng.
- Nội dung bài viết được hiển thị dưới dạng text, không render HTML để hạn chế XSS.
- Chưa có tải ảnh, bình luận, RSS hoặc crawler; có thể mở rộng bằng R2/Queues/Cron.
- Lệnh `db:remote` chạy migration trên cơ sở dữ liệu thật. Hãy sao lưu trước khi thay đổi schema ở môi trường sản xuất.

## Tài liệu
- https://developers.cloudflare.com/d1/get-started/
- https://developers.cloudflare.com/workers/static-assets/
- https://developers.cloudflare.com/workers/wrangler/configuration/
## Deployment

Deployed using Cloudflare Workers and D1 Database.
