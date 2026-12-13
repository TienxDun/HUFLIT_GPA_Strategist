# Hướng dẫn nâng cấp Google Apps Script API v2 cho tính năng Admin phản hồi Góp ý

Tài liệu này tích hợp tính năng **Góp ý & Admin phản hồi** trực tiếp vào **Google Apps Script API v2** dùng chung cho toàn bộ hệ thống (`news`, `fanpages`, `feedback`), không làm ảnh hưởng đến các tính năng Tin tức / Fanpage đang chạy.

---

## Các bước cài đặt (4 bước)

1. **Tạo tab `feedback` trong Google Sheet API v2:**
   - Mở file Google Sheet đang gắn với Apps Script API v2 (`news`, `fanpages`).
   - Tạo thêm một tab mới đặt tên chính xác là **`feedback`**.
   - Ở **Dòng 1 (Header)**, điền đúng tên các cột sau (cột A bắt buộc là `id`):
     `id` | `name` | `type` | `content` | `timestamp` | `reply` | `reply_at`
   - *(Nếu bạn copy dữ liệu góp ý cũ từ Sheet cũ sang tab `feedback` này, hãy điền cho mỗi dòng cũ một `id` duy nhất ở cột A, ví dụ `fb_old_1`, `fb_old_2`... để API đọc và phản hồi được).*
2. **Cập nhật `Code.gs`:**
   - Mở **Tiện ích mở rộng (Extensions)** → **Apps Script**.
   - Thay thế bằng đoạn mã API v2 đã mở rộng bên dưới và bấm **Lưu (Ctrl+S)**.
3. **Thêm `ADMIN_KEY` vào Script Properties:**
   - Vào **Cài đặt dự án (Project Settings)** (biểu tượng bánh răng bên trái).
   - Tại mục **Thuộc tính tập lệnh (Script Properties)** → **Thêm thuộc tính tập lệnh**.
   - **Thuộc tính:** `ADMIN_KEY` — **Giá trị:** Mật khẩu Admin riêng của bạn → **Lưu**.
4. **Triển khai bản mới:**
   - Bấm **Triển khai (Deploy)** → **Quản lý các lượt triển khai (Manage deployments)** → icon **Chỉnh sửa**.
   - Ở mục **Phiên bản**, chọn **Phiên bản mới (New version)** → bấm **Triển khai (Deploy)** (giữ nguyên quyền truy cập **Bất kỳ ai / Anyone**).

---

## Mã nguồn `Code.gs` (API v2 đã tích hợp `verify_admin` & `reply`)

