# Google Apps Script API v3 cho Góp ý + Quản trị (auth server-side)

Bản này thay đổi **mô hình quyền**: web app vẫn mở công khai (`Anyone`) vì người dùng ẩn danh phải đọc được Tin tức / Fanpage và gửi Góp ý kèm ảnh, nhưng **server bây giờ tự kiểm tra mã Admin**. Trước đây `update` / `delete` không hề check key, còn mật khẩu `adminne` lại nằm_hardcode trong mã nguồn client → ai cũng sửa/xóa được dữ liệu.

## Ai được làm gì (sau khi deploy bản này)

| Hành động | Ẩn danh | Cần `ADMIN_KEY` |
| --- | --- | --- |
| `GET sheet=news / fanpages / feedback / all` | ✅ | — |
| Gửi góp ý (`create` vào tab `feedback`) | ✅ | — |
| Tải ảnh đính kèm (`upload_feedback_image`) | ✅ | — |
| Tải ảnh phản hồi (`upload_reply_image`) | ❌ | ✅ |
| Đăng / sửa / xóa **Tin tức** | ❌ | ✅ |
| Đăng / sửa / xóa **Fanpage** | ❌ | ✅ |
| Phản hồi / xóa phản hồi góp ý (`reply`, kèm `reply_images`) | ❌ | ✅ |
| Xóa góp ý (`delete` tab `feedback`, kèm dọn ảnh Drive) | ❌ | ✅ |
| Ghi vào sheet lạ / cột lạ | ❌ | ❌ (chặn hẳn) |

Giới hạn cứng phía server:

- `content` 10–2000 ký tự, `name` ≤ 60 ký tự, `type` thuộc allowlist, `timestamp` server tự sinh.
- Tối đa **3 ảnh** mỗi góp ý và **3 ảnh** mỗi phản hồi, **ảnh phải là JPEG/PNG/WebP thật** (kiểm tra magic bytes), mỗi file ≤ 1.5MB.
- Chỉ đúng các cột đã khai báo trong `SHEETS` được ghi → không ai bơm cột rác vào header nữa.
- Chống spam: quá 5 dòng góp ý trong 60 giây thì từ chối.
- Xóa dòng góp ý sẽ **chuyển ảnh góp ý + ảnh phản hồi sang Thùng rác Drive**; khi sửa/xóa phản hồi, ảnh phản hồi bỏ ra cũng được dọn.

---

## Các bước cài đặt (3 bước)

1. **Cập nhật `Code.gs`:** mở Google Sheet đang gắn Apps Script → **Tiện ích mở rộng (Extensions)** → **Apps Script** → thay toàn bộ bằng mã nguồn bên dưới → **Lưu (Ctrl+S)**.
2. **Kiểm tra `ADMIN_KEY`:** **Cài đặt dự án → Hiển thị cài đặt nâng cao → Thuộc tính kịch bản (Script Properties)** phải có khóa `ADMIN_KEY`. **Đổi sang chuỗi ngẫu nhiên ≥ 24 ký tự** nếu bạn đang dùng `adminne` (mật khẩu đó đã nằm trong repo public, coi như đã lộ).
3. **Triển khai bản mới (bắt buộc):** **Triển khai** → **Quản lý các lượt triển khai** → icon **Chỉnh sửa** → **Phiên bản mới (New version)** → **Triển khai**, giữ quyền truy cập **Bất kỳ ai / Anyone**.

> **Thứ tự publish:** deploy Apps Script **trước**, rồi mới publish web. Nếu làm ngược lại, nút sửa/xóa Tin tức & Fanpage trên site đang chạy sẽ báo lỗi "Thiếu mã Admin" cho tới khi bạn deploy script.

**Đã cấu hình sẵn từ trước thì giữ nguyên:** tab `feedback` (cột `images`, `reply_images` sẽ tự thêm khi cần), quyền Drive, thư mục **GPA Feedback Images**.

---

## Mã nguồn `Code.gs` (API v3)

