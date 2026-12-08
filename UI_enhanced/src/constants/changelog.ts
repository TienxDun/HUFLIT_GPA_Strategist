export type ChangeType = "feat" | "improve" | "fix";

export interface ChangeItem {
  type: ChangeType;
  description: string;
}

export interface ReleaseVersion {
  version: string;
  date: string;
  title: string;
  isLatest?: boolean;
  highlight?: string;
  changes: ChangeItem[];
}

export const CHANGELOG_DATA: ReleaseVersion[] = [
  {
    version: "v2.7.0",
    date: "09/12/2026",
    title: "Ra mắt Sổ tay Sinh viên HUFLIT 2026 & Nâng cấp Kênh thông tin",
    isLatest: true,
    highlight: "Tích hợp đầy đủ Sổ tay Sinh viên HUFLIT 2026 với tìm kiếm không dấu, danh bạ Kênh thông tin qua Cloudflare Worker avatar proxy, cân bằng lại bố cục tab Thang điểm và ra mắt chế độ tối (Dark mode) với hiệu ứng chuyển theme dạng loang.",
    changes: [
      {
        type: "feat",
        description: "Ra mắt chế độ tối (Dark mode) toàn ứng dụng: tự động theo cài đặt hệ thống hoặc chuyển tay Sáng/Tối, kèm hiệu ứng loang tròn mở rộng từ nút chuyển theme."
      },
      {
        type: "improve",
        description: "Tối ưu tốc độ chuyển theme trên các tab nặng (đã nhập điểm nhiều học kỳ): tạm tắt transition đồng loạt trong lúc chuyển để đổi sáng/tối tức thì, không còn giật lag."
      },
      {
        type: "fix",
        description: "Sổ tay Sinh viên: phân tầng nền phần chi tiết rõ ràng ở cả giao diện sáng/tối và khắc phục triệt để lỗi nội dung nhảy vị trí khi mở/đóng mục."
      },
      {
        type: "feat",
        description: "Thay thế phần Bản tin cũ bằng Sổ tay Sinh viên HUFLIT 2026 gồm 7 nhóm (30 chủ đề): Quy chế đào tạo 21 mục, Học bổng 60 tỷ, Sơ đồ 4 cơ sở, Liên hệ 13 đơn vị, Thủ tục Portal, BHYT, Bãi xe & Tư vấn tâm lý."
      },
      {
        type: "feat",
        description: "Hỗ trợ tìm kiếm tiếng Việt không dấu, tô sáng từ khóa khớp, ghim mục Đã lưu, sao chép nhanh SĐT/Email và khóa cố định vị trí tiêu đề khi đóng/mở."
      },
      {
        type: "feat",
        description: "Triển khai Cloudflare Worker Avatar Proxy giúp hiển thị ảnh đại diện thật cho Kênh thông tin HUFLIT trên cả Web lẫn Android mà không bị trình duyệt chặn."
      },
      {
        type: "improve",
        description: "Chuyển tab Tin tức sang Segmented Switch toàn chiều rộng và tổ chức lại Kênh thông tin HUFLIT dạng danh bạ 2 cột phân nhóm theo Trường, Khoa, Đoàn – Hội & CLB."
      },
      {
        type: "improve",
        description: "Cân bằng chiều cao 2 cột trong tab Thang điểm và bố trí Ký hiệu Phòng học & Cơ sở thành 4 thẻ ngang gọn gàng."
      },
      {
        type: "fix",
        description: "Cập nhật các liên kết lỗi/hết hạn trong Sổ tay Sinh viên và danh sách Kênh thông tin HUFLIT."
      }
    ]
  },
  {
    version: "v2.6.0",
    date: "06/12/2026",
    title: "Ra mắt Chương trình Đào tạo & Ứng dụng Android",
    highlight: "Tra cứu CTĐT theo khóa ngay trong ứng dụng, đồng thời ra mắt bản Android chính thức với giao diện di động gọn và phản hồi chạm tốt hơn.",
    changes: [
      {
        type: "feat",
        description: "Thêm tab CTĐT: tra cứu chương trình đào tạo theo khóa (K25–K31), tìm kiếm ngành, tách riêng hệ Chính quy/Hệ từ xa và mở tài liệu gốc trên portal HUFLIT."
      },
      {
        type: "feat",
        description: "Ra mắt ứng dụng Android (Capacitor) với splash screen, biểu tượng riêng và trang Chính sách quyền riêng tư; ẩn banner khuyến mãi dịch vụ ngoài để app gọn hơn."
      },
      {
        type: "feat",
        description: "Tích hợp Cloudflare Web Analytics cho bản web và app (không dùng cookie), tự bỏ qua khi chạy thử trên máy cục bộ."
      },
      {
        type: "improve",
        description: "Tối ưu bố cục Nhập điểm trên điện thoại: ưu tiên Hướng dẫn nhập điểm khi chưa có dữ liệu, thu gọn thẻ GPA/tín chỉ đầu vào để nội dung chính hiện sớm hơn."
      },
      {
        type: "improve",
        description: "Thiết kế lại bảng Ký hiệu Phòng học & Cơ sở: bố cục danh sách gọn, bổ sung khối Cơ sở Giáo dục thể chất (phòng GDTC, sân) và liên kết Google Maps rõ ràng."
      },
      {
        type: "improve",
        description: "Thêm phản hồi chạm cho nút bấm (thu nhỏ nhẹ và giảm sáng khi nhấn), thao tác trên điện thoại rõ ràng hơn."
      }
    ]
  },
  {
    version: "v2.5.0",
    date: "22/09/2026",
    title: "Chuẩn hóa Quy chế Tốt nghiệp & Nâng cấp Trải nghiệm Nhập liệu Lộ trình",
    highlight: "Sửa thuật toán GPA dự kiến chuẩn quy chế tín chỉ và tối ưu hóa thao tác nhập liệu không còn lỗi giật số.",
    changes: [
      {
        type: "fix",
        description: "Chuẩn hóa thuật toán GPA dự kiến khi đạt mục tiêu: tín chỉ mới bắt buộc tính mức tối thiểu qua môn D (1.0) để đảm bảo đủ điều kiện tích lũy tốt nghiệp."
      },
      {
        type: "improve",
        description: "Nâng cấp giao diện hiển thị Lộ trình: hiển thị nhãn 'GPA Tối thiểu khi tốt nghiệp' và trạng thái 'Chỉ cần qua môn (≥ 1.0) để tốt nghiệp' rõ ràng, trực quan."
      },
      {
        type: "improve",
        description: "Tối ưu hóa các ô nhập liệu (GPA hiện tại, Tín chỉ tích lũy, GPA mục tiêu, Chuẩn toàn khóa): hỗ trợ tự động bôi đen khi nhấp chuột (Select on Focus)."
      },
      {
        type: "fix",
        description: "Khắc phục triệt để lỗi xóa trắng (Delete all) và nhập số mới: cơ chế Focus Isolation ngăn chặn giật state và xung đột số thập phân trên trình duyệt."
      }
    ]
  },
  {
    version: "v2.4.0",
    date: "07/09/2026",
    title: "Tối ưu hóa Thang điểm & Tích hợp Bản đồ chỉ đường",
    highlight: "Nâng cấp giao diện dạng danh sách cân xứng và hỗ trợ mở Google Maps 4 cơ sở HUFLIT.",
    changes: [
      {
        type: "feat",
        description: "Tích hợp liên kết Google Maps chỉ đường trực tiếp cho 4 cơ sở: Sư Vạn Hạnh, Hóc Môn, Trường Sơn, Ba Gia."
      },
      {
        type: "improve",
        description: "Chuyển đổi bảng Ký hiệu Cơ sở & Mã phòng sang bố cục danh sách (List View) thẳng hàng, khắc phục lỗi cắt ngắn địa chỉ."
      },
      {
        type: "improve",
        description: "Tối ưu trải nghiệm Responsive trên điện thoại: tách 2 tầng thông minh, chạm ngón tay mở bản đồ dễ dàng."
      },
      {
        type: "feat",
        description: "Bổ sung hệ thống Nhật ký cập nhật phiên bản (Changelog) minh bạch lịch sử phát triển."
      }
    ]
  },
  {
    version: "v2.3.0",
    date: "05/09/2026",
    title: "Nâng cấp Thang điểm Rèn luyện & Thời gian biểu Tiết học",
    changes: [
      {
        type: "feat",
        description: "Bổ sung bảng Thời gian biểu chi tiết các ca học (Sáng, Chiều, Tối) chuẩn khung giờ HUFLIT."
      },
      {
        type: "improve",
        description: "Hoàn thiện bảng quy đổi chuẩn 3 thang điểm (Thang 10 ➔ Điểm chữ ➔ Thang 4) theo QĐ 476."
      },
      {
        type: "improve",
        description: "Cập nhật bảng đánh giá và xếp loại Điểm rèn luyện sinh viên."
      }
    ]
  },
  {
    version: "v2.2.0",
    date: "01/09/2026",
    title: "Hỗ trợ PWA Cài đặt Ứng dụng & Chế độ Ngoại tuyến",
    changes: [
      {
        type: "feat",
        description: "Hỗ trợ cài đặt PWA (Progressive Web App) lên màn hình chính điện thoại (iOS/Android) và máy tính."
      },
      {
        type: "feat",
        description: "Tích hợp Service Worker hỗ trợ mở ứng dụng nhanh chóng kể cả khi mất kết nối mạng."
      },
      {
        type: "improve",
        description: "Bổ sung hướng dẫn cài đặt chi tiết cho từng hệ điều hành."
      }
    ]
  },
  {
    version: "v2.1.0",
    date: "20/08/2026",
    title: "Mô phỏng Lộ trình Điểm số & Tính điểm Môn lẻ",
    changes: [
      {
        type: "feat",
        description: "Thêm tính năng Tính điểm Môn lẻ: dự đoán điểm thi cuối kỳ tối thiểu cần đạt để qua môn hoặc đạt điểm A/B/C."
      },
      {
        type: "feat",
        description: "Thêm tab Lộ trình: lập kế hoạch GPA mục tiêu các học kỳ còn lại và trực quan hóa biểu đồ tích lũy."
      },
      {
        type: "improve",
        description: "Bổ sung bộ đếm lượt truy cập và hộp thoại góp ý tính năng cộng đồng."
      }
    ]
  },
  {
    version: "v2.0.0",
    date: "10/08/2026",
    title: "Tái cấu trúc Giao diện UI Enhanced Hiện đại",
    changes: [
      {
        type: "feat",
        description: "Ra mắt giao diện HUFLIT GPA Strategist thế hệ mới với phong cách thiết kế hiện đại, mượt mà."
      },
      {
        type: "feat",
        description: "Tính điểm GPA học kỳ và tích lũy tự động, xếp loại tốt nghiệp và cảnh báo học vụ chính xác theo quy chế."
      },
      {
        type: "improve",
        description: "Tự động sao lưu dữ liệu vào LocalStorage, hỗ trợ Xuất/Nhập dữ liệu bảng điểm an toàn."
      }
    ]
  }
];

export const getLatestVersion = () => {
  return CHANGELOG_DATA[0] || {
    version: "v2.7.0",
    date: "09/12/2026",
    title: "Phiên bản hiện tại"
  };
};
