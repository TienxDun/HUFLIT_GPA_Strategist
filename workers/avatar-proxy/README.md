# HUFLIT Avatar Proxy (Cloudflare Worker)

Worker trung gian nhẹ dùng để tải ảnh đại diện công khai cho các Fanpage/website trong mục **Kênh thông tin HUFLIT**, giúp tránh bị trình duyệt (Edge Tracking Prevention, Brave, AdBlock...) chặn khi gọi trực tiếp `graph.facebook.com`, đồng thời xử lý luôn link rút gọn `facebook.com/share/...`.

## Cách 1: Deploy nhanh trực tiếp trên Cloudflare Dashboard (khuyên dùng)

1. Đăng nhập [Cloudflare Dashboard](https://dash.cloudflare.com) → chọn **Workers & Pages** → **Create** → **Create Worker**.
2. Đặt tên (ví dụ `huflit-avatar-proxy`) → bấm **Deploy**.
3. Chọn **Edit code**, xóa code mẫu và dán toàn bộ nội dung file [`src/index.js`](./src/index.js) vào → bấm **Deploy**.
4. Sao chép URL Worker (dạng `https://huflit-avatar-proxy.<ten-subdomain>.workers.dev`).

## Cách 2: Deploy bằng Wrangler CLI

```bash
cd workers/avatar-proxy
npx wrangler login
npx wrangler deploy
```

## Kết nối với Frontend & Bản build Android

1. Tạo hoặc cập nhật file `UI_enhanced/.env.local` (khi chạy local / build):
   ```env
   NEXT_PUBLIC_AVATAR_PROXY_URL=https://huflit-avatar-proxy.<ten-subdomain>.workers.dev
   ```
2. Nếu deploy lên **Vercel / Cloudflare Pages / GitHub Actions**, thêm biến môi trường `NEXT_PUBLIC_AVATAR_PROXY_URL` tương ứng vào phần Environment Variables / Repository Variables trước khi build.
3. Với **bản Android CH Play (`.aab`)**, đảm bảo `NEXT_PUBLIC_AVATAR_PROXY_URL` đã có trong `.env.local` (hoặc `.env.production`) trước khi chạy `npm run android:bundle`.

## Kiểm tra nhanh sau khi deploy

- Health check: `https://<worker-url>/health` → trả về `{"ok":true}`.
- Test ảnh Fanpage: `https://<worker-url>/?url=https://www.facebook.com/ICC.HUFLIT` → trả về ảnh JPEG.
