import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const projectRoot = path.resolve(import.meta.dirname, "..");
const repoRoot = path.resolve(projectRoot, "..");

const iconSvgPath = path.join(projectRoot, "src", "app", "icon.svg");
const resourcesDir = path.join(projectRoot, "resources");
const publicIconsDir = path.join(projectRoot, "public", "icons");
const playStoreAssetsDir = path.join(repoRoot, "docs", "play-store", "assets");

const BG_COLOR = "#0f172a";

const foregroundSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="1024" height="1024">
  <defs>
    <linearGradient id="primaryShape" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#60a5fa"/>
      <stop offset="100%" stop-color="#2563eb"/>
    </linearGradient>
    <linearGradient id="accentShape" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#38bdf8"/>
      <stop offset="100%" stop-color="#a855f7"/>
    </linearGradient>
  </defs>
  <g transform="translate(64 64) scale(0.72) translate(-64 -64)">
    <rect x="32" y="32" width="18" height="64" rx="9" fill="url(#primaryShape)"/>
    <rect x="78" y="24" width="18" height="72" rx="9" fill="url(#accentShape)"/>
    <path d="M 44 64 L 84 48" stroke="#ffffff" stroke-width="12" stroke-linecap="round"/>
    <circle cx="87" cy="24" r="5" fill="#fef08a"/>
  </g>
</svg>`;

const featureGraphicSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 500" width="1024" height="500">
  <defs>
    <linearGradient id="bannerBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="55%" stop-color="#172554"/>
      <stop offset="100%" stop-color="#1e293b"/>
    </linearGradient>
    <radialGradient id="glowLeft" cx="22%" cy="50%" r="45%">
      <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.30"/>
      <stop offset="100%" stop-color="#3b82f6" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glowRight" cx="85%" cy="25%" r="40%">
      <stop offset="0%" stop-color="#a855f7" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#a855f7" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="cardBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#1e293b"/>
    </linearGradient>
    <linearGradient id="primaryShape" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#60a5fa"/>
      <stop offset="100%" stop-color="#2563eb"/>
    </linearGradient>
    <linearGradient id="accentShape" x1="0%" y1="100%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#38bdf8"/>
      <stop offset="100%" stop-color="#a855f7"/>
    </linearGradient>
  </defs>

  <rect width="1024" height="500" fill="url(#bannerBg)"/>
  <rect width="1024" height="500" fill="url(#glowLeft)"/>
  <rect width="1024" height="500" fill="url(#glowRight)"/>

  <g opacity="0.10" stroke="#94a3b8" stroke-width="1">
    <line x1="0" y1="100" x2="1024" y2="100"/>
    <line x1="0" y1="200" x2="1024" y2="200"/>
    <line x1="0" y1="300" x2="1024" y2="300"/>
    <line x1="0" y1="400" x2="1024" y2="400"/>
    <line x1="200" y1="0" x2="200" y2="500"/>
    <line x1="400" y1="0" x2="400" y2="500"/>
    <line x1="600" y1="0" x2="600" y2="500"/>
    <line x1="800" y1="0" x2="800" y2="500"/>
  </g>

  <g transform="translate(88, 122) scale(2.0)">
    <rect x="6" y="6" width="116" height="116" rx="32" fill="url(#cardBg)" stroke="#ffffff" stroke-opacity="0.22" stroke-width="2"/>
    <rect x="32" y="32" width="18" height="64" rx="9" fill="url(#primaryShape)"/>
    <rect x="78" y="24" width="18" height="72" rx="9" fill="url(#accentShape)"/>
    <path d="M 44 64 L 84 48" stroke="#ffffff" stroke-width="12" stroke-linecap="round"/>
    <circle cx="87" cy="24" r="5" fill="#fef08a"/>
  </g>

  <g transform="translate(390, 175)">
    <rect x="0" y="-44" width="215" height="30" rx="15" fill="#2563eb" fill-opacity="0.25" stroke="#60a5fa" stroke-opacity="0.45"/>
    <text x="107" y="-24" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="700" fill="#93c5fd">FOR HUFLIT STUDENTS</text>

    <text x="0" y="34" font-family="Segoe UI, Arial, sans-serif" font-size="50" font-weight="800" fill="#ffffff">HUFLIT GPA</text>
    <text x="0" y="92" font-family="Segoe UI, Arial, sans-serif" font-size="48" font-weight="800" fill="#60a5fa">Strategist</text>
    <text x="0" y="142" font-family="Segoe UI, Arial, sans-serif" font-size="23" font-weight="500" fill="#cbd5e1">Tính GPA • Lộ trình điểm số • Gợi ý học lại</text>
  </g>
</svg>`;

async function main() {
  for (const dir of [resourcesDir, publicIconsDir, playStoreAssetsDir]) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const iconSvgBuffer = fs.readFileSync(iconSvgPath);
  const foregroundSvgBuffer = Buffer.from(foregroundSvg, "utf8");
  const featureSvgBuffer = Buffer.from(featureGraphicSvg, "utf8");

  // 1. Capacitor Resources (1024x1024 icons + 2732x2732 splash)
  await sharp(iconSvgBuffer, { density: 600 })
    .resize(1024, 1024)
    .png()
    .toFile(path.join(resourcesDir, "icon-only.png"));

  await sharp(foregroundSvgBuffer, { density: 300 })
    .resize(1024, 1024)
    .png()
    .toFile(path.join(resourcesDir, "icon-foreground.png"));

  await sharp({
    create: {
      width: 1024,
      height: 1024,
      channels: 4,
      background: BG_COLOR,
    },
  })
    .png()
    .toFile(path.join(resourcesDir, "icon-background.png"));

  const splashLogoBuffer = await sharp(foregroundSvgBuffer, { density: 300 })
    .resize(760, 760)
    .png()
    .toBuffer();

  for (const splashName of ["splash.png", "splash-dark.png"]) {
    await sharp({
      create: {
        width: 2732,
        height: 2732,
        channels: 4,
        background: BG_COLOR,
      },
    })
      .composite([{ input: splashLogoBuffer, gravity: "center" }])
      .png()
      .toFile(path.join(resourcesDir, splashName));
  }

  // 2. PWA PNG icons in public/icons/
  await sharp(iconSvgBuffer, { density: 600 })
    .resize(192, 192)
    .png()
    .toFile(path.join(publicIconsDir, "icon-192.png"));

  await sharp(iconSvgBuffer, { density: 600 })
    .resize(512, 512)
    .png()
    .toFile(path.join(publicIconsDir, "icon-512.png"));

  // 3. Google Play Console Store Assets
  await sharp(iconSvgBuffer, { density: 600 })
    .resize(512, 512)
    .png()
    .toFile(path.join(playStoreAssetsDir, "app-icon-512.png"));

  await sharp(featureSvgBuffer, { density: 150 })
    .resize(1024, 500)
    .png()
    .toFile(path.join(playStoreAssetsDir, "feature-graphic-1024x500.png"));

  console.log("Generated all mobile, PWA, and Google Play assets successfully.");
}

main().catch((error) => {
  console.error("Failed to generate mobile assets:", error);
  process.exit(1);
});
