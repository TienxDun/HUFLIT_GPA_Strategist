import { type HandbookEntry } from "./types";

export const SERVICES_AND_LIFE_ENTRIES: HandbookEntry[] = [
  {
    id: "lien-he-cac-don-vi",
    category: "services",
    title: "Thông tin liên hệ các Phòng, Ban & Khoa trong trường",
    summary: "Tổng đài (028) 38.632.052, Hotline 1900 2603, số nội bộ và email 13 đơn vị trực thuộc",
    badge: "13 đơn vị",
    sourceAnchor: "thong-tin-lien-he-cac-don-vi",
    keywords: [
      "lien he",
      "so noi bo",
      "tong dai",
      "email",
      "ctctsv",
      "dao tao",
      "ke hoach tai chinh",
      "hoc phi",
      "y te",
      "khao thi",
      "van phong khoa",
    ],
    blocks: [
      {
        type: "note",
        tone: "highlight",
        text: "Tổng đài đại diện của Trường: (028) 38.632.052 và bấm số nội bộ các phòng/ngành. Ký hiệu HM = cơ sở Hóc Môn; TrS = cơ sở Trường Sơn.",
      },
      {
        type: "contacts",
        items: [
          {
            label: "Tổng đài HUFLIT & Phòng Chính trị – Công tác sinh viên",
            phone: "(028) 38.632.052 · Hotline: 1900 2603",
            email: "ctctsv@huflit.edu.vn",
            note: "Nhánh nội bộ Phòng CT-CTSV: 401, 402, 403 (HM). Email hỗ trợ khác: ctcsv@huflit.edu.vn / shcd@st.huflit.edu.vn",
          },
        ],
      },
      {
        type: "table",
        headers: ["STT", "Phòng / Ngành", "Số nội bộ", "Email"],
        rows: [
          [
            "01",
            "Phòng Chính trị – Công tác sinh viên",
            "401, 402, 403 (HM) / Hotline: 1900 2603",
            "ctctsv@huflit.edu.vn / shcd@st.huflit.edu.vn",
          ],
          [
            "02",
            "Phòng Đào tạo Đại học",
            "105, 106, 136, 137, 138, 139, 140, 145, 505 (HM)",
            "hocvu@huflit.edu.vn / dt@huflit.edu.vn / ctdt@huflit.edu.vn / dkmh@huflit.edu.vn / info@huflit.edu.vn",
          ],
          ["03", "Phòng Kế hoạch – Tài chính", "112", "hocphi@huflit.edu.vn"],
          ["04", "Bộ phận Y Tế", "115, 206 (TrS)", "yte@st.huflit.edu.vn"],
          ["05", "Phòng Khảo thí – Bảo đảm chất lượng giáo dục", "116", "ktbdclgd@huflit.edu.vn"],
          [
            "06",
            "Khoa Ngoại ngữ (Ngôn ngữ Anh, Ngôn ngữ Trung Quốc)",
            "118, 280, 281",
            "nn@huflit.edu.vn",
          ],
          [
            "07",
            "Khoa Công nghệ thông tin (CNTT, Thương mại điện tử, Trí tuệ nhân tạo)",
            "119",
            "vpkhoacntt@huflit.edu.vn",
          ],
          [
            "08",
            "Khoa Ngôn ngữ và văn hoá phương Đông (Đông phương học, Hàn Quốc, Nhật)",
            "121, 240",
            "dp@huflit.edu.vn",
          ],
          [
            "09",
            "Khoa Quản trị kinh doanh (QTKD, Kinh doanh quốc tế, Marketing, Logistics)",
            "150, 151, 152",
            "qtkd@huflit.edu.vn",
          ],
          [
            "10",
            "Khoa Du lịch – Khách sạn (Quản trị DV du lịch & lữ hành, Quản trị KS)",
            "130, 131",
            "dlks@huflit.edu.vn",
          ],
          [
            "11",
            "Khoa Quan hệ Quốc tế & Truyền thông (QHQT, Quan hệ công chúng)",
            "201",
            "qhqttt@huflit.edu.vn",
          ],
          ["12", "Khoa Luật (Luật kinh tế, Luật)", "202", "luat@huflit.edu.vn"],
          [
            "13",
            "Khoa Kinh tế – Tài chính (Tài chính ngân hàng, Kế toán, Kiểm toán)",
            "203",
            "kttc@huflit.edu.vn",
          ],
        ],
      },
      {
        type: "links",
        items: [
          {
            label: "Trang chủ HUFLIT (huflit.edu.vn)",
            url: "https://huflit.edu.vn/vi/",
            description: "Cổng thông tin chính thức của Trường Đại học Ngoại ngữ – Tin học TP.HCM",
          },
        ],
      },
    ],
  },
  {
    id: "thu-tuc-truc-tuyen",
    category: "services",
    title: "Hướng dẫn đăng ký Thủ tục trực tuyến trên Portal",
    summary: "4 bước xin giấy xác nhận SV, hoãn NVQS, vay vốn, làm lại thẻ SV, bảng điểm rèn luyện",
    badge: "4 bước",
    sourceAnchor: "thu-tuc-truc-tuyen",
    keywords: [
      "thu tuc truc tuyen",
      "giay xac nhan sinh vien",
      "hoan nghia vu quan su",
      "vay von",
      "lam lai the sinh vien",
      "bang diem ren luyen",
      "rut so doan",
      "giay gioi thieu thuc tap",
      "portal",
    ],
    blocks: [
      {
        type: "paragraph",
        text: "Áp dụng khi sinh viên cần xin giấy xác nhận sinh viên dùng cho mục đích: Hoãn nghĩa vụ Quân sự, Vay vốn ngân hàng chính sách, Giảm trừ thuế thu nhập, Xác nhận UĐGD, Đăng ký làm lại thẻ sinh viên, Đăng ký bảng điểm rèn luyện, Đăng ký rút sổ Đoàn viên, Xin giấy giới thiệu Thực tập/Kiến tập, v.v...",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "Bước 1: Sinh viên đăng nhập vào cổng thông tin theo đường dẫn https://portal.huflit.edu.vn",
          "Bước 2: Chọn vào mục \"Thủ tục trực tuyến\" trong menu \"Chức năng trực tuyến\".",
          "Bước 3: Chọn \"Loại thủ tục\" và chọn \"Cơ sở\" nhận để đăng ký theo nhu cầu.",
          "Bước 4: Sau khi bấm \"Đăng ký\", sinh viên kiểm tra thông báo từ hệ thống.",
        ],
      },
      {
        type: "note",
        tone: "info",
        text: "Kiểm tra kết quả xử lý yêu cầu tại phần \"Trạng thái\". Yêu cầu \"Đã xử lý\" sẽ được cập nhật tại mục \"Thông báo\" trong menu \"Trang cá nhân\".",
      },
      {
        type: "links",
        items: [
          {
            label: "Mở Cổng thông tin Portal HUFLIT",
            url: "https://portal.huflit.edu.vn",
            description: "Đăng nhập để thực hiện thủ tục trực tuyến",
          },
        ],
      },
    ],
  },
  {
    id: "bao-hiem-sinh-vien",
    category: "services",
    title: "Bảo hiểm Y tế (BHYT) & Bảo hiểm Tai nạn (BHTN)",
    summary: "Quy định bắt buộc/tự nguyện, thủ tục đăng ký không tham gia & lưu ý tránh nợ phí dự thi",
    badge: "BHYT & BHTN",
    sourceAnchor: "bao-hiem-y-te-bao-hiem-tai-nan-sinh-vien",
    keywords: ["bhyt", "bhtn", "bao hiem y te", "bao hiem tai nan", "to y te", "yte@st.huflit.edu.vn"],
    blocks: [
      {
        type: "paragraph",
        text: "Đầu mỗi năm học Nhà trường thông báo việc tham gia Bảo hiểm Y tế, Bảo hiểm tai nạn đối với sinh viên năm I, II, III và IV trên Website trường (huflit.edu.vn) và Portal (portal.huflit.edu.vn).",
      },
      { type: "subheading", text: "Bảo hiểm Tai nạn (Bảo hiểm tự nguyện)" },
      {
        type: "list",
        items: [
          "Sinh viên KHÔNG tham gia BHTN phải đăng ký không tham gia theo thông báo của bộ phận Y Tế.",
          "Nếu không đăng ký KHÔNG tham gia, trường sẽ mua hộ và sinh viên phải đóng phí BHTN theo thông báo.",
        ],
      },
      { type: "subheading", text: "Bảo hiểm Y tế (Bắt buộc)" },
      {
        type: "list",
        items: [
          "Sinh viên đã có thẻ BHYT tại hộ gia đình, thân nhân gia đình chính sách, doanh nghiệp… cần làm thủ tục đăng ký KHÔNG tham gia BHYT tại trường theo thông báo của bộ phận Y Tế.",
        ],
      },
      {
        type: "note",
        tone: "warning",
        text: "Để tránh nợ phí dẫn đến không được dự thi kết thúc học kỳ, sinh viên đăng ký KHÔNG mua BHYT tại Trường vẫn phải đóng phí BHYT đầy đủ. Sau khi Tổ Y tế kiểm tra hạn thẻ BHYT hợp lệ, phí BHYT sẽ được gỡ khỏi hệ thống và hoàn trả vào tài khoản sinh viên.",
      },
      {
        type: "contacts",
        items: [
          {
            label: "Bộ phận Y tế HUFLIT",
            phone: "(028) 38 632 052 – nhánh 115",
            email: "yte@st.huflit.edu.vn",
            note: "Sử dụng email sinh viên do trường cấp để liên hệ",
          },
        ],
      },
    ],
  },
  {
    id: "bai-xe-gan-huflit",
    category: "life",
    title: "Bãi gửi xe gần các cơ sở HUFLIT",
    summary: "Các điểm gửi xe thuận tiện gần cơ sở Trường Sơn, Ba Gia và Sư Vạn Hạnh",
    badge: "3 cơ sở",
    sourceAnchor: "bai-xe-gan-huflit",
    keywords: ["bai xe", "gui xe", "menas mall", "ky hoa", "hem 796", "tran trieu luat", "cho tan binh"],
    blocks: [
      {
        type: "contacts",
        items: [
          {
            label: "Cơ sở Trường Sơn",
            address: "Menas Mall – Hầm xe B2 (60A Trường Sơn) | Số 02 Tiền Giang",
          },
          {
            label: "Cơ sở Ba Gia",
            address:
              "Công ty Vận tải Ngôi Sao Sài Gòn (02 Trần Triệu Luật) | Bãi xe Chợ Tân Bình | Công ty CP May Sài Gòn 2 (37 Trần Triệu Luật)",
          },
          {
            label: "Cơ sở Sư Vạn Hạnh",
            address: "Bãi xe sân Golf Kỳ Hòa (824/28Q Sư Vạn Hạnh) | Bãi xe Hẻm 796 Sư Vạn Hạnh",
          },
        ],
      },
    ],
  },
  {
    id: "ban-do-nha-tro",
    category: "life",
    title: "Bản đồ Nhà trọ sinh viên HUFLIT 2026",
    summary: "Bản đồ phòng trọ do chiến sĩ tình nguyện Mùa hè xanh HUFLIT 2026 thực hiện trên Google Maps",
    badge: "Google Maps",
    sourceAnchor: "ban-do-nha-tro-sinh-vien",
    keywords: ["nha tro", "phong tro", "mua he xanh", "ban do", "o tro"],
    blocks: [
      {
        type: "paragraph",
        text: "Danh sách nhà trọ dành cho sinh viên HUFLIT được thực hiện bởi các chiến sĩ tình nguyện Mùa hè xanh HUFLIT 2026.",
      },
      {
        type: "badges",
        items: [
          { label: "Logo viền xanh", value: "Còn phòng", tone: "emerald" },
          { label: "Logo viền đỏ", value: "Tạm hết phòng", tone: "rose" },
        ],
      },
      {
        type: "links",
        items: [
          {
            label: "Mở Bản đồ nhà trọ trực tuyến (Google My Maps)",
            url: "https://www.google.com/maps/d/viewer?mid=1-7DtXFD0QRVCDdY3_0ZeEovKngsea1Y",
            description: "Xem vị trí và tình trạng phòng trọ quanh các cơ sở HUFLIT",
          },
        ],
      },
    ],
  },
  {
    id: "tu-van-tam-ly",
    category: "life",
    title: "Các nguồn tư vấn sức khỏe tinh thần",
    summary: "4 kênh hotline & địa chỉ hỗ trợ tâm lý tin cậy (miễn phí, ưu đãi HSSV, cấp cứu 24/7)",
    badge: "4 kênh hỗ trợ",
    sourceAnchor: "kenh-tu-van-tam-ly",
    keywords: ["tu van tam ly", "suc khoe tinh than", "ngay mai", "dumbo", "benh vien tam than", "viet phap", "hotline"],
    blocks: [
      {
        type: "contacts",
        items: [
          {
            label: "Đường dây nóng Ngày Mai",
            phone: "0963 061 414",
            note: "Tư vấn miễn phí qua điện thoại cho người khủng hoảng tâm lý/trầm cảm (Thứ 4 – CN, 13h00 – 20h30).",
          },
          {
            label: "Văn phòng tâm lý DUMBO",
            phone: "0368 944 524",
            address: "16/93/4 Nguyễn Thiện Thuật, Q.3",
            note: "Tham vấn & trị liệu các vấn đề cảm xúc (Có giá ưu đãi cho HSSV).",
          },
          {
            label: "Bệnh viện Tâm thần TP.HCM",
            phone: "1900 1267",
            address: "766 Võ Văn Kiệt, Q.5",
            note: "Hỗ trợ cấp cứu sức khỏe tâm thần 24/7.",
          },
          {
            label: "Viện Tâm lý Việt Pháp",
            phone: "0977 729 396",
            address: "Landmark 81, Vinhomes Central Park",
            note: "Tham vấn trị liệu tâm lý chuyên sâu (24/7).",
          },
        ],
      },
    ],
  },
  {
    id: "cuoc-song-sinh-vien-clb",
    category: "life",
    title: "Khám phá cuộc sống sinh viên & Câu lạc bộ",
    summary: "Hoạt động học thuật, sự kiện dấu ấn (Open Day, IT Day, M-Day) và hệ thống CLB sở thích/chuyên môn",
    sourceAnchor: "kham-pha-cuoc-song-sinh-vien",
    keywords: ["cuoc song sinh vien", "cau lac bo", "clb", "open day", "it day", "m-day", "phong trao", "ngoai khoa"],
    blocks: [
      {
        type: "paragraph",
        text: "“Đa dạng cơ hội phát triển và trải nghiệm học thuật, phong trào là những điều HUFLIT mang đến cho các thế hệ sinh viên.”",
      },
      { type: "subheading", text: "Hoạt động học thuật & phong trào" },
      {
        type: "list",
        items: [
          "Hoạt động học thuật phong phú: Củng cố kiến thức, xây dựng sự tự tin, kinh nghiệm thực tế cho sinh viên.",
          "Hoạt động phong trào đa dạng: HUFLIT Open Day, IT Day, M-Day, Lễ hội Đông Phương, Tỏa sáng tài năng HUFLIT, Giai điệu Ngôn ngữ…",
        ],
      },
      { type: "subheading", text: "Câu lạc bộ sôi nổi" },
      {
        type: "list",
        items: [
          "CLB sở thích: Âm nhạc, Tình nguyện, Nhiếp ảnh, Thể thao Điện tử, Bóng rổ, Bóng đá, Nhóm sở thích Mics.",
          "CLB chuyên môn: Hàn ngữ, Nhật ngữ, 7 SEC, Nhà hàng – Khách sạn HUFLIT, Du lịch – Lữ hành HUFLIT, Truyền thông & Quốc tế.",
        ],
      },
    ],
  },
  {
    id: "noi-quy-ung-xu",
    category: "life",
    title: "Nội quy trường học & Quy tắc ứng xử",
    summary: "Quy định thẻ SV, trang phục, bản quyền giáo trình và 18 chuẩn mực ứng xử (QĐ 117)",
    badge: "QĐ 117",
    sourceAnchor: "noi-quy-truong-hoc",
    keywords: ["noi quy", "quy tac ung xu", "the sinh vien", "trang phuc", "ton su trong dao", "117/qd-dnt"],
    blocks: [
      { type: "subheading", text: "Nội quy trường học" },
      {
        type: "list",
        items: [
          "Sinh viên phải đeo Thẻ SV khi ra vào cổng trường và trong khuôn viên trường.",
          "Trang phục lịch sự, phù hợp với môi trường học đường.",
          "Không viết và nói những điều sai sự thật làm ảnh hưởng đến uy tín của Nhà trường.",
          "Nghiêm cấm sao in và phát hành các loại giáo trình, tài liệu học tập trái với quy định của Nhà trường và pháp luật; không lợi dụng việc đến lớp, nơi làm việc để tuyên truyền, phổ biến nội dung trái chính sách, quan điểm của Đảng, Nhà nước và nội quy Nhà trường.",
        ],
      },
      { type: "subheading", text: "Quy tắc ứng xử trong Nhà trường (QĐ số 117/QĐ-ĐNT ngày 13/5/2020)" },
      {
        type: "list",
        items: [
          "Sống có trách nhiệm, tôn trọng bản thân và gia đình; không vi phạm pháp luật ảnh hưởng đến bản thân và gia đình.",
          "Sống có hoài bão, định hướng; có ý thức phấn đấu trong học tập và rèn luyện; tu dưỡng đạo đức; rèn luyện lối sống tự lập, lành mạnh, tiết kiệm.",
          "Là công dân tốt nơi cư trú.",
          "Thực hiện nghiêm túc quy chế, quy định của Nhà trường.",
          "Cần tìm hiểu thêm về lịch sử, truyền thống của Nhà trường.",
          "Có ý thức tự giác, chủ động trong học tập, rèn luyện.",
          "Trung thực, nghiêm túc trong học tập, không gian lận thi cử.",
          "Tích cực tham gia hoạt động xã hội, phong trào sinh viên.",
          "Luôn tôn trọng, chân thành và thân thiện.",
          "Thể hiện đức tính khiêm tốn, cầu thị, không ganh ghét đố kỵ.",
          "Giúp đỡ, đoàn kết, tương trợ trong học tập và rèn luyện.",
          "Kính trọng, lễ phép với CBGV – thể hiện “Tôn sư trọng đạo”.",
          "Không sử dụng vật chất, tiền bạc, hay mối quan hệ cá nhân vì lợi ích riêng.",
          "Dám đấu tranh với hành vi sai trái, góp phần xây dựng môi trường lành mạnh.",
          "Mạnh dạn góp ý, đề xuất xây dựng vì tập thể.",
          "Không hút thuốc, không sử dụng chất cấm.",
          "Giữ gìn vệ sinh, môi trường sống Xanh – Sạch – Đẹp.",
          "Trang phục, diện mạo phù hợp quy định học đường.",
        ],
      },
    ],
  },
];