```javascript
// Google Apps Script API v3 cho HUFLIT GPA Strategist
// - Ẩn danh: đọc dữ liệu, gửi góp ý và tải ảnh đính kèm.
// - Cần ADMIN_KEY: đăng/sửa/xóa tin tức, kênh thông tin, tải ảnh phản hồi, phản hồi và xóa góp ý.

const TIMEZONE = "Asia/Ho_Chi_Minh";
const FEEDBACK_SHEET = "feedback";
const FEEDBACK_IMAGE_FOLDER_NAME = "GPA Feedback Images";
const FEEDBACK_IMAGE_MAX_BYTES = 1500 * 1024;
// 1.5MB khi mã hóa base64 ~= 2.05MB; chặn theo độ dài chuỗi trước khi decode để tiết kiệm RAM.
const FEEDBACK_IMAGE_MAX_CHARS = 2100000;
const FEEDBACK_IMAGE_MAX_COUNT = 3;
const FEEDBACK_TYPES = ["feature_request", "bug_report", "improvement", "other", "news", "fanpage"];
const SPAM_WINDOW_MS = 60 * 1000;
const SPAM_MAX_IN_WINDOW = 5;

// Whitelist sheet và các cột được phép ghi; cột ngoài danh sách bị bỏ qua.
const SHEETS = {
  news: ["id", "title", "description", "facebook_url", "thumbnail_url", "category", "status", "created_at"],
  fanpages: ["id", "name", "url", "category", "description", "status", "created_at"],
  feedback: ["id", "name", "type", "content", "timestamp", "reply", "reply_at", "images", "reply_images"]
};

// --- READ --------------------------------------------------------------------

function doGet(e) {
  try {
    const sheetName = toText(e && e.parameter ? e.parameter.sheet : "");
    if (!sheetName) return fail("Missing sheet parameter");

    const doc = SpreadsheetApp.getActiveSpreadsheet();

    if (sheetName === "all") {
      return ok({
        success: true,
        news: getSheetData(doc, "news"),
        fanpages: getSheetData(doc, "fanpages")
      });
    }

    if (!isAllowedSheet(sheetName)) return fail(`Sheet not allowed: ${sheetName}`);
    return ok(getSheetData(doc, sheetName));
  } catch (err) {
    return fail(err.toString());
  }
}

function getSheetData(doc, sheetName) {
  const sheet = doc.getSheetByName(sheetName);
  if (!sheet) return [];

  const values = sheet.getDataRange().getValues();
  if (values.length <= 1) return [];

  const headers = values[0].map(toText);
  const records = [];

  for (let i = 1; i < values.length; i++) {
    if (!values[i][0]) continue;
    const record = {};
    for (let j = 0; j < headers.length; j++) {
      record[headers[j]] = values[i][j];
    }
    records.push(record);
  }
  return records;
}

// --- WRITE (router) ----------------------------------------------------------

function doPost(e) {
  try {
    const params = parseBody(e);
    const action = toText(params.action);

    if (action === "verify_admin") {
      const auth = isValidAdminKey(params.adminKey);
      return auth.ok ? ok({ success: true }) : fail(auth.error);
    }

    // Tải ảnh góp ý là luồng ẩn danh duy nhất được ghi vào Drive.
    if (action === "upload_feedback_image") return toResponse(handleUpload(params, "feedback"));

    if (action === "upload_reply_image") {
      const admin = isValidAdminKey(params.adminKey);
      if (!admin.ok) return fail(admin.error);
      return toResponse(handleUpload(params, "reply"));
    }

    const sheetName = toText(params.sheet);
    if (!isAllowedSheet(sheetName)) return fail(`Sheet not allowed: ${toText(sheetName)}`);

    // Góp ý: ẩn danh được tạo mới, chỉ ghi đúng các cột trong allowlist.
    if (action === "create" && sheetName === FEEDBACK_SHEET) {
      return toResponse(handleCreateFeedback(params));
    }

    // Mọi thao tác còn lại đều phải có mã Admin.
    const admin = isValidAdminKey(params.adminKey);
    if (!admin.ok) return fail(admin.error);

    if (action === "create") return toResponse(handleCreateRecord(sheetName, params));
    if (action === "reply") return toResponse(handleReply(sheetName, params));
    if (action === "update") return toResponse(handleUpdate(sheetName, params));
    if (action === "delete") return toResponse(handleDelete(sheetName, params));

    return fail(`Invalid action: ${action}`);
  } catch (err) {
    return fail(err.toString());
  }
}

function parseBody(e) {
  const raw = e && e.postData && e.postData.contents ? e.postData.contents : "";
  if (!raw) return {};
  return JSON.parse(raw);
}

function isValidAdminKey(providedKey) {
  const expectedKey = PropertiesService.getScriptProperties().getProperty("ADMIN_KEY");
  if (!expectedKey) {
    return { ok: false, error: "ADMIN_KEY chưa được cấu hình trong Script Properties." };
  }
  if (!providedKey || toText(providedKey) !== toText(expectedKey)) {
    return { ok: false, error: "Mã Admin không chính xác." };
  }
  return { ok: true };
}

// --- GÓP Ý (ẩn danh) ---------------------------------------------------------

function handleCreateFeedback(params) {
  const id = toText(params.id);
  if (!/^fb_[A-Za-z0-9_]{4,60}$/.test(id)) {
    return { success: false, error: "ID góp ý không hợp lệ." };
  }

  const content = clamp(params.content, 2000);
  if (content.length < 10) {
    return { success: false, error: "Nội dung góp ý phải có ít nhất 10 ký tự." };
  }

  const requestedType = toText(params.type);
  const type = FEEDBACK_TYPES.includes(requestedType) ? requestedType : "other";
  const imageIds = normalizeImageIds(params.images);
  if (imageIds.length > FEEDBACK_IMAGE_MAX_COUNT) {
    return { success: false, error: `Tối đa ${FEEDBACK_IMAGE_MAX_COUNT} ảnh đính kèm.` };
  }

  const sheet = openSheet(FEEDBACK_SHEET);
  if (!sheet) return { success: false, error: "Không tìm thấy tab feedback." };
  if (findRowIndex(sheet, id) !== -1) {
    return { success: false, error: "Góp ý này đã được ghi." };
  }
  if (isFlooding(sheet, id)) {
    return { success: false, error: "Bạn gửi quá nhanh, vui lòng thử lại sau ít phút." };
  }

  const headers = ensureColumns(sheet, SHEETS.feedback);
  writeNewRow(sheet, headers, {
    id,
    name: clamp(params.name, 60) || "Ẩn danh",
    type,
    content,
    timestamp: nowLabel(),
    reply: "",
    reply_at: "",
    images: imageIds.join(",")
  });

  return { success: true, id };
}

// ID góp ý mang mốc thời gian gửi (fb_<epochMs>_<ngẫu nhiên>) -> dùng để chống spam.
function isFlooding(sheet, newId) {
  const newTs = idTimestamp(newId);
  if (!newTs) return false;
  if (Math.abs(Date.now() - newTs) > 15 * 60 * 1000) return true;

  let count = 0;
  const values = sheet.getDataRange().getValues();
  for (let i = values.length - 1; i >= 1 && count < 12; i--) {
    const ts = idTimestamp(toText(values[i][0]));
    if (ts && Math.abs(newTs - ts) < SPAM_WINDOW_MS) count++;
    if (count >= SPAM_MAX_IN_WINDOW) return true;
  }
  return false;
}

function idTimestamp(id) {
  const match = id.match(/^fb_(\d{13})_/);
  return match ? parseInt(match[1], 10) : 0;
}

function normalizeImageIds(value) {
  const parts = toText(value).split(",");
  const result = [];
  for (let i = 0; i < parts.length && result.length < FEEDBACK_IMAGE_MAX_COUNT; i++) {
    const fileId = parts[i].replace(/\s/g, "");
    if (/^[A-Za-z0-9_-]{20,80}$/.test(fileId) && !result.includes(fileId)) {
      result.push(fileId);
    }
  }
  return result;
}

// --- ẢNH ĐÍNH KÈM ------------------------------------------------------------

function handleUpload(params, kind) {
  const safeId = sanitizeFeedbackId(params.id);
  if (!safeId) return { success: false, error: "Missing id for image upload" };

  const index = parseInt(params.index, 10);
  if (!(index >= 0) || index >= FEEDBACK_IMAGE_MAX_COUNT) {
    return { success: false, error: `Chỉ nhận tối đa ${FEEDBACK_IMAGE_MAX_COUNT} ảnh.` };
  }

  const base64 = toText(params.imageBase64).replace(/\s/g, "");
  if (!base64) return { success: false, error: "Thiếu dữ liệu ảnh." };
  if (base64.length > FEEDBACK_IMAGE_MAX_CHARS) {
    return { success: false, error: "Ảnh vượt quá 1.5MB sau khi nén." };
  }

  let bytes;
  try {
    bytes = Utilities.base64Decode(base64);
  } catch (err) {
    return { success: false, error: "Dữ liệu ảnh không hợp lệ." };
  }
  if (bytes.length === 0 || bytes.length > FEEDBACK_IMAGE_MAX_BYTES) {
    return { success: false, error: "Ảnh rỗng hoặc vượt quá 1.5MB." };
  }

  // Không tin mimeType do client khai báo: kiểm tra chữ ký tệp thật.
  const detectedMime = detectImageMime(bytes);
  if (!detectedMime) return { success: false, error: "Tệp không phải ảnh JPG, PNG hoặc WebP." };

  const folder = getFeedbackImageFolder();
  // Ảnh phản hồi có tên riêng theo thời điểm để Admin thay ảnh nhiều lần không bị trùng.
  const fileName =
    kind === "reply"
      ? `reply_${safeId}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}_${index}`
      : `feedback_${safeId}_${index}`;

  // Mỗi cặp (id, index) chỉ được tải lên một lần.
  if (folder.getFilesByName(fileName).hasNext()) {
    return { success: false, error: "Ảnh này đã được tải lên." };
  }

  const file = folder.createFile(Utilities.newBlob(bytes, detectedMime, fileName));
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  return { success: true, fileId: file.getId() };
}

function detectImageMime(bytes) {
  if (bytes.length < 12) return "";

  // base64Decode trả mảng byte có dấu (0xFF -> -1) nên phải & 0xff trước khi so sánh.
  const b = (i) => bytes[i] & 0xff;
  const startsWith = (signature) => signature.every((value, i) => b(i) === value);

  if (startsWith([0xff, 0xd8, 0xff])) return "image/jpeg";
  if (startsWith([0x89, 0x50, 0x4e, 0x47])) return "image/png";
  if (
    startsWith([0x52, 0x49, 0x46, 0x46]) &&
    b(8) === 0x57 && b(9) === 0x45 && b(10) === 0x42 && b(11) === 0x50
  ) {
    return "image/webp";
  }
  return "";
}

function getFeedbackImageFolder() {
  const props = PropertiesService.getScriptProperties();
  const folderId = props.getProperty("FEEDBACK_IMAGE_FOLDER");
  if (folderId) {
    try {
      return DriveApp.getFolderById(folderId);
    } catch (err) {
      // Thư mục đã bị xóa tay -> tạo lại bên dưới.
    }
  }

  const existing = DriveApp.getFoldersByName(FEEDBACK_IMAGE_FOLDER_NAME);
  const folder = existing.hasNext()
    ? existing.next()
    : DriveApp.createFolder(FEEDBACK_IMAGE_FOLDER_NAME);

  folder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  props.setProperty("FEEDBACK_IMAGE_FOLDER", folder.getId());
  return folder;
}

function trashFeedbackImages(feedbackId) {
  const safeId = sanitizeFeedbackId(feedbackId);
  if (!safeId) return 0;

  const folderId = PropertiesService.getScriptProperties().getProperty("FEEDBACK_IMAGE_FOLDER");
  if (!folderId) return 0;

  let folder;
  try {
    folder = DriveApp.getFolderById(folderId);
  } catch (err) {
    return 0;
  }

  const prefixes = [`feedback_${safeId}_`, `reply_${safeId}_`];
  let removed = 0;
  const files = folder.getFiles();
  while (files.hasNext()) {
    const file = files.next();
    if (prefixes.some((prefix) => file.getName().startsWith(prefix))) {
      file.setTrashed(true);
      removed++;
    }
  }
  return removed;
}

function trashFilesById(fileIds) {
  let removed = 0;
  for (const fileId of fileIds) {
    try {
      DriveApp.getFileById(fileId).setTrashed(true);
      removed++;
    } catch (err) {
      // Ảnh đã bị xóa tay hoặc không còn tồn tại.
    }
  }
  return removed;
}

function sanitizeFeedbackId(value) {
  return toText(value).replace(/[^A-Za-z0-9_-]/g, "").slice(0, 60);
}

// --- CRUD CÓ XÁC THỰC --------------------------------------------------------

function handleCreateRecord(sheetName, params) {
  const sheet = openSheet(sheetName);
  if (!sheet) return { success: false, error: `Sheet not found: ${sheetName}` };

  const id = clamp(params.id, 120);
  if (!id) return { success: false, error: "Missing id" };
  if (findRowIndex(sheet, id) !== -1) {
    return { success: false, error: `ID đã tồn tại: ${id}` };
  }

  const allowed = SHEETS[sheetName];
  const headers = ensureColumns(sheet, allowed);
  const record = {};
  for (const key of headers) {
    if (key === "id") {
      record[key] = id;
    } else if (key === "created_at" && params.created_at === undefined) {
      record[key] = nowLabel();
    } else {
      record[key] = pickAllowed(allowed, key, params[key]);
    }
  }
  writeNewRow(sheet, headers, record);

  return { success: true, id };
}

function handleUpdate(sheetName, params) {
  const sheet = openSheet(sheetName);
  if (!sheet) return { success: false, error: `Sheet not found: ${sheetName}` };

  const id = clamp(params.id, 120);
  const rowIndex = id ? findRowIndex(sheet, id) : -1;
  if (rowIndex === -1) {
    return { success: false, error: `Record with ID ${id} not found` };
  }

  const allowed = SHEETS[sheetName];
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(toText);
  let changed = 0;

  for (let i = 0; i < headers.length; i++) {
    const key = headers[i];
    if (key === "id" || !allowed.includes(key) || params[key] === undefined) continue;
    sheet.getRange(rowIndex, i + 1).setValue(pickAllowed(allowed, key, params[key]));
    changed++;
  }

  return { success: true, changed };
}

function handleReply(sheetName, params) {
  if (sheetName !== FEEDBACK_SHEET) {
    return { success: false, error: "reply chỉ dùng cho tab feedback" };
  }

  const sheet = openSheet(sheetName);
  if (!sheet) return { success: false, error: `Sheet not found: ${sheetName}` };

  const id = clamp(params.id, 120);
  const rowIndex = id ? findRowIndex(sheet, id) : -1;
  if (rowIndex === -1) {
    return { success: false, error: `Record with ID ${id} not found` };
  }

  const headers = ensureColumns(sheet, ["reply", "reply_at", "reply_images"]);
  const replyText = clamp(params.reply, 2000);
  const replyImages = replyText ? normalizeImageIds(params.reply_images) : [];
  const replyAt = replyText ? nowLabel() : "";

  const rowValues = sheet.getRange(rowIndex, 1, 1, headers.length).getValues()[0];
  const oldReplyImages = normalizeImageIds(rowValues[headers.indexOf("reply_images")]);

  sheet.getRange(rowIndex, headers.indexOf("reply") + 1).setValue(replyText);
  sheet.getRange(rowIndex, headers.indexOf("reply_at") + 1).setValue(replyAt);
  sheet.getRange(rowIndex, headers.indexOf("reply_images") + 1).setValue(replyImages.join(","));
  trashFilesById(oldReplyImages.filter((fileId) => !replyImages.includes(fileId)));

  return {
    success: true,
    reply: replyText,
    reply_at: replyAt,
    reply_images: replyImages.join(",")
  };
}

function handleDelete(sheetName, params) {
  const sheet = openSheet(sheetName);
  if (!sheet) return { success: false, error: `Sheet not found: ${sheetName}` };

  const id = clamp(params.id, 120);
  const rowIndex = id ? findRowIndex(sheet, id) : -1;
  if (rowIndex === -1) {
    return { success: false, error: `Record with ID ${id} not found` };
  }

  // Xóa nội dung thay vì deleteRow: deleteRow bị bỏ qua khi tab đang bật Filter.
  sheet.getRange(rowIndex, 1, 1, Math.max(1, sheet.getLastColumn())).clearContent();
  if (sheetName === FEEDBACK_SHEET) trashFeedbackImages(id);

  return { success: true, id };
}

// --- TIỆN ÍCH ----------------------------------------------------------------

function openSheet(sheetName) {
  return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
}

function isAllowedSheet(sheetName) {
  return Object.prototype.hasOwnProperty.call(SHEETS, sheetName);
}

function writeNewRow(sheet, headers, record) {
  // Ghi thẳng vào dòng kế cuối: appendRow bị bỏ qua khi tab đang bật Filter.
  const row = headers.map((key) =>
    Object.prototype.hasOwnProperty.call(record, key) ? record[key] : ""
  );
  sheet.getRange(sheet.getLastRow() + 1, 1, 1, row.length).setValues([row]);
}

function pickAllowed(allowed, key, value) {
  if (!allowed.includes(key) || value === undefined || value === null) return "";
  if (typeof value === "object") return "";
  return toText(value).slice(0, 2000);
}

function findRowIndex(sheet, id) {
  const values = sheet.getDataRange().getValues();
  if (values.length <= 1) return -1;

  const headers = values[0].map(toText);
  const idColumn = headers.indexOf("id");
  if (idColumn === -1) return -1;

  for (let i = 1; i < values.length; i++) {
    if (toText(values[i][idColumn]) === id) return i + 1;
  }
  return -1;
}

function ensureColumns(sheet, requiredHeaders) {
  const lastCol = sheet.getLastColumn();
  if (lastCol === 0) {
    sheet.getRange(1, 1, 1, requiredHeaders.length).setValues([requiredHeaders]);
    return requiredHeaders.slice();
  }

  const headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(toText);
  let nextCol = lastCol;
  for (const key of requiredHeaders) {
    if (!headers.includes(key)) {
      nextCol += 1;
      sheet.getRange(1, nextCol).setValue(key);
      headers.push(key);
    }
  }
  return headers;
}

function clamp(value, maxChars) {
  const text = toText(value);
  return text.length > maxChars ? text.slice(0, maxChars) : text;
}

function nowLabel() {
  return Utilities.formatDate(new Date(), TIMEZONE, "HH:mm:ss dd/MM/yyyy");
}

function toText(value) {
  return value === null || value === undefined ? "" : value.toString().trim();
}

function ok(content) {
  return jsonResponse(content);
}

function fail(message) {
  return jsonResponse({ success: false, error: message });
}

// Handler trả về object { success, ... }; Apps Script chỉ nhận TextOutput nên bọc lại ở đây.
function toResponse(result) {
  if (!result || typeof result !== "object") return fail("Không có phản hồi từ server.");
  return result.success ? ok(result) : fail(result.error || "Yêu cầu không hợp lệ.");
}

function jsonResponse(content) {
  return ContentService.createTextOutput(JSON.stringify(content))
    .setMimeType(ContentService.MimeType.JSON);
}

// Bấm Run một lần để cấp quyền Drive (không nằm trong API).
function setupFeedbackImageFolder() {
  const folder = getFeedbackImageFolder();
  Logger.log(`Feedback image folder: ${folder.getId()}`);
  return folder.getId();
}
```


