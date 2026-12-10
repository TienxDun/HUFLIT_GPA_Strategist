export type TreeLightMode = "warm" | "party" | "calm";

export const LIGHT_MODE_LABELS: Record<TreeLightMode, string> = {
  warm: "Đèn ấm áp lung linh",
  party: "Đèn lễ hội rực rỡ",
  calm: "Đèn dịu đêm đông",
};

const LIGHT_MODE_ORDER: readonly TreeLightMode[] = ["warm", "party", "calm"];

export interface ChristmasWish {
  title: string;
  description: string;
}

export const CHRISTMAS_WISHES: readonly ChristmasWish[] = [
  {
    title: "🎁 Quà Giáng sinh cho bạn!",
    description: "Chúc bạn mùa thi cuối kỳ bình tĩnh, tự tin và ẵm trọn điểm A+!",
  },
  {
    title: "🎄 Lời chúc từ HUFLIT GPA!",
    description: "Mong GPA học kỳ này tăng vọt vượt mọi kỳ vọng bạn đặt ra.",
  },
  {
    title: "❄️ Điều ước đêm đông!",
    description: "Chúc bạn học nhẹ nhàng, qua môn êm ru và không dính môn nào phải học lại.",
  },
  {
    title: "✨ Phép màu mùa lễ hội!",
    description: "Chúc đồ án, thuyết trình và thi vấn đáp đều suôn sẻ ngoài mong đợi!",
  },
  {
    title: "🎅 Ông già Noel ghé HUFLIT!",
    description: "Tặng bạn một túi may mắn: gặp đề trúng tủ, làm bài thật chắc tay.",
  },
  {
    title: "🌟 Tia sáng Giáng sinh!",
    description: "Cố thêm một chút nữa thôi — tấm bằng loại Giỏi/Xuất sắc đang đợi bạn!",
  },
  {
    title: "🔔 Chuông ngân báo tin vui!",
    description: "Chúc bạn có một mùa Giáng sinh ấm áp bên gia đình, bạn bè và điểm số rực rỡ.",
  },
  {
    title: "🎀 Hộp quà bí mật đã mở!",
    description: "Nạp đầy năng lượng tích cực để bứt phá chặng đường học tập phía trước nhé!",
  },
];

/**
 * Cycles the Christmas tree lighting mode in order: warm -> party -> calm -> warm.
 */
export function nextLightMode(current: TreeLightMode): TreeLightMode {
  const index = LIGHT_MODE_ORDER.indexOf(current);
  return LIGHT_MODE_ORDER[(index + 1) % LIGHT_MODE_ORDER.length];
}

/**
 * Picks a Christmas wish at random while guaranteeing it differs from lastIndex.
 */
export function pickNextChristmasWish(
  lastIndex: number,
  random: () => number = Math.random
): { index: number; wish: ChristmasWish } {
  const count = CHRISTMAS_WISHES.length;
  if (count <= 1) {
    return { index: 0, wish: CHRISTMAS_WISHES[0] };
  }

  const clampedRandom = Math.max(0, Math.min(0.9999999, random()));
  const hasValidLast = lastIndex >= 0 && lastIndex < count;

  if (!hasValidLast) {
    const index = Math.floor(clampedRandom * count);
    return { index, wish: CHRISTMAS_WISHES[index] };
  }

  const offset = Math.floor(clampedRandom * (count - 1));
  const index = offset >= lastIndex ? offset + 1 : offset;
  return { index, wish: CHRISTMAS_WISHES[index] };
}
