# Hướng dẫn đóng gói & phát hành lên Google Play (CH Play)

Tài liệu này hướng dẫn từng bước từ việc build file `.aab` ký số trên máy local đến khi hoàn tất hồ sơ trên Google Play Console cho **HUFLIT GPA Strategist** (`com.tienxdun.huflitgpa`).

---

## 1. Yêu cầu môi trường build Android (Lưu ý trên máy hiện tại)

Qua kiểm tra môi trường trên máy:
- **Node.js `v22.13.1` & npm `10.9.2`:** Đã sẵn sàng.
- **Android SDK (`D:\Android\sdk`):** Đã cài sẵn `android-36` cùng build-tools `33.0.1`, `34.0.0`, `35.0.0`, `37.0.0`. File `UI_enhanced/android/local.properties` đã được cấu hình trỏ sẵn về `D:\Android\sdk` (file này được `.gitignore` bỏ qua).
- **JDK cho Gradle:** `JAVA_HOME` hệ thống hiện đang là JDK 25 (`C:\Program Files\Java\jdk-25.0.2`), và JBR mặc định của Android Studio (`D:\Android\Android Studio\jbr`) cũng là `25.0.4`. Gradle `8.14.3` không chạy được với JDK 25 (lỗi `Unsupported class file major version 69`), nên cần dùng **JDK 21 đang có sẵn tại `C:\Users\leuti\.jdks\jbr-21.0.11`**.

### Thiết lập nhanh trong Android Studio
1. Mở project `UI_enhanced/android` trong **Android Studio**.
2. Vào **Settings -> Build, Execution, Deployment -> Build Tools -> Gradle** -> chọn **Gradle JDK** là **`jbr-21.0.11`** (`C:\Users\leuti\.jdks\jbr-21.0.11`).
3. Kiểm tra **SDK Manager** đã chọn đường dẫn `D:\Android\sdk` và có **Android 16 (API 36)** (khớp với `compileSdkVersion = 36` và `targetSdkVersion = 36` trong `UI_enhanced/android/variables.gradle`).

---

## 2. Tạo Upload Keystore & cấu hình ký Release (`.aab`)

> **QUAN TRỌNG:** Không bao giờ commit file `.jks` hoặc `keystore.properties` lên Git (cả hai đã được thêm vào `.gitignore`). Hãy sao lưu file `.jks` và mật khẩu vào nơi an toàn (Google Drive cá nhân / Password Manager). Nếu mất keystore, bạn phải liên hệ Google Play Support để reset upload key.

Chạy lệnh sau trong PowerShell tại thư mục `UI_enhanced/android/app/`:

```powershell
cd UI_enhanced\android\app
keytool -genkey -v -keystore release-upload.jks -keyalg RSA -keysize 2048 -validity 10000 -alias huflit-gpa-upload
```

Sau đó, sao chép file mẫu `UI_enhanced/android/keystore.properties.example` thành `UI_enhanced/android/keystore.properties` và điền thông tin bạn vừa tạo:

```properties
storeFile=release-upload.jks
storePassword=MAT_KHAU_KEYSTORE_CUA_BAN
keyAlias=huflit-gpa-upload
keyPassword=MAT_KHAU_KEY_CUA_BAN
```

> Lưu ý: `storeFile=release-upload.jks` được cấu hình tương đối theo thư mục `UI_enhanced/android/app/` (vì `file(...)` trong `app/build.gradle` resolve từ `android/app/`).

---

## 3. Build file Android App Bundle (`.aab`)

### Cách A: Dùng Android Studio (Dễ nhất trên Windows)
1. Đồng bộ code web mới nhất sang Android:
   ```powershell
   cd UI_enhanced
   npm run cap:sync
   npm run cap:open
   ```
2. Trong Android Studio, chờ Gradle Sync hoàn tất.
3. Chọn **Build -> Generate Signed App Bundle / APK...** -> **Android App Bundle**.
4. Chọn `UI_enhanced/android/app/release-upload.jks` -> chọn build variant `release`.
5. File `.aab` xuất ra nằm tại:
   `UI_enhanced/android/app/release/app-release.aab` (hoặc `build/outputs/bundle/release/app-release.aab`).

### Cách B: Dùng CLI
Đặt `JAVA_HOME` trỏ về JDK 21 (`C:\Users\leuti\.jdks\jbr-21.0.11`) và `ANDROID_HOME` trỏ về `D:\Android\sdk`, sau đó chạy:

