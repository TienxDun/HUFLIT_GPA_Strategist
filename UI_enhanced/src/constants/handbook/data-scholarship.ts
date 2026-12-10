import { type HandbookEntry } from "./types";

export const SCHOLARSHIP_ENTRIES: HandbookEntry[] = [
  {
    id: "quy-hoc-bong",
    category: "scholarship",
    title: "Quỹ học bổng đa dạng dành cho sinh viên (60 tỷ đồng)",
    summary: "Tổng quan 6 hạng mục học bổng, Quỹ hỗ trợ 0% và ưu đãi 15% học phí Hóc Môn Campus",
    badge: "60 tỷ đồng",
    sourceAnchor: "quy-hoc-bong",
    keywords: [
      "quy hoc bong",
      "60 ty",
      "nang buoc thu khoa",
      "tan sinh vien tai nang",
      "hoc bong ket noi",
      "hoc bong trai nghiem",
      "tu hao sinh vien",
      "tai nang",
      "no luc",
      "hoc mon campus",
      "15%",
    ],
    blocks: [
      {
        type: "note",
        tone: "highlight",
        text: "Tổng trị giá Quỹ học bổng 60 tỷ đồng với nhiều hạng mục dành cho từng nhóm đối tượng sinh viên.",
      },
      { type: "subheading", text: "I – Học bổng Nâng bước Thủ khoa" },
      {
        type: "list",
        items: [
          "Học bổng thủ khoa Trường: 50% học phí năm học (có điều kiện duy trì).",
          "Học bổng thủ khoa Ngành: 25% học phí năm học (có điều kiện duy trì).",
        ],
      },
      { type: "subheading", text: "II – Học bổng Tân sinh viên Tài năng" },
      {
        type: "list",
        items: [
          "Học sinh Giỏi cấp quốc gia (Giải Nhất, Nhì, Ba): 100% học phí năm học (có điều kiện duy trì).",
          "Học sinh Giỏi cấp quốc gia (Giải Khuyến khích): 50% học phí năm học (có điều kiện duy trì).",
          "Học bổng Nguyện vọng 1: 50% học phí HK1.",
          "Chứng chỉ ngoại ngữ quốc tế (TOEFL ITP 525; TOEFL iBT 68; IELTS 6.5; HSK cấp 5; JLPT N3; TOPIK 3): 3.000.000 đồng/suất.",
          "Tân sinh viên có điểm đầu vào cao: 20% học phí năm học (Từ 25 điểm xét điểm thi tốt nghiệp THPT; từ 27 điểm xét kết quả học tập THPT).",
        ],
      },
      { type: "subheading", text: "III – Học bổng Kết nối" },
      {
        type: "paragraph",
        text: "Học bổng cho sinh viên đến từ các trường THPT kết nối với HUFLIT: 5.000.000 đồng/suất.",
      },
      { type: "subheading", text: "Quỹ Hỗ trợ sinh viên HUFLIT (lãi suất 0%)" },
      {
        type: "paragraph",
        text: "Giúp sinh viên tháo gỡ khó khăn về học phí với lãi suất 0%, định mức hỗ trợ không quá 10 triệu/học kỳ (tương đương 20 triệu/năm thứ nhất). Ưu tiên SV có kết quả học bạ lớp 12 từ 7.5đ trở lên, hạnh kiểm tốt và đậu nguyện vọng 01.",
      },
      { type: "subheading", text: "IV – Học bổng Trải nghiệm" },
      {
        type: "paragraph",
        text: "20% học phí năm học cho Tân sinh viên 9 ngành: Luật, Luật kinh tế, Quản trị dịch vụ du lịch & lữ hành, Quản trị khách sạn, Đông Phương học, Ngôn ngữ Nhật, Trí tuệ nhân tạo, Kế toán và Kiểm toán (có điều kiện duy trì).",
      },
      { type: "subheading", text: "V – Học bổng Tự hào Sinh viên HUFLIT" },
      {
        type: "list",
        items: [
          "Sinh viên có anh/chị/em ruột đang cùng học tại trường.",
          "Con em Cán bộ / Giảng viên / Chuyên viên / Nhân viên HUFLIT.",
          "Học bổng chia sẻ cho sinh viên có hoàn cảnh đặc biệt.",
          "Sinh viên khuyết tật.",
        ],
      },
      { type: "subheading", text: "VI – Học bổng Sinh viên HUFLIT Tài năng / Nỗ lực" },
      {
        type: "list",
        items: [
          "Học bổng Sinh viên HUFLIT Tài năng: 60% học phí/năm học, dành cho SV đạt danh hiệu SV Xuất sắc, đứng đầu ngành học, khóa học (số suất theo phân bổ hàng năm).",
          "Học bổng Sinh viên HUFLIT Nỗ lực: 30% học phí/năm học, dành cho SV đạt danh hiệu SV Xuất sắc/Giỏi, đứng thứ hai trở đi của ngành học, khóa học.",
        ],
      },
      { type: "subheading", text: "Học bổng Hóc Môn Campus" },
      {
        type: "paragraph",
        text: "Ưu đãi 15% học phí toàn khóa học cho sinh viên đăng ký học tập toàn khóa tại cơ sở Hóc Môn. Áp dụng cho các ngành: Ngôn ngữ Anh, Ngôn ngữ Trung Quốc, Ngôn ngữ Hàn Quốc, Công nghệ thông tin (trừ chuyên ngành Kỹ thuật vi mạch), Kỹ thuật phần mềm, Trí tuệ nhân tạo, Quản trị kinh doanh, Marketing, Kinh doanh quốc tế, Logistics và Quản lý chuỗi cung ứng, Tài chính – Ngân hàng, Quản trị dịch vụ du lịch & lữ hành, Quản trị khách sạn, Quan hệ công chúng, Truyền thông đa phương tiện.",
      },
    ],
  },
  {
    id: "hoc-bong-tan-sinh-vien",
    category: "scholarship",
    title: "Chi tiết Học bổng Tân sinh viên & Điều kiện duy trì",
    summary: "Bảng giá trị 11 loại học bổng Tân sinh viên cùng ngưỡng GPA (3,2 – 4,0) và ĐRL duy trì",
    badge: "11 hạng mục",
    sourceAnchor: "hoc-bong-tan-sinh-vien-huflit",
    keywords: [
      "hoc bong tan sinh vien",
      "duy tri hoc bong",
      "thu khoa truong",
      "thu khoa nganh",
      "nguyen vong 1",
      "ielts",
      "toefl",
      "hsk",
      "jlpt",
      "topik",
    ],
    blocks: [
      {
        type: "table",
        headers: ["Học bổng", "Giá trị học bổng / suất"],
        rows: [
          ["Thủ khoa trường", "50% học phí/năm học, duy trì suốt thời gian đào tạo chính khóa (có điều kiện duy trì)"],
          ["Thủ khoa ngành", "25% học phí/năm học, duy trì suốt thời gian đào tạo chính khóa (có điều kiện duy trì)"],
          ["Học bổng Nguyện vọng 1", "50% học phí HK1/năm học 2026 – 2027"],
          ["Học bổng Điểm xét tuyển đầu vào cao", "20% học phí/năm học, duy trì suốt thời gian đào tạo chính khóa (có điều kiện duy trì)"],
          ["Học bổng “Trải nghiệm”", "20% học phí/năm học, duy trì suốt thời gian đào tạo chính khóa (có điều kiện duy trì)"],
          ["Sinh viên đến từ các trường THPT đã kết nối với HUFLIT", "5.000.000đ/suất"],
          ["Tuyển thẳng HSG lớp 12 cấp Quốc gia/Quốc tế (Giải Nhất, Nhì, Ba)", "100% học phí/năm học (Duy trì suốt khóa học – có điều kiện)"],
          ["Tuyển thẳng HSG lớp 12 cấp Quốc gia/Quốc tế (Giải Khuyến khích)", "50% học phí/năm học (Duy trì suốt khóa học – có điều kiện)"],
          ["Học bổng học tại cơ sở Hóc Môn", "15% học phí toàn khóa học (Có điều kiện)"],
          ["Học bổng Doanh nghiệp tài trợ", "Theo điều kiện của Doanh nghiệp"],
          [
            "Chứng chỉ ngoại ngữ Quốc tế: Tiếng Anh (TOEFL ITP 525; TOEFL iBT 68; IELTS 6.5) / Tiếng Nhật (JLPT N3) / Tiếng Hàn (TOPIK cấp 3) / Tiếng Trung (HSK cấp 5)",
            "3.000.000đ/suất",
          ],
        ],
      },
      { type: "subheading", text: "Điều kiện duy trì học bổng" },
      {
        type: "list",
        items: [
          "Thủ khoa Trường, Thủ khoa Ngành: ĐTB học tập năm kế tiếp từ 3,6 đến 4,0 (thang điểm 4), không có học phần không đạt, xếp loại Xuất sắc; ĐRL từ 90 điểm trở lên (Xuất sắc).",
          "Điểm xét tuyển đầu vào cao: ĐTB học tập năm kế tiếp từ 3,6 đến 4,0 (thang điểm 4), không có học phần không đạt, xếp loại Xuất sắc; ĐRL từ 80 điểm trở lên (Tốt trở lên).",
          "Học bổng Trải nghiệm – mức 20% học phí/năm: ĐTB học tập từ 3,6 đến 4,0, không có học phần không đạt (Xuất sắc), ĐRL từ 80 điểm trở lên (Tốt trở lên).",
          "Học bổng Trải nghiệm – mức 15% học phí/năm: ĐTB học tập từ 3,2 đến dưới 3,6, không có học phần không đạt (Giỏi), ĐRL từ 80 điểm trở lên (Tốt trở lên).",
        ],
      },
      {
        type: "note",
        tone: "warning",
        text: "Nguyên tắc xét cấp: Sinh viên đạt đồng thời nhiều loại học bổng chỉ nhận mức học bổng cao nhất.",
      },
    ],
  },
  {
    id: "hoc-bong-tu-hao",
    category: "scholarship",
    title: "Học bổng Tự hào Sinh viên HUFLIT",
    summary: "Định mức miễn giảm từ 8% – 50% theo đối tượng, danh mục hồ sơ & hạn nộp trước 20/9/2026",
    badge: "Hạn 20/09/2026",
    sourceAnchor: "hoc-bong-tu-hao-sinh-vien-huflit",
    keywords: [
      "tu hao sinh vien",
      "anh chi em ruot",
      "con em can bo",
      "khuyet tat",
      "hoan canh kho khan",
      "ho ngheo",
      "20/9/2026",
    ],
    blocks: [
      {
        type: "table",
        headers: ["Đối tượng", "Xếp loại học tập", "Học bổng"],
        rows: [
          [
            "Con ruột/con nuôi hợp pháp hoặc Anh/Chị/Em ruột của CB-GV-CV-NV cơ hữu của Trường (đã ký HĐ chính thức)",
            "Sinh viên năm 1 / Giỏi trở lên / Khá trở lên / Trung bình",
            "50% / 40% / 30% / 20%",
          ],
          [
            "Anh/Chị/Em ruột cùng học tại Trường",
            "Giỏi trở lên / Sinh viên năm 1 / Khá trở lên / Trung bình",
            "20% / 13% / 10% / 8%",
          ],
          [
            "Sinh viên khuyết tật mức độ nặng",
            "Giỏi trở lên / Khá trở lên / Sinh viên năm 1 / Trung bình",
            "50% / 30% / 20%",
          ],
          [
            "Sinh viên khuyết tật mức độ nhẹ",
            "Giỏi trở lên / Sinh viên năm 1 / Trung bình trở lên",
            "30% / 20% / 10%",
          ],
          [
            "Sinh viên có hoàn cảnh khó khăn",
            "Giỏi trở lên / Khá trở lên / Sinh viên năm 1 / Trung bình",
            "30% / 20% / 10%",
          ],
        ],
      },
      { type: "subheading", text: "Hồ sơ bao gồm" },
      {
        type: "list",
        items: [
          "Đơn theo mẫu (Phụ lục kèm theo Quyết định số 1563/QĐ-ĐNT ngày 12/10/2023).",
          "Giấy tờ chứng minh thuộc từng đối tượng xét Học bổng: Giấy khai sinh.",
          "Giấy chứng nhận mức độ khuyết tật (nếu thuộc diện khuyết tật).",
          "Giấy xác nhận sinh viên mắc bệnh hiểm nghèo hoặc hộ nghèo/hộ cận nghèo (nếu có).",
        ],
      },
      {
        type: "note",
        tone: "warning",
        text: "Thời gian nộp hồ sơ: Trước ngày 20/9/2026. Địa điểm: Văn phòng Khoa đang theo học (Cơ sở Sư Vạn Hạnh: Lầu 2 Khu A, riêng Khoa Ngoại ngữ và Khoa NN&VHPĐ tại Lầu 1 Khu A; Cơ sở Hóc Môn: Lầu 11 Khu A). Nhà trường không giải quyết hồ sơ nộp trễ hạn.",
      },
      {
        type: "links",
        items: [
          {
            label: "Tải Mẫu đơn liên quan Học bổng (Portal HUFLIT)",
            url: "https://portal.huflit.edu.vn/News/Detail/3539/Mau-don-lien-quan-Hoc-bong",
            description: "Mẫu đơn xét Học bổng Tự hào Sinh viên HUFLIT",
          },
        ],
      },
    ],
  },
  {
    id: "quy-ho-tro-sinh-vien",
    category: "scholarship",
    title: "Quỹ Hỗ trợ sinh viên HUFLIT (mượn học phí 0%)",
    summary: "Tiêu chí, định mức hỗ trợ 30%–50%/HK, thời hạn tất toán 2 năm và điều kiện tái hỗ trợ",
    badge: "Lãi suất 0%",
    sourceAnchor: "quy-ho-tro-sinh-vien-huflit",
    keywords: [
      "quy ho tro sinh vien",
      "muon hoc phi",
      "vay hoc phi",
      "lai suat 0%",
      "936/qd-dnt",
      "tat toan",
      "tai ho tro",
    ],
    blocks: [
      {
        type: "note",
        tone: "info",
        text: "Theo Quyết định số 936/QĐ-ĐNT ngày 06/6/2024 của Trường Đại học Ngoại ngữ – Tin học TP.HCM.",
      },
      { type: "subheading", text: "Tiêu chí bắt buộc" },
      {
        type: "list",
        items: [
          "Sinh viên hệ chính quy văn bằng 1, có quốc tịch Việt Nam.",
          "Có hoàn cảnh khó khăn, vượt khó học tập.",
          "KHÔNG đang chịu hình thức kỷ luật từ khiển trách trở lên, không vi phạm quy chế, nội quy Trường, pháp luật Nhà nước.",
          "Điểm rèn luyện ≥ 70 điểm và kết quả học tập Khá trở lên.",
        ],
      },
      { type: "subheading", text: "Điều kiện đối tượng & cam kết" },
      {
        type: "list",
        items: [
          "Mồ côi cả cha lẫn mẹ, hoặc mồ côi cha/mẹ nhưng người còn lại không có khả năng lao động.",
          "Thành viên hộ nghèo, hộ cận nghèo hoặc hộ có mức sống trung bình theo chuẩn pháp luật.",
          "Cha hoặc mẹ là thương binh, liệt sĩ đồng thời có hoàn cảnh khó khăn.",
          "Gia đình gặp khó khăn tài chính do tai nạn, bệnh tật, thiên tai, hỏa hoạn, dịch bệnh có xác nhận địa phương.",
          "Cam kết tốt nghiệp đúng kế hoạch học tập chuẩn toàn khóa; SV năm cuối đảm bảo đủ chứng chỉ bắt buộc (ngoại ngữ, tin học, GDQP, GDTC).",
        ],
      },
      { type: "subheading", text: "Định mức hỗ trợ & Thời hạn tất toán" },
      {
        type: "badges",
        items: [
          { label: "SV năm 2,3,4 Xuất sắc", value: "Tối đa 50% học phí / HK", tone: "emerald" },
          { label: "SV năm 2,3,4 Giỏi", value: "Tối đa 40% học phí / HK", tone: "blue" },
          { label: "SV năm 2,3,4 Khá", value: "Tối đa 30% học phí / HK", tone: "amber" },
        ],
      },
      {
        type: "list",
        items: [
          "Thời hạn tất toán tối đa 02 năm tính từ ngày hoàn thành theo kế hoạch học tập chuẩn toàn khóa.",
          "Nếu muốn tất toán trước hạn, liên hệ Phòng Chính trị – Công tác sinh viên (CT-CTSV).",
        ],
      },
      { type: "subheading", text: "Phương thức & Điều kiện tái hỗ trợ" },
      {
        type: "list",
        items: [
          "Nhà trường cho mượn tiền thanh toán học phí bằng hình thức chuyển khoản.",
          "Tái hỗ trợ: Kết quả học tập & rèn luyện KHÔNG thấp hơn lần xét liền kề trước đó, đồng thời đã hoàn trả 35% tổng số tiền đang mượn trước ngày 31/7 hàng năm.",
          "Nếu đạt học bổng từ Nhà trường, trường sẽ ƯU TIÊN trích trả khoản mượn từ Quỹ; sinh viên nhận phần còn lại sau khi hoàn trả hết khoản mượn.",
          "Tư vấn hồ sơ và quy trình nộp: liên hệ Văn phòng Khoa đang theo học.",
        ],
      },
    ],
  },
  {
    id: "dong-hoc-phi",
    category: "scholarship",
    title: "Đóng học phí đúng hạn & Thủ tục xin gia hạn",
    summary: "Lịch thông báo học phí trước 2 tháng và điều kiện xin gia hạn tối đa 01 tháng tại Văn phòng Khoa",
    badge: "Gia hạn ≤ 1 tháng",
    sourceAnchor: "dong-hoc-phi",
    keywords: [
      "dong hoc phi",
      "gia han hoc phi",
      "han chot",
      "van phong khoa",
      "ke hoach tai chinh",
    ],
    blocks: [
      {
        type: "list",
        items: [
          "“Đóng học phí đầy đủ, đúng thời hạn” là nhiệm vụ của sinh viên (Điều 4.3, Quy chế CTSV số 1083 của Trường).",
          "Thời gian đóng học phí tại Trường thường được thông báo trước 02 tháng kể từ ngày hạn chốt.",
        ],
      },
      { type: "subheading", text: "Thủ tục xin gia hạn đóng học phí (trường hợp đặc biệt khó khăn)" },
      {
        type: "list",
        ordered: true,
        items: [
          "Tải và điền Đơn xin gia hạn đóng học phí theo mẫu trên Website trường (Sinh viên => Biểu mẫu => Mẫu đơn gia hạn đóng học phí), có xác nhận của địa phương.",
          "Nộp Đơn tại Văn phòng Khoa đang theo học.",
          "Thời gian gia hạn tối đa 01 tháng so với thời hạn đóng học phí quy định.",
        ],
      },
      {
        type: "links",
        items: [
          {
            label: "Tải Mẫu đơn gia hạn đóng học phí (Portal HUFLIT)",
            url: "https://portal.huflit.edu.vn/News/Detail/3318/Mau-don-Gia-han-dong-hoc-phi-sinh-vien",
            description: "Mẫu đơn xin gia hạn đóng học phí dành cho sinh viên HUFLIT",
          },
        ],
      },
    ],
  },
];
