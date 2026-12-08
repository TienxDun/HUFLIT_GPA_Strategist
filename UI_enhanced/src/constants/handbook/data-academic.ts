import { type HandbookEntry } from "./types";

export const ACADEMIC_ENTRIES: HandbookEntry[] = [
  {
    id: "quy-che-dao-tao",
    category: "academic",
    title: "Những vấn đề cần biết về Quy chế đào tạo đại học tại HUFLIT",
    summary: "21 câu hỏi – đáp trọng tâm về tín chỉ, điểm giữa/cuối kỳ, học vượt, cải thiện, thực tập & điều kiện tốt nghiệp",
    badge: "21 mục",
    sourceAnchor: "quy-che-dao-tao",
    keywords: [
      "quy che dao tao",
      "tin chi",
      "hoc vuot",
      "hoc cai thien",
      "hoc lai",
      "diem dat",
      "gpa",
      "thuc tap",
      "khoa luan",
      "do an tot nghiep",
      "chuan dau ra ngoai ngu",
      "dieu kien tot nghiep",
    ],
    blocks: [
      {
        type: "note",
        tone: "info",
        text: "Dành cho tân sinh viên: Các nội dung được diễn giải cô đọng, dễ hiểu nhất về quy chế đào tạo tín chỉ tại HUFLIT.",
      },
      {
        type: "qa",
        items: [
          {
            q: "1. Chương trình đào tạo là gì?",
            a: "Chương trình đào tạo là một bản thiết kế các hoạt động giáo dục và đào tạo, chứa đựng các môn học, học phần nhằm hướng đến một mục tiêu nhất định.",
          },
          {
            q: "2. Tín chỉ là gì?",
            a: "Tín chỉ là một đơn vị để đo lường khối lượng kiến thức và hoạt động học tập của sinh viên trong một chương trình đào tạo.",
          },
          {
            q: "3. Đào tạo theo tín chỉ là gì?",
            a: "Là phương thức tổ chức đào tạo theo từng lớp của môn học, học phần, cho phép sinh viên tích lũy tín chỉ của từng môn học, học phần và thực hiện chương trình đào tạo theo kế hoạch học tập của cá nhân, phù hợp với kế hoạch giảng dạy của nhà trường.",
          },
          {
            q: "4. Kế hoạch học tập chuẩn là gì?",
            a: "Là khoảng thời gian hợp lý được ấn định trong mỗi chương trình đào tạo để sinh viên học tập ở mức độ trung bình trở lên có thể hoàn thành và tốt nghiệp. Hiện tại, HUFLIT đang áp dụng thời gian học tập chuẩn cho hầu hết các ngành đang đào tạo là 3,5 năm.",
          },
          {
            q: "5. Thời gian tối đa để hoàn thành khóa học",
            a: "Thời gian tối đa để sinh viên hoàn thành khóa học không vượt quá 02 lần thời gian theo kế hoạch học tập chuẩn.",
          },
          {
            q: "6. Đăng ký học phần là gì?",
            a: "Là việc sinh viên lựa chọn môn học, học phần, lựa chọn giảng viên giảng dạy, lựa chọn khung giờ học theo kế hoạch học tập của từng sinh viên phù hợp với chương trình đào tạo và kế hoạch của nhà trường.",
          },
          {
            q: "7. Điểm giữa kỳ (của học phần)",
            a: "Là điểm do giảng viên trực tiếp giảng dạy đánh giá sinh viên theo các tiêu chí được giảng viên công bố ở buổi đầu tiên của học phần và được quy định trong đề cương chi tiết của mỗi học phần. Điểm giữa kỳ có tỷ trọng không quá 50% điểm học phần tùy vào từng chương trình đào tạo và từng loại học phần.",
          },
          {
            q: "8. Điểm cuối kỳ (của học phần)",
            a: "Là điểm của bài thi cuối kỳ do nhà trường tổ chức thi tập trung, được giảng viên chấm một cách khách quan theo đáp án được bộ môn thống nhất. Điểm cuối kỳ có tỷ trọng từ 50 đến 100% điểm học phần tùy vào từng chương trình đào tạo và từng loại học phần.",
          },
          {
            q: "9. Điểm học phần",
            a: "Là điểm bình quân của điểm giữa kỳ và điểm cuối kỳ của học phần.",
          },
          {
            q: "10. Học phần bắt buộc",
            a: "Là học phần mà sinh viên bắt buộc phải học được thiết kế trong mỗi chương trình đào tạo.",
          },
          {
            q: "11. Học phần tự chọn",
            a: "Là học phần mà sinh viên được quyền chọn học trong nhóm các học phần tự chọn theo kế hoạch đào tạo của mỗi chương trình.",
          },
          {
            q: "12. Học vượt",
            a: "Là việc sinh viên ngoài việc đăng ký học các học phần theo kế hoạch của khoa, còn đăng ký học thêm các học phần của khóa trước để hoàn thành chương trình đào tạo sớm hơn so với thời gian học tập chuẩn của khóa mình.",
          },
          {
            q: "13. Học cải thiện",
            a: "Là việc sinh viên đăng ký học lại học phần để mong muốn cải thiện điểm so với điểm thi trước đó.",
          },
          {
            q: "14. Học lại",
            a: "Là việc sinh viên phải đăng ký học lại đối với những học phần mà mình có điểm chưa đạt.",
          },
          {
            q: "15. Điểm đạt và điểm chưa đạt (của học phần)",
            a: "Điểm đạt là điểm từ 4 trở lên theo thang điểm 10. Điểm chưa đạt là điểm dưới 4 theo thang điểm 10.",
          },
          {
            q: "16. Điểm trung bình học kỳ và điểm trung bình tích lũy",
            a: "Điểm trung bình học kỳ tính dựa trên kết quả điểm tất cả học phần đã học trong học kỳ nhân với số tín chỉ rồi chia cho tổng số tín chỉ trong học kỳ. Điểm trung bình tích lũy (GPA) tính dựa trên tất cả học phần đã tích lũy (đã hoàn thành và đạt) nhân với số tín chỉ rồi chia cho tổng số tín chỉ đã tích lũy. GPA là chỉ số quan trọng phản ánh kết quả học tập suốt quá trình học đại học.",
          },
          {
            q: "17. Thực tập là gì?",
            a: "Thực tập là việc sinh viên thực hiện một số công việc tại các đơn vị thực tập nhằm ứng dụng kiến thức đã học ở trường, học hỏi kinh nghiệm thực tiễn. Học phần thực tập có từ 3 đến 5 tín chỉ tùy từng chương trình đào tạo (tham khảo Quyết định 742/QĐ-ĐNT ngày 26/6/2025 của trường).",
          },
          {
            q: "18. Khóa luận tốt nghiệp và đồ án tốt nghiệp",
            a: "Khóa luận tốt nghiệp là bài luận có tính chất nghiên cứu của sinh viên năm cuối (6 đến 10 tín chỉ). Đồ án tốt nghiệp là bài nghiên cứu có tính chất ứng dụng của sinh viên năm cuối các ngành kỹ thuật (6 đến 10 tín chỉ tùy từng chương trình đào tạo).",
          },
          {
            q: "19. Chuẩn đầu ra ngoại ngữ",
            a: "Là chuẩn áp dụng đối với các chương trình đào tạo có quy định về chuẩn đầu ra ngoại ngữ làm một trong những điều kiện để xét tốt nghiệp. Loại chứng chỉ và điểm tùy thuộc từng chương trình đào tạo.",
          },
          {
            q: "20. Điều kiện tốt nghiệp",
            a: "Tích lũy đủ học phần, số tín chỉ và hoàn thành các nội dung bắt buộc khác, đạt chuẩn đầu ra của CTĐT; điểm trung bình tích lũy toàn khóa từ trung bình trở lên; tại thời điểm xét tốt nghiệp không bị truy cứu trách nhiệm hình sự hoặc không đang bị kỷ luật mức đình chỉ học tập.",
          },
          {
            q: "21. Công nhận tốt nghiệp và cấp bằng tốt nghiệp",
            a: "Những sinh viên đủ điều kiện tốt nghiệp được Hiệu trưởng ra quyết định công nhận tốt nghiệp và cấp bằng tốt nghiệp trong thời hạn 03 tháng tính từ thời điểm đáp ứng đầy đủ điều kiện tốt nghiệp.",
          },
        ],
      },
    ],
  },
  {
    id: "quy-dinh-kiem-tra-danh-gia",
    category: "academic",
    title: "Quy định tổ chức kiểm tra, đánh giá kết quả học tập",
    summary: "Lịch thi, hoãn/vắng thi, nội quy phòng thi, mức kỷ luật và thời hạn phúc khảo bài thi",
    badge: "QĐ 478",
    sourceAnchor: "quy-dinh-kiem-tra-danh-gia",
    keywords: [
      "thi ket thuc hoc phan",
      "phong thi",
      "hoan thi",
      "vang thi",
      "phuc khao",
      "ky luat thi",
      "tre gio thi",
      "khien trach",
      "canh cao",
      "dinh chi thi",
    ],
    blocks: [
      {
        type: "note",
        tone: "info",
        text: "Ban hành kèm theo Quyết định số 478/QĐ-ĐNT ngày 18/4/2022 của Hiệu trưởng.",
      },
      { type: "subheading", text: "Thi kết thúc học phần" },
      {
        type: "list",
        items: [
          "Hình thức: tự luận, trắc nghiệm, nói, tiểu luận (theo đề cương).",
          "Điều kiện dự thi: hoàn thành học phí đúng hạn.",
          "Mỗi học kỳ chỉ tổ chức 01 kỳ thi. Vắng thi không phép: 0 điểm.",
          "Xin hoãn/vắng thi: nộp đơn và minh chứng trước ngày thi; trường hợp đột xuất nộp trong 03 ngày làm việc sau ngày thi.",
          "Lịch thi được công bố trước 02 tuần; sinh viên xem thông báo trên website trường và cổng thông tin cá nhân (portal).",
        ],
      },
      { type: "subheading", text: "Nội quy phòng thi" },
      {
        type: "list",
        items: [
          "Có mặt trước 15 phút; đến trễ quá 10 phút (thi viết/máy tính) hoặc 05 phút (thi nghe) không được dự thi.",
          "Mang thẻ sinh viên/CMND/CCCD có ảnh; ngồi đúng chỗ.",
          "Cấm mang tài liệu (nếu đề thi không cho phép), thiết bị điện tử, rượu bia, vật nguy hiểm.",
          "Chỉ được rời khỏi phòng thi sau 2/3 thời gian (môn tự luận) hoặc khi hết thời gian (môn trắc nghiệm).",
          "Hết giờ phải ngừng làm bài và nộp bài theo hướng dẫn.",
        ],
      },
      { type: "subheading", text: "Kỷ luật phòng thi" },
      {
        type: "badges",
        items: [
          { label: "Khiển trách", value: "Trừ 25% điểm bài thi", tone: "amber" },
          { label: "Cảnh cáo", value: "Trừ 50% điểm bài thi", tone: "amber" },
          { label: "Đình chỉ thi", value: "0 điểm, buộc rời phòng", tone: "rose" },
          { label: "Thi hộ / Nhờ thi hộ", value: "Đình chỉ có thời hạn hoặc Buộc thôi học", tone: "rose" },
        ],
      },
      { type: "subheading", text: "Phúc khảo bài thi" },
      {
        type: "list",
        items: [
          "Sinh viên nộp đơn phúc khảo trong vòng 01 tuần kể từ ngày công bố điểm.",
          "Kết quả phúc khảo (nếu có điều chỉnh) được trả trong vòng 30 ngày.",
        ],
      },
    ],
  },
  {
    id: "lo-trinh-thoi-gian-bieu",
    category: "academic",
    title: "Lộ trình học tập & Thời gian biểu 12 tiết",
    summary: "Lộ trình 3,5 năm – 9 học kỳ, phân bổ cơ sở học tập theo năm và khung giờ học 06:45 – 18:00",
    badge: "3,5 năm · 9 HK",
    sourceAnchor: "lo-trinh-thoi-gian-bieu",
    keywords: [
      "lo trinh hoc tap",
      "khung thoi gian",
      "hoc ky quan su",
      "thoi gian bieu",
      "gio hoc",
      "tiet hoc",
      "hoc mon",
      "co so trung tam",
    ],
    blocks: [
      {
        type: "paragraph",
        text: "Tân sinh viên Khóa 2026 sẽ học tập tại HUFLIT theo lộ trình 3,5 năm – 9 học kỳ.",
      },
      { type: "subheading", text: "1. Khung thời gian học tập" },
      {
        type: "table",
        headers: ["Năm học", "Học kỳ 1", "Học kỳ 2", "Học kỳ 3"],
        rows: [
          ["Năm 1", "✔️", "✔️", "HK Quân sự"],
          ["Năm 2", "✔️", "✔️", "✔️"],
          ["Năm 3", "✔️", "✔️", "✔️"],
          ["Năm 4", "✔️", "–", "–"],
        ],
      },
      { type: "subheading", text: "2. Cơ sở học tập" },
      {
        type: "list",
        items: [
          "Cụm cơ sở trung tâm (Sư Vạn Hạnh, Ba Gia, Trường Sơn): Năm 1 + Năm 2 học tại cơ sở trung tâm; Năm 3 học tại cơ sở Hóc Môn; Năm 4 (học kỳ 9) học tại cơ sở trung tâm.",
          "Cơ sở Hóc Môn (Học bổng 15%/Toàn khóa): Áp dụng cho SV đăng ký học tập toàn khóa tại Hóc Môn đối với các ngành: Ngôn ngữ Anh, Ngôn ngữ Trung, Công nghệ thông tin (trừ chuyên ngành Kỹ thuật vi mạch), Thương mại điện tử, Trí tuệ nhân tạo, Kỹ thuật phần mềm, Quản trị kinh doanh, Kinh doanh Quốc tế, Logistics và quản lý chuỗi cung ứng, Marketing, Quan hệ Quốc tế, Quan hệ công chúng, Truyền thông đa phương tiện, Tài chính ngân hàng, Ngôn ngữ Hàn Quốc.",
        ],
      },
      { type: "subheading", text: "3. Thời gian biểu học tập và giảng dạy" },
      {
        type: "table",
        headers: ["Buổi", "Tiết", "Bắt đầu", "Kết thúc"],
        rows: [
          ["SÁNG", "Tiết 1", "06:45", "07:35"],
          ["SÁNG", "Tiết 2", "07:35", "08:25"],
          ["SÁNG", "Tiết 3", "08:25", "09:15"],
          ["Giải lao", "Nghỉ 15 phút", "09:15", "09:30"],
          ["SÁNG", "Tiết 4", "09:30", "10:20"],
          ["SÁNG", "Tiết 5", "10:20", "11:10"],
          ["SÁNG", "Tiết 6", "11:10", "12:00"],
          ["NGHỈ TRƯA", "Nghỉ trưa 45 phút", "12:00", "12:45"],
          ["CHIỀU", "Tiết 7", "12:45", "13:35"],
          ["CHIỀU", "Tiết 8", "13:35", "14:25"],
          ["CHIỀU", "Tiết 9", "14:25", "15:15"],
          ["Giải lao", "Nghỉ 15 phút", "15:15", "15:30"],
          ["CHIỀU", "Tiết 10", "15:30", "16:20"],
          ["CHIỀU", "Tiết 11", "16:20", "17:10"],
          ["CHIỀU", "Tiết 12", "17:10", "18:00"],
        ],
      },
    ],
  },
  {
    id: "danh-gia-ren-luyen",
    category: "academic",
    title: "Quy định đánh giá kết quả rèn luyện sinh viên",
    summary: "Quy trình 4 cấp trên Portal, 6 mức xếp loại và khung 100 điểm theo quy định Bộ GD&ĐT",
    badge: "QĐ 1174",
    sourceAnchor: "danh-gia-ren-luyen",
    keywords: [
      "diem ren luyen",
      "drl",
      "xep loai ren luyen",
      "xuat sac",
      "portal",
      "luu danh gia",
    ],
    blocks: [
      {
        type: "note",
        tone: "info",
        text: "Ban hành kèm Quyết định số 1174/QĐ-ĐNT ngày 15/9/2022.",
      },
      { type: "subheading", text: "Tại sao phải chấm điểm rèn luyện?" },
      {
        type: "list",
        items: [
          "Quy định của hệ thống giáo dục đại học.",
          "Là căn cứ để xét khen thưởng – học bổng.",
          "Cung cấp theo yêu cầu (nhà tuyển dụng, địa phương, hồ sơ du học,...).",
          "Là căn cứ xử lý học vụ, xét tốt nghiệp, ghi kết quả rèn luyện vào phụ lục văn bằng tốt nghiệp.",
        ],
      },
      { type: "subheading", text: "Quy trình & Cách đánh giá từng học kỳ" },
      {
        type: "list",
        ordered: true,
        items: [
          "SV tự đánh giá",
          "Cấp lớp đánh giá",
          "Cấp khoa đánh giá",
          "Cấp trường đánh giá",
        ],
      },
      {
        type: "note",
        tone: "highlight",
        text: "Đánh giá trực tuyến trên Cổng thông tin đào tạo (portal.huflit.edu.vn). Nhấn \"Lưu đánh giá\" sau khi hoàn tất để hệ thống hiển thị tổng điểm, xếp loại dự kiến và chuyển nút thành \"Đã lưu đánh giá\".",
      },
      { type: "subheading", text: "Xếp loại kết quả rèn luyện" },
      {
        type: "badges",
        items: [
          { label: "90 – 100 điểm", value: "Xuất sắc", tone: "emerald" },
          { label: "80 – 89 điểm", value: "Tốt", tone: "blue" },
          { label: "65 – 79 điểm", value: "Khá", tone: "blue" },
          { label: "50 – 64 điểm", value: "Trung bình", tone: "amber" },
          { label: "35 – 49 điểm", value: "Yếu", tone: "rose" },
          { label: "Dưới 35 điểm", value: "Kém", tone: "rose" },
        ],
      },
      { type: "subheading", text: "Khung điểm các tiêu chí đánh giá (Bộ GD&ĐT)" },
      {
        type: "table",
        headers: ["Nội dung đánh giá rèn luyện", "Tổng số điểm"],
        rows: [
          ["Ý thức tham gia học tập (kết quả học tập và ý thức thái độ học tập)", "Tối đa 20đ"],
          ["Ý thức, kết quả chấp hành nội quy, quy chế trong Nhà trường", "Tối đa 25đ"],
          ["Kết quả tham gia các hoạt động chính trị, xã hội, văn hóa, thể thao", "Tối đa 20đ"],
          ["Phẩm chất công dân và quan hệ với cộng đồng", "Tối đa 25đ"],
          ["Ý thức, kết quả tham gia công tác đoàn thể", "Tối đa 10đ"],
          ["Tổng cộng", "100đ"],
        ],
      },
    ],
  },
  {
    id: "khen-thuong-ky-luat",
    category: "academic",
    title: "Khen thưởng & Kỷ luật sinh viên",
    summary: "Danh hiệu khen thưởng cá nhân/tập thể cuối năm và các hành vi vi phạm bị kỷ luật nghiêm",
    sourceAnchor: "khen-thuong-ky-luat-sinh-vien",
    keywords: [
      "khen thuong",
      "ky luat",
      "sinh vien xuat sac",
      "sinh vien gioi",
      "hoc ho",
      "thi ho",
      "toeic gia",
      "tai nghe",
    ],
    blocks: [
      { type: "subheading", text: "Khen thưởng sinh viên" },
      {
        type: "list",
        items: [
          "Khen thưởng sinh viên và tập thể khóa học đạt thành tích xuất sắc; tiến hành toàn diện, định kỳ vào cuối năm học, khóa học.",
          "Cá nhân: Sinh viên xuất sắc, Sinh viên giỏi; Sinh viên đạt giải trong các cuộc thi sáng tạo, học thuật, văn hóa, văn nghệ, thể thao...",
          "Tập thể: Lớp sinh viên giỏi; Lớp sinh viên xuất sắc.",
        ],
      },
      { type: "subheading", text: "Kỷ luật sinh viên (Trích Chương III & Phụ lục – Quy chế CTSV)" },
      {
        type: "table",
        headers: ["Các nội dung vi phạm", "Hình thức xử lý"],
        rows: [
          ["Học hộ, nhờ người học hộ", "Tùy mức độ, xử lý từ Khiển trách đến Buộc thôi học"],
          ["Thi hộ; Nhờ người thi hộ", "Đình chỉ học tập có thời hạn"],
          ["Sử dụng điện thoại và tai nghe không dây đọc đề thi ra ngoài", "Đình chỉ học tập có thời hạn"],
          ["Sử dụng chứng chỉ TOEIC giả", "Đình chỉ xét tốt nghiệp có thời hạn"],
        ],
      },
    ],
  },
];