```powershell
$env:JAVA_HOME = "C:\Users\leuti\.jdks\jbr-21.0.11"
$env:ANDROID_HOME = "D:\Android\sdk"
cd UI_enhanced
npm run android:bundle
```

File `.aab` sẽ được tạo tại: `UI_enhanced/android/app/build/outputs/bundle/release/app-release.aab`.
*(Lưu ý: Nếu chưa tạo `keystore.properties`, file `.aab` tạo ra là bản unsigned dùng để test build; cần tạo keystore ở Mục 2 để ra bản signed nộp lên Play Console).*

---

## 4. Deploy Web để kích hoạt trang Privacy Policy

Google Play bắt buộc ứng dụng phải có **Privacy Policy URL** công khai và truy cập được trước khi gửi xét duyệt:
1. Push nhánh `main` để GitHub Actions tự động build & deploy lên GitHub Pages (`https://tienxdun.github.io/HUFLIT_GPA_Strategist/`).
2. Kiểm tra URL `https://tienxdun.github.io/HUFLIT_GPA_Strategist/privacy/` mở bình thường (HTTP 200).
3. Dán URL này vào mục **App content -> Privacy policy** trên Google Play Console.

---

## 5. Checklist khai báo trên Google Play Console

### A. Store Assets đã tạo sẵn
Các file hình ảnh đã được tạo trong `docs/play-store/assets/`:
- **App Icon (512×512 px):** `docs/play-store/assets/app-icon-512.png`
- **Feature Graphic (1024×500 px):** `docs/play-store/assets/feature-graphic-1024x500.png`
- **Phone Screenshots (tối thiểu 2 ảnh, khuyên dùng 4–6 ảnh tỷ lệ 9:16 hoặc 9:19):** Chụp trực tiếp từ trình giả lập Android hoặc điện thoại khi chạy app (Tab Nhập điểm, Portal Import, Roadmap Planner, Tính điểm môn lẻ, Thang điểm).

### B. App Content (Nội dung ứng dụng)
1. **Privacy Policy:** `https://tienxdun.github.io/HUFLIT_GPA_Strategist/privacy/`
2. **App Access:** Chọn *"All functionality is available without special access"* (app không yêu cầu đăng nhập).
3. **Ads (Quảng cáo):** Chọn *"No, my app does not contain ads"*.
4. **Content Rating (IARC):** Trả lời bảng hỏi -> chọn nhóm **Reference, News, or Educational** (sẽ đạt nhãn `3+` / `Everyone`).
5. **Target Audience:** Chọn nhóm tuổi **13–15, 16–17, 18 and over** (tránh chọn dưới 13 tuổi nếu không cần để không vướng quy định Families Policy phức tạp).
6. **Data Safety (An toàn dữ liệu):**
   - *Does your app collect or share any of the required user data types?*
     - Dữ liệu điểm số & môn học: lưu hoàn toàn trên thiết bị (`localStorage`), **không thu thập/gửi về server**.
     - **Cloudflare Web Analytics & GoatCounter Analytics:** Vì bản build Android vẫn gửi lượt xem trang ẩn danh qua HTTPS (dưới host `android.huflitgpa.app` cho Cloudflare Web Analytics), hãy khai báo *"App activity -> Page views (ephemeral / not linked to user identity)"*.
   - *Is all of the user data collected by your app encrypted in transit?* -> **Yes** (HTTPS).
7. **Government Apps / Financial / Health:** Chọn **No** tất cả.

### C. Quy định Closed Testing cho tài khoản cá nhân mới
Nếu bạn dùng **Google Play Developer Personal Account** (tạo sau 11/2023):
1. Bạn **chưa thể publish thẳng ra Production** ở lần đầu.
2. Upload `.aab` lên track **Closed testing** trước.
3. Mời tối thiểu **12 người dùng thử (testers)** tham gia opt-in và duy trì liên tục **14 ngày**.
4. Sau 14 ngày, trả lời form đánh giá Production Access trên Play Console để mở khóa nút **Publish to Production**.

---

## 6. Quy trình cập nhật phiên bản sau này

Mỗi khi cập nhật code web:
1. Tăng `versionCode` (bắt buộc tăng +1 mỗi lần upload `.aab`) và cập nhật `versionName` trong `UI_enhanced/android/app/build.gradle`.
2. Đồng bộ `version` trong `UI_enhanced/package.json`.
3. Chạy `npm run cap:sync` -> build `.aab` mới -> upload lên Play Console.