```javascript
// ── Google Apps Script API v2 cho HUFLIT GPA Strategist ────────────────────────

// Xử lý yêu cầu GET: Hỗ trợ gom nhóm dữ liệu (sheet=all) và CORS
function doGet(e) {
  try {
    var sheetName = e.parameter.sheet;
    if (!sheetName) {
      return getCorsResponse({ success: false, error: "Missing sheet parameter" }, "json");
    }

    var doc = SpreadsheetApp.getActiveSpreadsheet();

    // Tối ưu hóa: Trả về cả hai bảng trong 1 request duy nhất nếu gọi sheet=all
    if (sheetName === "all") {
      var newsData = getSheetData(doc, "news");
      var fanpagesData = getSheetData(doc, "fanpages");
      return getCorsResponse({ success: true, news: newsData, fanpages: fanpagesData }, "json");
    }

    var data = getSheetData(doc, sheetName);
    return getCorsResponse(data, "json");
  } catch (err) {
    return getCorsResponse({ success: false, error: err.toString() }, "json");
  }
}

// Đọc dữ liệu từ Sheet và tự động map theo cột tiêu đề
function getSheetData(doc, sheetName) {
  var sheet = doc.getSheetByName(sheetName);
  if (!sheet) return [];

  var range = sheet.getDataRange();
  var values = range.getValues();
  if (values.length <= 1) return []; // Chỉ có dòng tiêu đề hoặc rỗng

  var headers = values[0].map(function (h) { return h.toString().trim(); });
  var records = [];

  for (var i = 1; i < values.length; i++) {
    var row = values[i];
    if (!row[0]) continue; // Bỏ qua dòng trống không có id

    var record = {};
    for (var j = 0; j < headers.length; j++) {
      record[headers[j]] = row[j];
    }
    records.push(record);
  }
  return records;
}

// Kiểm tra mã Admin lưu trong Script Properties (ADMIN_KEY)
function isValidAdminKey(providedKey) {
  var expectedKey = PropertiesService.getScriptProperties().getProperty("ADMIN_KEY");
  if (!expectedKey) {
    return { ok: false, error: "ADMIN_KEY chưa được cấu hình trong Script Properties." };
  }
  if (!providedKey || providedKey.toString() !== expectedKey.toString()) {
    return { ok: false, error: "Mã Admin không chính xác." };
  }
  return { ok: true };
}

// Tự động bổ sung cột còn thiếu (ví dụ reply, reply_at) ở dòng tiêu đề
function ensureColumns(sheet, requiredHeaders) {
  var lastCol = sheet.getLastColumn();
  if (lastCol === 0) {
    sheet.getRange(1, 1, 1, requiredHeaders.length).setValues([requiredHeaders]);
    return requiredHeaders;
  }

  var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(function (h) {
    return h.toString().trim();
  });

  for (var i = 0; i < requiredHeaders.length; i++) {
    var colName = requiredHeaders[i];
    if (headers.indexOf(colName) === -1) {
      lastCol += 1;
      sheet.getRange(1, lastCol).setValue(colName);
      headers.push(colName);
    }
  }
  return headers;
}

// Xử lý yêu cầu POST: Ghi dữ liệu trực tiếp và phản hồi kết quả về Client kèm CORS
function doPost(e) {
  try {
    var params = JSON.parse(e.postData.contents);
    var action = params.action;

    // Xác thực chế độ Admin (không cần sheet/id)
    if (action === "verify_admin") {
      var auth = isValidAdminKey(params.adminKey);
      if (!auth.ok) {
        return getCorsResponse({ success: false, error: auth.error }, "json");
      }
      return getCorsResponse({ success: true }, "json");
    }

    var sheetName = params.sheet;
    var id = params.id;

    if (!sheetName || !action || !id) {
      return getCorsResponse({ success: false, error: "Missing sheet, action, or id parameters" }, "json");
    }

    var doc = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = doc.getSheetByName(sheetName);
    if (!sheet) {
      return getCorsResponse({ success: false, error: "Sheet not found: " + sheetName }, "json");
    }

    if (action === "create") {
      createRow(sheet, params);
      return getCorsResponse({ success: true, data: params }, "json");
    }

    // Tìm kiếm vị trí dòng dựa theo ID
    var range = sheet.getDataRange();
    var values = range.getValues();
    var headers = values[0].map(function (h) { return h.toString().trim(); });
    var colIdIndex = headers.indexOf("id");

    if (colIdIndex === -1) {
      return getCorsResponse({ success: false, error: "'id' column not found in sheet: " + sheetName }, "json");
    }

    var rowIndex = -1;
    for (var i = 1; i < values.length; i++) {
      if (values[i][colIdIndex].toString() === id.toString()) {
        rowIndex = i + 1; // getRange sử dụng index xuất phát từ 1
        break;
      }
    }

    if (rowIndex === -1) {
      return getCorsResponse({ success: false, error: "Record with ID " + id + " not found" }, "json");
    }

    if (action === "reply") {
      var replyAuth = isValidAdminKey(params.adminKey);
      if (!replyAuth.ok) {
        return getCorsResponse({ success: false, error: replyAuth.error }, "json");
      }

      headers = ensureColumns(sheet, ["reply", "reply_at"]);
      var replyText = (params.reply || "").toString().trim();
      var replyAt = replyText
        ? Utilities.formatDate(new Date(), "Asia/Ho_Chi_Minh", "HH:mm dd/MM/yyyy")
        : "";

      updateRow(sheet, rowIndex, headers, {
        reply: replyText,
        reply_at: replyAt,
      });

      return getCorsResponse({
        success: true,
        reply: replyText,
        reply_at: replyAt,
      }, "json");
    }

    if (action === "update") {
      updateRow(sheet, rowIndex, headers, params);
      return getCorsResponse({ success: true, data: params }, "json");
    } else if (action === "delete") {
      sheet.deleteRow(rowIndex);
      return getCorsResponse({ success: true, id: id }, "json");
    }

    return getCorsResponse({ success: false, error: "Invalid action: " + action }, "json");
  } catch (err) {
    return getCorsResponse({ success: false, error: err.toString() }, "json");
  }
}

// Thêm dòng mới dựa trên header cột
function createRow(sheet, params) {
  var range = sheet.getDataRange();
  var headers = range.getValues()[0].map(function (h) { return h.toString().trim(); });
  var newRow = [];

  for (var i = 0; i < headers.length; i++) {
    var key = headers[i];
    newRow.push(params[key] !== undefined ? params[key] : "");
  }
  sheet.appendRow(newRow);
}

// Cập nhật các cột có sự thay đổi
function updateRow(sheet, rowIndex, headers, params) {
  for (var i = 0; i < headers.length; i++) {
    var key = headers[i];
    if (params[key] !== undefined && key !== "id") {
      sheet.getRange(rowIndex, i + 1).setValue(params[key]);
    }
  }
}

// Cấu hình phản hồi JSON/Text chuẩn (Google Apps Script tự động thêm CORS header khi chuyển hướng)
function getCorsResponse(content, type) {
  if (type === "json") {
    return ContentService.createTextOutput(JSON.stringify(content))
      .setMimeType(ContentService.MimeType.JSON);
  } else {
    return ContentService.createTextOutput(content)
      .setMimeType(ContentService.MimeType.TEXT);
  }
}
```
