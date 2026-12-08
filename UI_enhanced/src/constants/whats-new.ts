export const NEW_FEATURES = {
  handbook: {
    id: "handbook-2026",
    title: "Sổ tay Sinh viên HUFLIT 2026",
    description:
      "Quy chế đào tạo, học bổng, sơ đồ cơ sở và liên hệ khoa — tìm kiếm tiếng Việt không dấu ngay trong tab Tin tức.",
  },
  curriculum: {
    id: "curriculum-tracks",
    title: "Chương trình Đào tạo theo khóa",
    description:
      "Tra cứu CTĐT K25–K31, tách hệ Chính quy/Hệ từ xa và mở tài liệu gốc trên portal HUFLIT.",
  },
  darkMode: {
    id: "dark-mode",
    title: "Chế độ tối (Dark Mode)",
    description:
      "Chuyển giao diện Sáng/Tối ngay trong Hồ sơ cá nhân, kèm hiệu ứng loang mượt mà từ điểm chạm.",
  },
} as const;

export type NewFeatureKey = keyof typeof NEW_FEATURES;