---

## Cấp quyền Drive (chỉ làm nếu chưa từng cấp)

Bản v3 vẫn dùng `DriveApp`, nên cần quyền Drive. Trên máy bạn đã cấp rồi (thư mục `GPA Feedback Images` đã tồn tại) — chỉ làm lại nếu bạn tạo project mới.

1. Chọn hàm **`setupFeedbackImageFolder`** ở dropdown trên cùng → **Run (Chạy)**.
2. Popup **Authorization required** → **Xem lại quyền** → nếu gặp màn **Google chưa xác minh ứng dụng này** thì bấm **Nâng cao** → **Đi tới ... (không an toàn)** → **Cho phép**.
3. Log phải in ra `Feedback image folder: <id>`.
4. Nếu ô **Phạm vi (Scopes)** trong Cài đặt dự án đang có sẵn danh sách thì thêm `https://www.googleapis.com/auth/drive` rồi lưu; ô trống thì bỏ qua.

---

## Client phải gửi kèm những gì

| Action | Body |
| --- | --- |
| `verify_admin` | `action`, `adminKey` |
| `create` (feedback) | `sheet`, `action`, `id`, `name`, `type`, `content`, `images` — **không** cần `timestamp` (server tự sinh), **không** gửi `adminKey` |
| `upload_feedback_image` | `sheet`, `action`, `id`, `index` (0–2), `mimeType`, `imageBase64` |
| `upload_reply_image` | `sheet`, `action`, `id`, `index` (0–2), `mimeType`, `imageBase64`, **`adminKey`** |
| `reply` | `sheet`, `action`, `id`, `reply`, `reply_images` (`"id1,id2"`), `adminKey` |
| `delete` (feedback) | `sheet`, `action`, `id`, **`adminKey`** — xóa dòng và chuyển ảnh Drive vào Thùng rác |
| `create` / `update` / `delete` (news, fanpages) | `sheet`, `action`, `id`, các cột allowlist, **`adminKey`** |

