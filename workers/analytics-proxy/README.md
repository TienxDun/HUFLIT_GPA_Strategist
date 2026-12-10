# HUFLIT Analytics Proxy (Cloudflare Worker)

Worker trung gian nhẹ tổng hợp số liệu truy cập từ **GoatCounter** (lịch sử đầy đủ từ `08/12/2025` theo ngày/tuần/tháng/năm và theo giờ, múi giờ `Asia/Ho_Chi_Minh`) với edge cache 5 phút.

## Triển khai bằng Wrangler CLI

```bash
cd workers/analytics-proxy
npx wrangler login
npx wrangler deploy
```

## Kết nối với Frontend

1. Trong `UI_enhanced/.env.local` (hoặc Repository Variables trên GitHub Actions), cấu hình:
   ```env
   NEXT_PUBLIC_ANALYTICS_PROXY_URL=https://huflit-analytics-proxy.<ten-subdomain>.workers.dev
   ```
2. Kiểm tra nhanh sau khi deploy:
   - Health check: `https://<worker-url>/health` → `{"ok":true}`
   - Summary JSON: `https://<worker-url>/summary`
