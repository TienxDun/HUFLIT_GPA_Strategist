export const MAX_FEEDBACK_IMAGES = 3;

const TARGET_BYTES = 300 * 1024;
const HARD_LIMIT_BYTES = 1500 * 1024;
const SOURCE_LIMIT_BYTES = 12 * 1024 * 1024;
const SUPPORTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const COMPRESS_PASSES = [
  { edge: 1280, quality: 0.72 },
  { edge: 1120, quality: 0.6 },
  { edge: 960, quality: 0.52 },
  { edge: 800, quality: 0.45 },
];

export interface PreparedImage {
  key: string;
  dataUrl: string;
  mimeType: string;
  bytes: number;
}

function base64ByteLength(dataUrl: string): number {
  const comma = dataUrl.indexOf(",");
  if (comma < 0) return 0;
  return Math.floor(((dataUrl.length - comma - 1) * 3) / 4);
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Không đọc được tệp ảnh này."));
    img.src = url;
  });
}

function encodeJpeg(img: HTMLImageElement, edge: number, quality: number): string {
  const sourceW = img.naturalWidth || img.width;
  const sourceH = img.naturalHeight || img.height;
  if (!sourceW || !sourceH) throw new Error("Không đọc được kích thước ảnh.");

  const scale = Math.min(1, edge / Math.max(sourceW, sourceH));
  const w = Math.max(1, Math.round(sourceW * scale));
  const h = Math.max(1, Math.round(sourceH * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Trình duyệt không hỗ trợ nén ảnh.");

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL("image/jpeg", quality);
}

export async function prepareFeedbackImage(file: File): Promise<PreparedImage> {
  if (!SUPPORTED_TYPES.includes(file.type)) {
    throw new Error("Chỉ hỗ trợ ảnh JPG, PNG hoặc WebP.");
  }
  if (file.size > SOURCE_LIMIT_BYTES) {
    throw new Error("Ảnh gốc vượt quá 12MB, vui lòng chọn ảnh khác.");
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImage(objectUrl);
    let encoded = "";
    for (const pass of COMPRESS_PASSES) {
      encoded = encodeJpeg(img, pass.edge, pass.quality);
      if (base64ByteLength(encoded) <= TARGET_BYTES) break;
    }

    const bytes = base64ByteLength(encoded);
    if (bytes > HARD_LIMIT_BYTES) {
      throw new Error("Không thể nén ảnh nhỏ hơn 1.5MB, vui lòng chọn ảnh khác.");
    }

    return {
      key: `img_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      dataUrl: encoded,
      mimeType: "image/jpeg",
      bytes,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function imageBase64Payload(dataUrl: string): string {
  const comma = dataUrl.indexOf(",");
  return comma >= 0 ? dataUrl.slice(comma + 1) : dataUrl;
}