Luồng ảnh: client nén bằng canvas (≤1280px, JPEG, mục tiêu ≤300KB) → upload **lần lượt từng ảnh** → nhận `fileId` → gửi `create` với `images = "id1,id2,id3"` (hoặc `reply` với `reply_images`). Một ảnh lỗi thì dừng và báo, không ghi dòng nửa vời.

Phản hồi Admin cũng đính kèm được tối đa 3 ảnh (chọn file hoặc Ctrl+V trong khung phản hồi); xem ảnh dưới nội dung phản hồi trên card.

Phiên bản client hiện tại (từ API v3):

- Mã Admin nhập **một lần** ở `AdminGate` (nút "Quản lý" trong header Kênh thông tin hoặc ổ khóa trong Góp ý) → `verify_admin` xác minh trên server → lưu vào `sessionStorage` (`src/hooks/useAdminSession.ts`), dùng chung cho cả phản hồi góp ý lẫn Tin tức / Kênh thông tin.
- Chưa đăng nhập thì **không còn đường nào** để thêm/sửa/xóa kênh hoặc xóa góp ý: các nút bị ẩn và `adminPost` / `deleteFeedback` chặn ngay ở client trước khi gọi mạng.
- Đã đăng nhập Admin, mỗi thẻ góp ý có nút **Xóa góp ý** (bấm lần 1 để chốt, lần 2 để xóa hẳn) → gọi `delete` tab `feedback` → dòng bị xóa và ảnh đính kèm chuyển vào Thùng rác Drive.
- **Bỏ hẳn cơ chế "mật mã theo bài viết" (PIN)** từng nhúng trong `id` dạng `_pin_<base64>` — id bây giờ chỉ là `news_<ts>_<rand>` / `page_<ts>_<rand>`. Không còn dữ liệu nhạy cảm nào trong id.

