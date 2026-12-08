import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  EyeOff,
  FileText,
  Globe,
  HardDrive,
  Lock,
  Mail,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Chính sách Bảo mật",
  description:
    "Chính sách bảo mật chính thức của HUFLIT GPA Strategist — cam kết minh bạch, không thu thập dữ liệu cá nhân và lưu trữ hoàn toàn trên thiết bị.",
};

interface HighlightItem {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const HIGHLIGHTS: HighlightItem[] = [
  {
    title: "Lưu trữ cục bộ 100%",
    description: "Toàn bộ điểm số và lộ trình học tập chỉ nằm trên thiết bị của bạn.",
    icon: HardDrive,
  },
  {
    title: "Không theo dõi",
    description: "Không quảng cáo, không cookie định danh và không bán dữ liệu.",
    icon: EyeOff,
  },
  {
    title: "Toàn quyền kiểm soát",
    description: "Không yêu cầu đăng nhập; chủ động chỉnh sửa hoặc xóa dữ liệu bất kỳ lúc nào.",
    icon: SlidersHorizontal,
  },
];

const TABLE_OF_CONTENTS = [
  { id: "section-1", num: "01", title: "Phạm vi & Cam kết chung" },
  { id: "section-2", num: "02", title: "Dữ liệu & Cơ chế lưu trữ" },
  { id: "section-3", num: "03", title: "Chia sẻ lộ trình học tập" },
  { id: "section-4", num: "04", title: "Thống kê & Quyền thiết bị" },
  { id: "section-5", num: "05", title: "Quyền kiểm soát dữ liệu" },
  { id: "section-6", num: "06", title: "Cập nhật & Liên hệ" },
  { id: "english-summary", num: "EN", title: "English Summary" },
];

function SectionHeading({
  number,
  title,
}: {
  number: string;
  title: string;
}) {
  return (
    <div className="flex items-center gap-2.5 sm:gap-3.5 border-b border-slate-100 dark:border-slate-800 pb-3.5">
      <span className="inline-flex h-7 min-w-7 shrink-0 items-center justify-center rounded-lg bg-blue-600 px-2 text-[11px] font-extrabold tracking-wide text-white shadow-xs">
        {number}
      </span>
      <h2 className="text-[15px] sm:text-lg font-extrabold tracking-tight text-slate-900 dark:text-slate-100 leading-snug">
        {title}
      </h2>
    </div>
  );
}

function SubSectionHeading({
  code,
  title,
}: {
  code: string;
  title: string;
}) {
  return (
    <h3 className="text-sm sm:text-base font-bold text-slate-800 dark:text-slate-200 flex items-baseline gap-2">
      <span className="font-mono text-xs sm:text-sm font-bold text-blue-600 dark:text-blue-400 shrink-0">
        {code}
      </span>
      <span>{title}</span>
    </h3>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2 pl-1">
      {items.map((item) => (
        <li
          key={item}
          className="flex items-start gap-2.5 text-sm sm:text-[15px] leading-relaxed text-slate-600 dark:text-slate-300"
        >
          <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-blue-500 dark:text-blue-400" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50 dark:from-background dark:via-background dark:to-background text-slate-900 dark:text-slate-100 py-6 sm:py-10 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Top Navigation Bar */}
        <nav
          aria-label="Điều hướng"
          className="flex items-center justify-between gap-3"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-card px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 shadow-xs dark:shadow-none hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Quay lại ứng dụng
          </Link>
          <span className="text-xs sm:text-sm font-bold tracking-tight text-slate-500 dark:text-slate-400">
            HUFLIT GPA Strategist
          </span>
        </nav>

        {/* Main Policy Document */}
        <article className="rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-card shadow-sm dark:shadow-none overflow-hidden">
          {/* Document Header */}
          <header className="bg-gradient-to-br from-slate-900 via-slate-800 to-blue-950 px-6 py-8 sm:px-10 sm:py-10 text-white space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-blue-200">
              <ShieldCheck className="h-3.5 w-3.5" />
              Pháp lý &amp; Quyền riêng tư
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Chính sách Bảo mật
              </h1>
              <p className="text-sm sm:text-[15px] leading-relaxed text-slate-300 max-w-2xl">
                Tài liệu này giải thích rõ cách <strong>HUFLIT GPA Strategist</strong>{" "}
                xử lý, lưu trữ và bảo vệ dữ liệu của bạn trên cả phiên bản trình duyệt Web
                và ứng dụng di động Android.
              </p>
            </div>

            {/* Metadata Strip */}
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-white/10 text-xs sm:text-sm">
              <div className="rounded-xl bg-white/5 px-3.5 py-2.5 border border-white/10">
                <dt className="text-slate-400 text-[11px] uppercase tracking-wider font-semibold">
                  Ngày hiệu lực
                </dt>
                <dd className="font-bold text-white mt-0.5">05/12/2026</dd>
              </div>
              <div className="rounded-xl bg-white/5 px-3.5 py-2.5 border border-white/10">
                <dt className="text-slate-400 text-[11px] uppercase tracking-wider font-semibold">
                  Nhà phát triển
                </dt>
                <dd className="font-bold text-white mt-0.5">Lều Tiến Dũng</dd>
              </div>
            </dl>
          </header>

          <div className="p-6 sm:p-10 space-y-10">
            {/* Executive Summary Cards */}
            <section aria-label="Tóm tắt cam kết bảo mật" className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-100/90 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400">
                        <Icon className="h-4 w-4" />
                      </div>
                      <h2 className="text-[13px] sm:text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">
                        {item.title}
                      </h2>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </section>

            {/* Table of Contents */}
            <nav
              aria-label="Mục lục chính sách bảo mật"
              className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 p-4 sm:p-5 space-y-3"
            >
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <FileText className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                Mục lục nội dung
              </div>
              <ol className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {TABLE_OF_CONTENTS.map((entry) => (
                  <li key={entry.id}>
                    <a
                      href={`#${entry.id}`}
                      className="flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    >
                      <span className="font-mono text-[11px] font-bold text-blue-600 dark:text-blue-400">
                        {entry.num}
                      </span>
                      <span className="truncate">{entry.title}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            {/* Section 01 */}
            <section id="section-1" className="scroll-mt-6 space-y-5">
              <SectionHeading
                number="01"
                title="Phạm vi & Cam kết chung"
              />

              <div className="space-y-5 pl-0 sm:pl-2">
                <div className="space-y-2.5">
                  <SubSectionHeading code="1.1" title="Phạm vi áp dụng" />
                  <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
                    Chính sách bảo mật này áp dụng cho toàn bộ người dùng sử dụng{" "}
                    <strong>HUFLIT GPA Strategist</strong> trên trình duyệt web, ứng dụng
                    web cài đặt (PWA) và ứng dụng di động Android chính thức.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <SubSectionHeading code="1.2" title="Nguyên tắc bảo mật cốt lõi" />
                  <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
                    Ứng dụng được thiết kế theo triết lý ưu tiên quyền riêng tư
                    (Privacy-by-Design): mọi tác vụ tính toán GPA, phân tích môn học lại
                    và lập lộ trình học tập đều diễn ra trực tiếp trên thiết bị của bạn
                    mà không cần gửi dữ liệu về máy chủ trung gian.
                  </p>
                </div>
              </div>
            </section>

            {/* Section 02 */}
            <section id="section-2" className="scroll-mt-6 space-y-5">
              <SectionHeading
                number="02"
                title="Dữ liệu & Cơ chế lưu trữ"
              />

              <div className="space-y-5 pl-0 sm:pl-2">
                <div className="space-y-2.5">
                  <SubSectionHeading
                    code="2.1"
                    title="Dữ liệu người dùng chủ động nhập"
                  />
                  <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
                    Trong quá trình sử dụng, bạn có thể nhập hoặc dán từ cổng thông tin
                    sinh viên các dữ liệu phục vụ tính toán học vụ, bao gồm:
                  </p>
                  <BulletList
                    items={[
                      "Danh sách học kỳ, tên môn học, số tín chỉ và điểm số theo thang 10 hoặc thang 4.",
                      "Mục tiêu GPA, kế hoạch học cải thiện và các ghi chú học tập cá nhân.",
                      "Các tùy chọn hiển thị giao diện và cấu hình quy đổi điểm.",
                    ]}
                  />
                </div>

                <div className="space-y-2.5">
                  <SubSectionHeading
                    code="2.2"
                    title="Cơ chế lưu trữ cục bộ trên thiết bị"
                  />
                  <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
                    Toàn bộ dữ liệu nêu trên được lưu trữ cục bộ ngay trong bộ nhớ trình
                    duyệt hoặc vùng lưu trữ riêng của ứng dụng trên điện thoại. Nhờ cơ chế
                    này, ứng dụng hoạt động ổn định ngay cả khi không có kết nối Internet
                    và dữ liệu không bao giờ bị đồng bộ tự động ra bên ngoài.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <SubSectionHeading
                    code="2.3"
                    title="Dữ liệu chúng tôi không thu thập"
                  />
                  <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
                    HUFLIT GPA Strategist cam kết <strong>không</strong> thu thập, lưu trữ
                    trên máy chủ, mua bán hoặc chia sẻ các thông tin sau:
                  </p>
                  <BulletList
                    items={[
                      "Thông tin định danh cá nhân: họ tên, mã số sinh viên, số điện thoại, email hay địa chỉ.",
                      "Thông tin đăng nhập hoặc mật khẩu cổng thông tin sinh viên.",
                      "Dữ liệu bảng điểm, lịch sử học tập hay vị trí địa lý của người dùng.",
                    ]}
                  />
                </div>
              </div>
            </section>

            {/* Section 03 */}
            <section id="section-3" className="scroll-mt-6 space-y-5">
              <SectionHeading
                number="03"
                title="Chia sẻ lộ trình học tập"
              />

              <div className="space-y-5 pl-0 sm:pl-2">
                <div className="space-y-2.5">
                  <SubSectionHeading
                    code="3.1"
                    title="Cơ chế tạo liên kết trực tiếp trên thiết bị"
                  />
                  <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
                    Khi bạn chủ động sử dụng tính năng chia sẻ lộ trình GPA, ứng dụng chỉ
                    mã hóa thông số tóm tắt (GPA hiện tại, số tín chỉ, mục tiêu và các môn
                    cải thiện) thành một đoạn văn bản ngắn gắn trực tiếp vào đường dẫn chia
                    sẻ. Không có bản sao dữ liệu nào được lưu trên máy chủ của nhà phát triển.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <SubSectionHeading
                    code="3.2"
                    title="Lưu ý dành cho người dùng khi chia sẻ"
                  />
                  <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
                    Bất kỳ ai nhận được đường dẫn chia sẻ đều có thể xem nội dung lộ trình
                    mã hóa trong liên kết đó. Vì vậy, bạn chỉ nên gửi liên kết cho bạn bè
                    hoặc cố vấn học tập đáng tin cậy.
                  </p>
                </div>
              </div>
            </section>

            {/* Section 04 */}
            <section id="section-4" className="scroll-mt-6 space-y-5">
              <SectionHeading
                number="04"
                title="Thống kê & Quyền thiết bị"
              />

              <div className="space-y-5 pl-0 sm:pl-2">
                <div className="space-y-2.5">
                  <SubSectionHeading
                    code="4.1"
                    title="Thống kê lượt truy cập ẩn danh"
                  />
                  <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
                    Ứng dụng sử dụng dịch vụ thống kê tôn trọng quyền riêng tư{" "}
                    <strong>GoatCounter</strong> và <strong>Cloudflare Web Analytics</strong>{" "}
                    chỉ để đếm tổng lượt truy cập ẩn danh và theo dõi mức độ ổn định của
                    hệ thống. Các công cụ này không dùng cookie theo dõi, không tạo hồ sơ
                    hành vi cá nhân và không phục vụ quảng cáo.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <SubSectionHeading
                    code="4.2"
                    title="Quyền truy cập hệ thống trên Android"
                  />
                  <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
                    Phiên bản Android tuân thủ nguyên tắc cấp quyền tối thiểu:
                  </p>
                  <BulletList
                    items={[
                      "Chỉ sử dụng quyền kết nối Internet cơ bản để tải tin tức học vụ (khi bạn mở mục Tin tức) hoặc mở liên kết quy chế đào tạo chính thức.",
                      "Không yêu cầu các quyền nhạy cảm như Vị trí (Location), Máy ảnh (Camera), Micro, Danh bạ (Contacts) hay Tệp tin hệ thống.",
                    ]}
                  />
                </div>
              </div>
            </section>

            {/* Section 05 */}
            <section id="section-5" className="scroll-mt-6 space-y-5">
              <SectionHeading
                number="05"
                title="Quyền kiểm soát dữ liệu"
              />

              <div className="space-y-5 pl-0 sm:pl-2">
                <div className="space-y-2.5">
                  <SubSectionHeading
                    code="5.1"
                    title="Chỉnh sửa và xóa toàn bộ dữ liệu"
                  />
                  <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
                    Vì dữ liệu nằm hoàn toàn trên thiết bị của bạn, bạn có toàn quyền sửa
                    đổi hoặc xóa sạch bất cứ lúc nào bằng cách sử dụng nút đặt lại dữ liệu
                    trong ứng dụng, xóa dữ liệu trình duyệt, hoặc gỡ cài đặt / xóa dữ liệu
                    ứng dụng trong phần Cài đặt của Android.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <SubSectionHeading
                    code="5.2"
                    title="Đối tượng sử dụng phù hợp"
                  />
                  <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
                    Ứng dụng hướng đến sinh viên đại học và người học từ 13 tuổi trở lên,
                    không hướng tới trẻ em dưới 13 tuổi và không thu thập bất kỳ dữ liệu
                    cá nhân nào từ nhóm đối tượng này.
                  </p>
                </div>
              </div>
            </section>

            {/* Section 06 */}
            <section id="section-6" className="scroll-mt-6 space-y-5">
              <SectionHeading
                number="06"
                title="Cập nhật & Liên hệ"
              />

              <div className="space-y-5 pl-0 sm:pl-2">
                <div className="space-y-2.5">
                  <SubSectionHeading
                    code="6.1"
                    title="Thay đổi nội dung chính sách"
                  />
                  <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
                    Chính sách này có thể được điều chỉnh khi ứng dụng bổ sung tính năng
                    mới. Mọi thay đổi sẽ được cập nhật trực tiếp tại trang này kèm ngày
                    hiệu lực mới nhất ở phần đầu tài liệu.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <SubSectionHeading
                    code="6.2"
                    title="Kênh liên hệ chính thức"
                  />
                  <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
                    Nếu bạn có câu hỏi, phản hồi hoặc yêu cầu hỗ trợ liên quan đến quyền
                    riêng tư, vui lòng liên hệ trực tiếp với nhà phát triển qua địa chỉ
                    email hỗ trợ chính thức:
                  </p>
                  <a
                    href="mailto:leutiendung.hht@gmail.com"
                    className="inline-flex items-center gap-2.5 rounded-xl border border-blue-200 dark:border-blue-500/30 bg-blue-50/70 dark:bg-blue-500/15 px-4 py-2.5 text-sm font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-100/70 dark:hover:bg-blue-500/25 transition-colors break-all"
                  >
                    <Mail className="h-4 w-4 shrink-0" />
                    <span>leutiendung.hht@gmail.com</span>
                  </a>
                </div>
              </div>
            </section>

            {/* Appendix: English Summary */}
            <section
              id="english-summary"
              className="scroll-mt-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50 p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-center gap-2.5 border-b border-slate-200/70 dark:border-slate-800 pb-3">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-100/80 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400">
                  <Globe className="h-4 w-4" />
                </div>
                <h2 className="text-[15px] sm:text-base font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                  English Privacy Summary
                </h2>
                <span className="ml-auto rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 shrink-0">
                  EN
                </span>
              </div>

              <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                <strong>HUFLIT GPA Strategist</strong> operates on a local-first privacy
                model. Your academic records stay directly under your control on your
                device.
              </p>

              <ul className="space-y-2">
                <li className="flex items-start gap-2 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-500 dark:text-blue-400" />
                  <span>
                    All courses, grades, roadmaps, and study notes are stored locally on
                    your device and never uploaded to our servers.
                  </span>
                </li>
                <li className="flex items-start gap-2 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-500 dark:text-blue-400" />
                  <span>
                    We do not collect, sell, or share personal data, display third-party
                    ads, or request sensitive Android permissions.
                  </span>
                </li>
                <li className="flex items-start gap-2 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-500 dark:text-blue-400" />
                  <span>
                    Anonymous visit counts use cookie-free GoatCounter and Cloudflare Web
                    Analytics. For support, contact{" "}
                    <a
                      href="mailto:leutiendung.hht@gmail.com"
                      className="font-semibold text-blue-600 dark:text-blue-400 hover:underline break-all"
                    >
                      leutiendung.hht@gmail.com
                    </a>
                    .
                  </span>
                </li>
              </ul>

              <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-200/70 dark:border-slate-800">
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  <Lock className="h-3 w-3 text-blue-600 dark:text-blue-400 shrink-0" />
                  Zero personal data collection
                </span>
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  <HardDrive className="h-3 w-3 text-blue-600 dark:text-blue-400 shrink-0" />
                  Local on-device storage
                </span>
              </div>
            </section>
          </div>
        </article>
      </div>
    </main>
  );
}