---

## Kiểm tra sau khi Deploy

```javascript
// Chạy bằng node ở máy bạn; điền URL + ADMIN_KEY thật
const EP = "https://script.google.com/macros/s/<deployment-id>/exec";
const post = (b) => fetch(EP, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(b) }).then(r => r.text());

// 1. Phải BỊ TỪ CHỐI (trước đây thành công)
await post({ sheet: "news", action: "delete", id: "news_xxx" });           // -> Mã Admin không chính xác
await post({ sheet: "feedback", action: "update", id: "fb_x", reply: "tự đặt" }); // -> Mã Admin không chính xác
await post({ sheet: "users", action: "create", id: "1" });                  // -> Sheet not allowed
// 2. Vẫn PHẢI OK: ẩn danh gửi góp ý
await post({ sheet: "feedback", action: "create", id: "fb_" + Date.now() + "_abcd", name: "Test", type: "other", content: "Kiểm tra API v3 sau khi deploy" });
// 3. OK khi có key
await post({ sheet: "news", action: "delete", id: "<id bản tin test>", adminKey: process.env.ADMIN_KEY });
```

Sau đó mở app: gửi góp ý có ảnh → xem tab `feedback` + Drive; đăng/xóa 1 bản tin test bằng site → phải hỏi mã Admin và báo lỗi nếu sai mã.

## Giới hạn còn lại (biết để dùng đúng)

- Ảnh vẫn **công khai với ai cầm link** — bắt buộc để người ẩn danh xem được. Đừng dặn dò gì thêm ngoài việc nhắc người dùng không gửi ảnh chứa giấy tờ tùy thân.
- `ADMIN_KEY` là secret **duy nhất** cho toàn quyền quản trị: lộ là mất kiểm soát nội dung site. Đổi khi nghi ngờ lộ; đổi xong phải cập nhật Script Properties rồi Deploy lại.
- Apps Script không cho biết IP người gọi, nên chống spam chỉ ở mức "vài dòng/phút", không chặn được người cố tình dùng nhiều id thật.
- Ảnh upload thành công nhưng dòng góp ý không ghi được (rớt mạng) vẫn nằm trên Drive; dọn thủ công trong **GPA Feedback Images** khi cần.
- Site xuất static nên **không có CSP**; đây là điểm nên thêm sau qua header của hosting.
